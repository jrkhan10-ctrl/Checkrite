'use client';

import { useState, type FormEvent } from 'react';
import {
  X,
  Check,
  MapPin,
  Bell,
  Trophy,
  CheckCircle2,
  UserRound,
  BookOpen,
  Info,
  LogOut,
  Share2,
  MessageCircle,
  Globe,
  Smartphone,
  UploadCloud,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  CHECKRITE_REGIONS,
  STORE_BRANCHES,
  type CheckriteRegion,
  type CompetitionEntry,
  type StoreBranch,
  type TabId,
} from '@/lib/checkrite-data';
import { CheckriteLogo } from './CheckriteLogo';

interface HeadsUpPushBannerProps {
  visible: boolean;
  selectedStore: StoreBranch;
  onViewLeaflet: () => void;
  onDismiss: () => void;
}

export function HeadsUpPushBanner({
  visible,
  selectedStore,
  onViewLeaflet,
  onDismiss,
}: HeadsUpPushBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -90 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -90 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          role="alert"
          className="fixed top-3 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-[440px] z-[60] rounded-2xl bg-slate-900/95 text-white p-3.5 shadow-2xl border border-white/15 backdrop-blur-md"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0B3878] border border-white/20 flex items-center justify-center shrink-0 font-extrabold text-xs text-white relative">
              CR
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#E31E24] flex items-center justify-center">
                <Check className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#A5E248]">
                  Checkrite · {selectedStore.region}
                </span>
                <span className="text-[11px] text-slate-400">now</span>
              </div>
              <p className="text-xs sm:text-sm font-extrabold text-white mt-0.5 leading-snug">
                {selectedStore.leafletName} Ends {selectedStore.validUntil}
              </p>
              <p className="text-xs text-slate-300 leading-snug mt-0.5">
                Khombo Yamandla 4-Piece Combo R439.99 &amp; Tastic 10kg Rice R129.99. Tap to open your 4-page catalogue.
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onViewLeaflet}
                  className="min-h-[34px] px-3 rounded-lg bg-[#E31E24] hover:bg-[#B81419] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  View Leaflet
                </button>
                <button
                  type="button"
                  onClick={onDismiss}
                  className="min-h-[34px] px-3 rounded-lg bg-white/12 hover:bg-white/20 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface NavigationDrawerProps {
  open: boolean;
  user: User | null;
  signingIn: boolean;
  selectedRegion: CheckriteRegion;
  notifyEnabled: boolean;
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenRegionPicker: () => void;
  onNavigate: (tab: TabId) => void;
  onOpenCompetition: () => void;
  onOpenAbout: () => void;
  onOpenUploadCatalogue: () => void;
  onToggleNotify: () => void;
}

export function NavigationDrawer({
  open,
  user,
  signingIn,
  selectedRegion,
  notifyEnabled,
  onClose,
  onSignIn,
  onSignOut,
  onOpenRegionPicker,
  onNavigate,
  onOpenCompetition,
  onOpenAbout,
  onOpenUploadCatalogue,
  onToggleNotify,
}: NavigationDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Navigation drawer"
            className="relative z-10 w-[83%] max-w-[330px] h-full bg-gradient-to-b from-[#07265A] via-[#06204D] to-[#041738] text-white shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Top Blue Header Matching Screenshot 3 */}
            <div className="bg-[#0B3C82] px-5 pt-6 pb-5 border-b border-white/10">
              <div className="flex items-center justify-between gap-2">
                <CheckriteLogo size="md" showTagline />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="min-h-[42px] min-w-[42px] -mr-2 rounded-xl flex items-center justify-center text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-7 h-7" strokeWidth={2.3} />
                </button>
              </div>
              <p className="mt-4 text-[14px] italic font-medium text-white/90">
                real value everyday
              </p>
            </div>

            {/* Body Content */}
            <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-2">
              {/* Push Notifications Box */}
              <div className="rounded-2xl border border-white/25 bg-[#082B63]/65 p-4 flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-3 min-w-0">
                  <Bell className="w-5 h-5 text-white/55 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-white leading-snug">
                      Push Notifications
                    </p>
                    <p className="text-xs text-white/75 leading-snug mt-0.5">
                      Notify me about Checkrite deals
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={notifyEnabled}
                  aria-label="Toggle push notifications"
                  onClick={onToggleNotify}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ${
                    notifyEnabled
                      ? 'bg-[#8CC63F] border-[#A7E349]'
                      : 'bg-slate-400/70 border-slate-300/60'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      notifyEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Sign in / Signed-in Account Row */}
              {user ? (
                <div className="py-3.5 border-b border-white/15 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#8CC63F] text-[#072654] font-extrabold text-sm flex items-center justify-center shrink-0">
                      {(user.displayName || user.email || 'C')[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-bold text-white truncate">
                        {user.displayName || 'Checkrite Shopper'}
                      </p>
                      <p className="text-[11px] text-[#A4DF46] truncate">
                        Cloud synced · {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    aria-label="Sign out"
                    className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                  >
                    <LogOut className="w-4.5 h-4.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onSignIn();
                  }}
                  disabled={signingIn}
                  className="w-full py-4 border-b border-white/15 flex items-center gap-4 text-left hover:bg-white/5 px-1 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <UserRound className="w-6 h-6 text-[#A4DF46] shrink-0" fill="#A4DF46" />
                  <span className="text-[19px] font-bold text-white leading-snug">
                    {signingIn ? 'Signing in...' : 'Sign in / Create account'}
                  </span>
                </button>
              )}

              {/* My region */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRegionPicker();
                }}
                className="w-full py-4 border-b border-white/15 flex items-center gap-4 text-left hover:bg-white/5 px-1 rounded-lg transition-colors cursor-pointer"
              >
                <MapPin className="w-6 h-6 text-[#A4DF46] shrink-0" />
                <div>
                  <p className="text-[19px] font-bold text-white leading-snug">
                    My region
                  </p>
                  <p className="text-[14px] font-semibold text-[#A4DF46] mt-0.5">
                    {selectedRegion}
                  </p>
                </div>
              </button>

              {/* Leaflets & Specials */}
              <button
                type="button"
                onClick={() => {
                  onNavigate('specials');
                  onClose();
                }}
                className="w-full py-4 border-b border-white/15 flex items-center gap-4 text-left hover:bg-white/5 px-1 rounded-lg transition-colors cursor-pointer"
              >
                <BookOpen className="w-6 h-6 text-[#A4DF46] shrink-0" />
                <span className="text-[19px] font-bold text-white leading-snug">
                  Leaflets &amp; Specials
                </span>
              </button>

              {/* Upload Catalogue */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUploadCatalogue();
                }}
                className="w-full py-4 border-b border-white/15 flex items-center gap-4 text-left hover:bg-white/5 px-1 rounded-lg transition-colors cursor-pointer"
              >
                <UploadCloud className="w-6 h-6 text-[#A4DF46] shrink-0" />
                <span className="text-[19px] font-bold text-white leading-snug">
                  Upload Catalogue
                </span>
              </button>

              {/* Competitions */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCompetition();
                }}
                className="w-full py-4 border-b border-white/15 flex items-center gap-4 text-left hover:bg-white/5 px-1 rounded-lg transition-colors cursor-pointer"
              >
                <Trophy className="w-6 h-6 text-[#A4DF46] shrink-0" />
                <span className="text-[19px] font-bold text-white leading-snug">
                  Competitions
                </span>
              </button>

              {/* About Us */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAbout();
                }}
                className="w-full py-4 flex items-center gap-4 text-left hover:bg-white/5 px-1 rounded-lg transition-colors cursor-pointer"
              >
                <Info className="w-6 h-6 text-[#A4DF46] shrink-0" />
                <span className="text-[19px] font-bold text-white leading-snug">
                  About Us
                </span>
              </button>
            </div>

            {/* Bottom Social Strip + Tagline Matching Screenshot 3 */}
            <div className="px-5 pt-3 pb-6 flex flex-col items-center gap-3">
              <div className="flex items-center gap-3">
                <a
                  href="#instagram"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenAbout();
                    onClose();
                  }}
                  aria-label="Checkrite social"
                  className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center text-white shadow-sm"
                >
                  <Smartphone className="w-4 h-4" />
                </a>
                <a
                  href="#facebook"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenAbout();
                    onClose();
                  }}
                  aria-label="Checkrite web"
                  className="w-9 h-9 rounded-full bg-[#1877F2] flex items-center justify-center text-white shadow-sm"
                >
                  <Globe className="w-4 h-4" />
                </a>
                <a
                  href="#share"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenAbout();
                    onClose();
                  }}
                  aria-label="Share Checkrite"
                  className="w-9 h-9 rounded-full bg-black border border-white/25 flex items-center justify-center text-white shadow-sm"
                >
                  <Share2 className="w-4 h-4" />
                </a>
                <a
                  href="#whatsapp"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenAbout();
                    onClose();
                  }}
                  aria-label="Checkrite support"
                  className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center text-white shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
              <p className="text-[14px] font-bold text-white/95 tracking-wide">
                Real Value Everyday
              </p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

interface RegionPickerModalProps {
  open: boolean;
  selectedRegion: CheckriteRegion;
  selectedStore: StoreBranch;
  onSelectRegion: (region: CheckriteRegion) => void;
  onSelectStore: (storeId: string) => void;
  onClose: () => void;
}

export function RegionPickerModal({
  open,
  selectedRegion,
  selectedStore,
  onSelectRegion,
  onSelectStore,
  onClose,
}: RegionPickerModalProps) {
  const regionBranches = STORE_BRANCHES.filter(
    (branch) => branch.region === selectedRegion
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="region-picker-title"
            className="relative z-10 w-full sm:max-w-lg max-h-[85dvh] rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />

            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2
                  id="region-picker-title"
                  className="text-lg font-extrabold text-[#0B3878]"
                >
                  Select Region &amp; Store
                </h2>
                <p className="text-xs text-slate-500">
                  Saved to your Checkrite account when signed in
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close region selector"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div>
                <p className="text-xs font-extrabold text-slate-700 mb-2">
                  Province / Region
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CHECKRITE_REGIONS.map((region) => {
                    const active = region === selectedRegion;
                    return (
                      <button
                        key={region}
                        type="button"
                        onClick={() => onSelectRegion(region)}
                        className={`min-h-[40px] px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0B3878] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {region}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold text-slate-700 mb-2">
                  Checkrite Stores in {selectedRegion}
                </p>
                <div className="space-y-2">
                  {regionBranches.map((store) => {
                    const isSelected = store.id === selectedStore.id;
                    return (
                      <button
                        key={store.id}
                        type="button"
                        onClick={() => {
                          onSelectStore(store.id);
                          onClose();
                        }}
                        className={`w-full p-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#8CC63F]/18 border-2 border-[#8CC63F]'
                            : 'border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#0B3878]">
                            {store.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {store.address}
                          </p>
                        </div>
                        {isSelected && (
                          <Check
                            className="w-5 h-5 text-[#15803D] shrink-0"
                            strokeWidth={2.8}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface CompetitionModalProps {
  open: boolean;
  selectedStore: StoreBranch;
  user: User | null;
  entries: CompetitionEntry[];
  onSignIn: () => void;
  onSubmitEntry: (
    entry: Omit<CompetitionEntry, 'id' | 'submittedAt' | 'status'>
  ) => Promise<void>;
  onClose: () => void;
}

export function CompetitionModal({
  open,
  selectedStore,
  user,
  entries,
  onSignIn,
  onSubmitEntry,
  onClose,
}: CompetitionModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [branchId, setBranchId] = useState(selectedStore.id);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const activeBranch =
    STORE_BRANCHES.find((s) => s.id === branchId) ?? selectedStore;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[0-9+\-()\s]{7,24}$/.test(phone.trim())) {
      setError('Please enter a valid contact number.');
      return;
    }
    if (!/^[A-Za-z0-9\-_]{4,40}$/.test(receiptNumber.trim())) {
      setError('Till slip number must be 4–40 letters, digits, or dashes.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSubmitEntry({
        fullName: fullName.trim().slice(0, 100),
        phone: phone.trim().slice(0, 24),
        receiptNumber: receiptNumber.trim().toUpperCase().slice(0, 40),
        branchName: activeBranch.name,
        region: activeBranch.region,
      });
      setSubmitted(true);
      setFullName('');
      setPhone('');
      setReceiptNumber('');
    } catch {
      setError('Could not save your entry. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="comp-modal-title"
            className="relative z-10 w-full sm:max-w-md max-h-[90dvh] rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="bg-gradient-to-r from-[#B81419] to-[#E31E24] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-[#FACC15]" />
                <div>
                  <h2
                    id="comp-modal-title"
                    className="text-base font-extrabold leading-tight"
                  >
                    Win a Bakkie Giveaway
                  </h2>
                  <p className="text-[11px] text-white/90">
                    Closes 31st December 2026
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close giveaway form"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-white/85 hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {!user && (
                <div className="rounded-xl bg-[#0B3878]/6 border border-[#0B3878]/15 p-3 flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-700">
                    Sign in with Google to save entries securely to your account.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="shrink-0 min-h-[34px] px-3 rounded-lg bg-[#0B3878] text-white text-xs font-bold cursor-pointer"
                  >
                    Sign in
                  </button>
                </div>
              )}

              {submitted ? (
                <div className="py-4 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#8CC63F]/20 text-[#15803D] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0B3878]">
                    Entry saved
                  </h3>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto">
                    {user
                      ? 'Your till slip entry is securely stored in your Checkrite account. Keep your receipt safe!'
                      : 'Your entry is saved on this device. Sign in to back it up to your account.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[42px] px-5 rounded-xl bg-[#0B3878] text-white text-xs font-bold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <label className="block">
                    <span className="text-xs font-bold text-slate-700">
                      Full name
                    </span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Thabo Mkhize"
                      className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:border-[#0B3878] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold text-slate-700">
                      Contact number
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 082 555 0148"
                      className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:border-[#0B3878] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold text-slate-700">
                      Till slip number
                    </span>
                    <input
                      type="text"
                      value={receiptNumber}
                      onChange={(e) => setReceiptNumber(e.target.value)}
                      placeholder="e.g. CR-482910"
                      className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:border-[#0B3878] focus:outline-none uppercase"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold text-slate-700">
                      Participating branch
                    </span>
                    <select
                      value={branchId}
                      onChange={(e) => setBranchId(e.target.value)}
                      className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-[#0B3878] focus:outline-none"
                    >
                      {STORE_BRANCHES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.region})
                        </option>
                      ))}
                    </select>
                  </label>

                  {error && (
                    <p className="text-xs font-bold text-[#E31E24]">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full min-h-[46px] rounded-xl bg-[#E31E24] hover:bg-[#B81419] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
                  >
                    {saving ? 'Submitting...' : 'Submit Entry'}
                  </button>
                </form>
              )}

              {entries.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-extrabold text-slate-700">
                    Your entries ({entries.length})
                  </p>
                  <div className="space-y-1.5 max-h-28 overflow-y-auto">
                    {entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 text-xs flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 truncate">
                            {entry.receiptNumber} · {entry.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {entry.branchName}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#15803D] shrink-0">
                          Submitted
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
  selectedRegion: CheckriteRegion;
  user: User | null;
}

export function AboutModal({
  open,
  onClose,
  selectedRegion,
  user,
}: AboutModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-sm rounded-3xl bg-white shadow-2xl overflow-hidden"
          >
            <div className="bg-[#0B3878] px-5 py-5 flex items-center justify-between">
              <CheckriteLogo size="sm" showTagline />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close about dialog"
                className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center text-white/85 hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs text-slate-600 leading-relaxed">
              <p className="text-sm font-extrabold text-[#0B3878]">
                Real Value Everyday
              </p>
              <p>
                Checkrite brings everyday low prices on bulk staples, fresh produce, dairy, butchery, and household essentials to communities across South Africa.
              </p>
              <p>
                Current region: <strong className="text-slate-900">{selectedRegion}</strong>
                <br />
                Sync status:{' '}
                <strong className="text-[#15803D]">
                  {user ? `Signed in (${user.email})` : 'Guest mode (local device)'}
                </strong>
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[42px] rounded-xl bg-[#0B3878] text-white text-xs font-bold cursor-pointer mt-2"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface ToastBannerProps {
  message: string | null;
}

export function ToastBanner({ message }: ToastBannerProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-[82px] lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] max-w-[90vw] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-xl whitespace-nowrap truncate"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
