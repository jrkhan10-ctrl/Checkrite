'use client';

import { useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_SHOPPING_LIST,
  STORE_BRANCHES,
  formatZAR,
  type CheckriteRegion,
  type CompetitionEntry,
  type ProductItem,
  type ShoppingListItem,
  type TabId,
} from '@/lib/checkrite-data';
import { authFetch, db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { useFirebaseAuth } from './FirebaseProvider';
import { BottomNav, TopHeader } from './HeaderAndNav';
import { HomeView } from './HomeView';
import { ShopView } from './ShopView';
import { SpecialsView } from './SpecialsView';
import { ListView } from './ListView';
import { StoresView } from './StoresView';
import {
  AboutModal,
  CompetitionModal,
  HeadsUpPushBanner,
  NavigationDrawer,
  RegionPickerModal,
  ToastBanner,
} from './Overlays';
import {
  CatalogueUploadModal,
  type UploadedCatalogue,
} from './CatalogueUploadModal';
import { MapsQuotaBanner, MapsQuotaGuard } from './MapsQuotaGuard';

const STORAGE_KEY = 'checkrite_app_state_v2';

interface StoredState {
  selectedRegion: CheckriteRegion;
  selectedStoreId: string;
  notifyEnabled: boolean;
  shoppingList: ShoppingListItem[];
  competitionEntries: CompetitionEntry[];
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 80) || `item-${Date.now()}`;
}

interface CheckriteAppProps {
  mapsApiKey?: string;
}

export function CheckriteApp({ mapsApiKey = '' }: CheckriteAppProps) {
  const { user, authReady, signingIn, signInWithGoogle, logOut } =
    useFirebaseAuth();

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedRegion, setSelectedRegion] =
    useState<CheckriteRegion>('Free State');
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    STORE_BRANCHES[0].id
  );
  const [notifyEnabled, setNotifyEnabled] = useState<boolean>(false);
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>(
    DEFAULT_SHOPPING_LIST
  );
  const [competitionEntries, setCompetitionEntries] = useState<
    CompetitionEntry[]
  >([]);
  const [localLoaded, setLocalLoaded] = useState(false);

  // Overlays
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [regionPickerOpen, setRegionPickerOpen] = useState(false);
  const [competitionOpen, setCompetitionOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadedCatalogues, setUploadedCatalogues] = useState<UploadedCatalogue[]>([]);
  const [cataloguesLoading, setCataloguesLoading] = useState(false);
  const [cataloguesError, setCataloguesError] = useState<string | null>(null);
  const [pushBannerVisible, setPushBannerVisible] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profileReadyUidRef = useRef<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  // Load guest defaults from localStorage
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StoredState>;
          if (parsed.selectedRegion) setSelectedRegion(parsed.selectedRegion);
          if (
            typeof parsed.selectedStoreId === 'string' &&
            STORE_BRANCHES.some((s) => s.id === parsed.selectedStoreId)
          ) {
            setSelectedStoreId(parsed.selectedStoreId);
          }
          if (typeof parsed.notifyEnabled === 'boolean') {
            setNotifyEnabled(parsed.notifyEnabled);
          }
          if (Array.isArray(parsed.shoppingList)) {
            setShoppingList(parsed.shoppingList);
          }
          if (Array.isArray(parsed.competitionEntries)) {
            setCompetitionEntries(parsed.competitionEntries);
          }
        }
      } catch {
        // Ignore storage read errors
      } finally {
        setLocalLoaded(true);
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  // Persist guest state to localStorage when signed out
  useEffect(() => {
    if (!localLoaded || user) return;
    try {
      const payload: StoredState = {
        selectedRegion,
        selectedStoreId,
        notifyEnabled,
        shoppingList,
        competitionEntries,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    localLoaded,
    user,
    selectedRegion,
    selectedStoreId,
    notifyEnabled,
    shoppingList,
    competitionEntries,
  ]);

  // Escape key closes overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setRegionPickerOpen(false);
        setCompetitionOpen(false);
        setAboutOpen(false);
        setUploadModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Load uploaded catalogues from Cloud SQL API
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const isAuthenticated = Boolean(user);

    async function loadCatalogues() {
      try {
        const response = isAuthenticated
          ? await authFetch('/api/catalogues')
          : await fetch('/api/catalogues');
        const payload = (await response.json()) as {
          catalogues?: UploadedCatalogue[];
          error?: string;
        };
        if (cancelled) return;
        if (!response.ok) {
          setCataloguesError(payload.error || 'Could not load uploaded catalogues.');
          return;
        }
        setCataloguesError(null);
        setUploadedCatalogues(payload.catalogues ?? []);
      } catch {
        if (!cancelled) {
          setCataloguesError('Unable to reach the catalogue service right now.');
        }
      } finally {
        if (!cancelled) {
          setCataloguesLoading(false);
        }
      }
    }

    void loadCatalogues();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Hydrate & ensure Firestore user profile + isolated private/info when authenticated
  const uid = user?.emailVerified ? user.uid : null;
  const userEmail = user?.email ?? '';
  const userDisplayName = user?.displayName ?? '';

  useEffect(() => {
    if (!authReady || !uid) {
      profileReadyUidRef.current = null;
      return;
    }

    let cancelled = false;
    const userPath = `users/${uid}`;
    const privatePath = `users/${uid}/private/info`;

    async function syncUserProfile() {
      const userRef = doc(db, 'users', uid!);
      const privateRef = doc(db, 'users', uid!, 'private', 'info');

      try {
        const snap = await getDoc(userRef);
        if (cancelled) return;

        if (!snap.exists()) {
          await setDoc(userRef, {
            ownerId: uid!,
            ...(userDisplayName ? { displayName: userDisplayName.slice(0, 100) } : {}),
            selectedRegion,
            selectedStoreId,
            notifyEnabled,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const data = snap.data();
          if (typeof data.selectedRegion === 'string') {
            setSelectedRegion(data.selectedRegion as CheckriteRegion);
          }
          if (
            typeof data.selectedStoreId === 'string' &&
            STORE_BRANCHES.some((s) => s.id === data.selectedStoreId)
          ) {
            setSelectedStoreId(data.selectedStoreId);
          }
          if (typeof data.notifyEnabled === 'boolean') {
            setNotifyEnabled(data.notifyEnabled);
          }
        }

        if (userEmail) {
          const privSnap = await getDoc(privateRef);
          if (!cancelled && !privSnap.exists()) {
            await setDoc(privateRef, {
              ownerId: uid!,
              email: userEmail.slice(0, 160),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        profileReadyUidRef.current = uid!;

        // Load user's competition entries (bounded one-time read)
        const entriesPath = `users/${uid!}/competitionEntries`;
        const entriesQuery = query(
          collection(db, entriesPath),
          where('ownerId', '==', uid!),
          limit(25)
        );
        const entriesSnap = await getDocs(entriesQuery);
        if (!cancelled) {
          setCompetitionEntries(
            entriesSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                fullName: String(data.fullName ?? ''),
                phone: String(data.phone ?? ''),
                receiptNumber: String(data.receiptNumber ?? ''),
                branchName: String(data.branchName ?? ''),
                region: (data.region as CheckriteRegion) ?? 'Free State',
                status: 'submitted' as const,
                submittedAt: new Date().toISOString(),
              };
            })
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, userPath);
      }
    }

    syncUserProfile();
    return () => {
      cancelled = true;
    };
    // Intentionally keyed on auth readiness & uid to avoid redundant re-reads
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, uid, userEmail, userDisplayName]);

  // Real-time bounded sync for signed-in user's shopping list
  useEffect(() => {
    if (!authReady || !uid) return;
    const listPath = `users/${uid}/shoppingList`;
    const listQuery = query(
      collection(db, listPath),
      where('ownerId', '==', uid),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      listQuery,
      (snapshot) => {
        setShoppingList(
          snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ...(typeof data.productId === 'string'
                ? { productId: data.productId }
                : {}),
              name: String(data.name ?? ''),
              ...(typeof data.size === 'string' ? { size: data.size } : {}),
              price: Number(data.price ?? 0),
              ...(typeof data.wasPrice === 'number'
                ? { wasPrice: data.wasPrice }
                : {}),
              quantity: Number(data.quantity ?? 1),
              checked: Boolean(data.checked),
              custom: Boolean(data.custom),
            };
          })
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, listPath);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  const ensureParentUserDoc = async (ownerUid: string) => {
    if (profileReadyUidRef.current === ownerUid) return;
    const userRef = doc(db, 'users', ownerUid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        ownerId: ownerUid,
        ...(userDisplayName
          ? { displayName: userDisplayName.slice(0, 100) }
          : {}),
        selectedRegion,
        selectedStoreId,
        notifyEnabled,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    profileReadyUidRef.current = ownerUid;
  };

  const selectedStore =
    STORE_BRANCHES.find((store) => store.id === selectedStoreId) ??
    STORE_BRANCHES.find((store) => store.region === selectedRegion) ??
    STORE_BRANCHES[0];

  const totalListUnits = shoppingList.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const handleNavigate = (tab: TabId) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const triggerPushBanner = () => {
    setPushBannerVisible(true);
    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);
    pushTimerRef.current = setTimeout(() => {
      setPushBannerVisible(false);
    }, 6500);
  };

  const handleSignIn = async () => {
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        showToast(`Welcome, ${signedIn.displayName || 'Checkrite shopper'}`);
      }
    } catch {
      showToast('Sign-in cancelled or blocked by popup settings');
    }
  };

  const handleSignOut = async () => {
    await logOut();
    showToast('Signed out');
  };

  const handleToggleNotify = async () => {
    const next = !notifyEnabled;
    setNotifyEnabled(next);
    if (next) {
      showToast(`Alerts enabled for ${selectedRegion}`);
      triggerPushBanner();
    } else {
      showToast('Push alerts turned off');
    }

    if (uid) {
      const path = `users/${uid}`;
      try {
        await ensureParentUserDoc(uid);
        await updateDoc(doc(db, path), {
          notifyEnabled: next,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const handleSelectRegion = async (region: CheckriteRegion) => {
    setSelectedRegion(region);
    const firstStoreInRegion = STORE_BRANCHES.find((s) => s.region === region);
    const nextStoreId = firstStoreInRegion?.id ?? selectedStoreId;
    setSelectedStoreId(nextStoreId);

    if (uid) {
      const path = `users/${uid}`;
      try {
        await ensureParentUserDoc(uid);
        await updateDoc(doc(db, path), {
          selectedRegion: region,
          selectedStoreId: nextStoreId,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const handleSelectStore = async (storeId: string) => {
    const branch = STORE_BRANCHES.find((s) => s.id === storeId);
    if (!branch) return;
    setSelectedStoreId(branch.id);
    setSelectedRegion(branch.region);
    showToast(`Switched to ${branch.name}`);

    if (uid) {
      const path = `users/${uid}`;
      try {
        await ensureParentUserDoc(uid);
        await updateDoc(doc(db, path), {
          selectedRegion: branch.region,
          selectedStoreId: branch.id,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  };

  const handleAddProduct = async (product: ProductItem) => {
    const itemId = sanitizeId(`prod-${product.id}`);
    const existing = shoppingList.find((item) => item.productId === product.id);

    if (uid) {
      const path = `users/${uid}/shoppingList/${itemId}`;
      try {
        await ensureParentUserDoc(uid);
        if (existing) {
          const nextQty = Math.min(99, existing.quantity + 1);
          await updateDoc(doc(db, path), {
            quantity: nextQty,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, path), {
            ownerId: uid,
            productId: product.id,
            name: `${product.brand} ${product.name}`.slice(0, 120),
            size: product.size.slice(0, 40),
            price: product.price,
            ...(typeof product.wasPrice === 'number'
              ? { wasPrice: product.wasPrice }
              : {}),
            quantity: 1,
            checked: false,
            custom: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast(`Added ${product.brand} ${product.name}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
      return;
    }

    setShoppingList((prev) => {
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Math.min(99, item.quantity + 1) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          name: `${product.brand} ${product.name}`,
          size: product.size,
          price: product.price,
          wasPrice: product.wasPrice,
          quantity: 1,
          checked: false,
          custom: false,
        },
      ];
    });
    showToast(`Added ${product.brand} ${product.name}`);
  };

  const handleUpdateQtyByProduct = async (productId: string, delta: number) => {
    const existing = shoppingList.find((item) => item.productId === productId);
    if (!existing) return;
    await handleUpdateQtyById(existing.id, delta);
  };

  const handleUpdateQtyById = async (id: string, delta: number) => {
    const existing = shoppingList.find((item) => item.id === id);
    if (!existing) return;
    const nextQty = Math.min(99, existing.quantity + delta);

    if (uid) {
      const path = `users/${uid}/shoppingList/${id}`;
      try {
        await ensureParentUserDoc(uid);
        if (nextQty <= 0) {
          await deleteDoc(doc(db, path));
        } else {
          await updateDoc(doc(db, path), {
            quantity: nextQty,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
      return;
    }

    setShoppingList((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: nextQty } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleToggleChecked = async (id: string) => {
    const existing = shoppingList.find((item) => item.id === id);
    if (!existing) return;
    const nextChecked = !existing.checked;

    if (uid) {
      const path = `users/${uid}/shoppingList/${id}`;
      try {
        await ensureParentUserDoc(uid);
        await updateDoc(doc(db, path), {
          checked: nextChecked,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
      return;
    }

    setShoppingList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: nextChecked } : item
      )
    );
  };

  const handleRemoveItem = async (id: string) => {
    if (uid) {
      const path = `users/${uid}/shoppingList/${id}`;
      try {
        await ensureParentUserDoc(uid);
        await deleteDoc(doc(db, path));
        showToast('Item removed from list');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
      return;
    }

    setShoppingList((prev) => prev.filter((item) => item.id !== id));
    showToast('Item removed from list');
  };

  const handleAddCustomItem = async (name: string) => {
    const cleanName = name.trim().slice(0, 120);
    if (!cleanName) return;
    const itemId = sanitizeId(`custom-${Date.now()}`);

    if (uid) {
      const path = `users/${uid}/shoppingList/${itemId}`;
      try {
        await ensureParentUserDoc(uid);
        await setDoc(doc(db, path), {
          ownerId: uid,
          name: cleanName,
          price: 0,
          quantity: 1,
          checked: false,
          custom: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast(`Added ${cleanName}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
      return;
    }

    setShoppingList((prev) => [
      {
        id: itemId,
        name: cleanName,
        price: 0,
        quantity: 1,
        checked: false,
        custom: true,
      },
      ...prev,
    ]);
    showToast(`Added ${cleanName}`);
  };

  const handleClearChecked = async () => {
    const checkedItems = shoppingList.filter((item) => item.checked);
    if (checkedItems.length === 0) return;

    if (uid) {
      const path = `users/${uid}/shoppingList`;
      try {
        await ensureParentUserDoc(uid);
        const batch = writeBatch(db);
        checkedItems.forEach((item) => {
          batch.delete(doc(db, path, item.id));
        });
        await batch.commit();
        showToast('Cleared checked items');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
      return;
    }

    setShoppingList((prev) => prev.filter((item) => !item.checked));
    showToast('Cleared checked items');
  };

  const handleCopyList = async () => {
    const lines = [
      `Checkrite Shopping List (${selectedStore.name})`,
      ...shoppingList.map((item) => {
        const mark = item.checked ? '[x]' : '[ ]';
        const pricePart = item.custom
          ? ''
          : ` — ${formatZAR(item.price * item.quantity)}`;
        return `${mark} ${item.quantity}x ${item.name}${item.size ? ` (${item.size})` : ''}${pricePart}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Shopping list copied');
    } catch {
      showToast('Ready to share your list');
    }
  };

  const handleCopyAddress = async (address: string, storeName: string) => {
    try {
      await navigator.clipboard.writeText(`${storeName} — ${address}`);
      showToast(`Copied ${storeName} address`);
    } catch {
      showToast(address);
    }
  };

  const handleSubmitCompetition = async (
    entry: Omit<CompetitionEntry, 'id' | 'submittedAt' | 'status'>
  ) => {
    const entryId = sanitizeId(`entry-${Date.now()}`);
    if (uid) {
      const path = `users/${uid}/competitionEntries/${entryId}`;
      try {
        await ensureParentUserDoc(uid);
        await setDoc(doc(db, path), {
          ownerId: uid,
          fullName: entry.fullName,
          phone: entry.phone,
          receiptNumber: entry.receiptNumber,
          branchName: entry.branchName,
          region: entry.region,
          status: 'submitted',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }

    const saved: CompetitionEntry = {
      ...entry,
      id: entryId,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    };
    setCompetitionEntries((prev) => [saved, ...prev]);
    showToast('Giveaway entry saved');
  };

  const handleCatalogueUploaded = (catalogue: UploadedCatalogue) => {
    setUploadedCatalogues((prev) => [catalogue, ...prev]);
    setActiveTab('specials');
    showToast(`Uploaded "${catalogue.title}"`);
  };

  const handleDeleteCatalogue = async (id: number) => {
    try {
      const response = await authFetch(`/api/catalogues/${id}`, {
        method: 'DELETE',
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        showToast(payload.error || 'Could not delete catalogue');
        return;
      }
      setUploadedCatalogues((prev) => prev.filter((item) => item.id !== id));
      showToast('Catalogue removed');
    } catch {
      showToast('Sign in to remove your catalogue');
    }
  };

  const isHome = activeTab === 'home';

  return (
    <div
      className={`min-h-dvh flex flex-col ${
        isHome
          ? 'bg-gradient-to-b from-[#0A3A82] via-[#072B66] to-[#062254]'
          : 'bg-gradient-to-b from-[#0A3A82] via-[#0B3C82] to-[#072B66]'
      }`}
    >
      <MapsQuotaGuard onQuotaExceeded={() => setMapsQuotaExceeded(true)} />
      <MapsQuotaBanner visible={mapsQuotaExceeded} />

      <HeadsUpPushBanner
        visible={pushBannerVisible}
        selectedStore={selectedStore}
        onViewLeaflet={() => {
          setPushBannerVisible(false);
          handleNavigate('specials');
        }}
        onDismiss={() => setPushBannerVisible(false)}
      />

      <TopHeader
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        selectedRegion={selectedRegion}
        onOpenDrawer={() => setDrawerOpen(true)}
        onOpenRegionPicker={() => setRegionPickerOpen(true)}
        listCount={totalListUnits}
        userDisplayName={user?.displayName}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 pt-3 pb-[92px] lg:pb-12">
        {activeTab === 'home' && (
          <HomeView
            selectedRegion={selectedRegion}
            selectedStore={selectedStore}
            onOpenRegionPicker={() => setRegionPickerOpen(true)}
            onNavigate={handleNavigate}
            onOpenCompetition={() => setCompetitionOpen(true)}
          />
        )}

        {activeTab === 'shop' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-white">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Shop by Department
                </h1>
                <p className="text-xs text-white/80 mt-0.5">
                  {selectedStore.name} · Tap any item to add to your list
                </p>
              </div>
            </div>
            <ShopView
              shoppingList={shoppingList}
              onAddProduct={handleAddProduct}
              onUpdateQty={handleUpdateQtyByProduct}
            />
          </div>
        )}

        {activeTab === 'specials' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-white">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Leaflets &amp; Specials
                </h1>
                <p className="text-xs text-white/80 mt-0.5">
                  {selectedStore.leafletName} · Ends {selectedStore.validUntil}
                </p>
              </div>
            </div>
            <SpecialsView
              selectedStore={selectedStore}
              shoppingList={shoppingList}
              competitionEntries={competitionEntries}
              uploadedCatalogues={uploadedCatalogues}
              cataloguesLoading={cataloguesLoading}
              cataloguesError={cataloguesError}
              onAddProduct={handleAddProduct}
              onUpdateQty={handleUpdateQtyByProduct}
              onOpenCompetition={() => setCompetitionOpen(true)}
              onOpenUploadCatalogue={() => setUploadModalOpen(true)}
              onDeleteCatalogue={handleDeleteCatalogue}
            />
          </div>
        )}

        {activeTab === 'stores' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-white">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Find a Checkrite Store
                </h1>
                <p className="text-xs text-white/80 mt-0.5">
                  Directions, trading hours, and store services across South Africa
                </p>
              </div>
            </div>
            <StoresView
              mapsApiKey={mapsApiKey}
              selectedRegion={selectedRegion}
              selectedStore={selectedStore}
              onSelectStore={handleSelectStore}
              onViewStoreLeaflet={(storeId) => {
                handleSelectStore(storeId);
                handleNavigate('specials');
              }}
              onCopyAddress={handleCopyAddress}
            />
          </div>
        )}

        {activeTab === 'list' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-white">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  My Shopping List
                </h1>
                <p className="text-xs text-white/80 mt-0.5">
                  {user
                    ? `Synced to your account (${user.email})`
                    : 'Saved on this device · Sign in from the menu to sync'}
                </p>
              </div>
              {!user && (
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="min-h-[38px] px-3.5 rounded-full bg-[#A5DF46] text-[#072654] text-xs font-extrabold cursor-pointer hover:brightness-95 transition"
                >
                  {signingIn ? 'Signing in...' : 'Sign in to sync'}
                </button>
              )}
            </div>
            <ListView
              selectedStore={selectedStore}
              items={shoppingList}
              onToggleChecked={handleToggleChecked}
              onUpdateQty={handleUpdateQtyById}
              onRemoveItem={handleRemoveItem}
              onAddCustomItem={handleAddCustomItem}
              onClearChecked={handleClearChecked}
              onCopyList={handleCopyList}
              onNavigate={handleNavigate}
            />
          </div>
        )}
      </main>

      <footer className="hidden lg:block border-t border-white/15 bg-[#051B42] text-white/75 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between text-xs">
          <span>
            <strong className="text-white">Checkr</strong>
            <strong className="text-[#8CC63F]">ite</strong> · Real Value Everyday
          </span>
          <span>
            {selectedStore.name} · {selectedRegion}
          </span>
        </div>
      </footer>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        listCount={totalListUnits}
      />

      <NavigationDrawer
        open={drawerOpen}
        user={user}
        signingIn={signingIn}
        selectedRegion={selectedRegion}
        notifyEnabled={notifyEnabled}
        onClose={() => setDrawerOpen(false)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenRegionPicker={() => setRegionPickerOpen(true)}
        onNavigate={handleNavigate}
        onOpenCompetition={() => setCompetitionOpen(true)}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenUploadCatalogue={() => setUploadModalOpen(true)}
        onToggleNotify={handleToggleNotify}
      />

      <RegionPickerModal
        open={regionPickerOpen}
        selectedRegion={selectedRegion}
        selectedStore={selectedStore}
        onSelectRegion={handleSelectRegion}
        onSelectStore={handleSelectStore}
        onClose={() => setRegionPickerOpen(false)}
      />

      <CompetitionModal
        open={competitionOpen}
        selectedStore={selectedStore}
        user={user}
        entries={competitionEntries}
        onSignIn={handleSignIn}
        onSubmitEntry={handleSubmitCompetition}
        onClose={() => setCompetitionOpen(false)}
      />

      <CatalogueUploadModal
        open={uploadModalOpen}
        selectedStore={selectedStore}
        user={user}
        signingIn={signingIn}
        onSignIn={handleSignIn}
        onUploaded={handleCatalogueUploaded}
        onClose={() => setUploadModalOpen(false)}
      />

      <AboutModal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        selectedRegion={selectedRegion}
        user={user}
      />

      <ToastBanner message={toast} />
    </div>
  );
}
