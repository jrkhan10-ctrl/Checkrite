'use client';

import {
  Home,
  ShoppingBag,
  LayoutGrid,
  MapPin,
  List,
  Menu,
  UserCircle2,
} from 'lucide-react';
import { CheckriteLogo } from './CheckriteLogo';
import type { CheckriteRegion, TabId } from '@/lib/checkrite-data';

interface NavItem {
  id: TabId;
  label: string;
  mobileLabel: string;
  icon: typeof Home;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
  { id: 'shop', label: 'Shop', mobileLabel: 'Shop', icon: ShoppingBag },
  { id: 'specials', label: 'Specials', mobileLabel: 'Specials', icon: LayoutGrid },
  { id: 'stores', label: 'Stores', mobileLabel: 'Stores', icon: MapPin },
  { id: 'list', label: 'My list', mobileLabel: 'My list', icon: List },
];

interface HeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  selectedRegion: CheckriteRegion;
  onOpenDrawer: () => void;
  onOpenRegionPicker: () => void;
  listCount: number;
  userDisplayName?: string | null;
}

export function TopHeader({
  activeTab,
  onSelectTab,
  selectedRegion,
  onOpenDrawer,
  onOpenRegionPicker,
  listCount,
  userDisplayName,
}: HeaderProps) {
  const activeNav = NAV_ITEMS.find((i) => i.id === activeTab) ?? NAV_ITEMS[0];
  const ActiveIcon = activeNav.icon;

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-b from-[#0C4492] to-[#083471] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-[66px] lg:h-[74px] flex items-center justify-between gap-3 lg:gap-8">
        {/* Left: Mobile hamburger / Desktop Brand Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open navigation menu"
            className="min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-xl text-white hover:bg-white/10 active:bg-white/15 transition-colors cursor-pointer"
          >
            <Menu className="w-7 h-7" strokeWidth={2.7} />
          </button>

          <div className="hidden lg:flex items-center ml-1">
            <CheckriteLogo onClick={() => onSelectTab('home')} size="md" showTagline />
          </div>
        </div>

        {/* Mobile centered brand mark */}
        <div className="lg:hidden flex items-center justify-center">
          <CheckriteLogo onClick={() => onSelectTab('home')} size="md" showTagline />
        </div>

        {/* Desktop navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-bold"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive ? 'text-[#A6E246]' : 'text-white/85 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {item.label}
                  {item.id === 'list' && (
                    <span className="tabular-nums text-[11px] font-extrabold min-w-[20px] h-[20px] px-1 rounded-full bg-[#E31E24] text-white border border-white inline-flex items-center justify-center leading-none">
                      {listCount}
                    </span>
                  )}
                </span>
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[19px] h-[3px] bg-[#A6E246] rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Mobile current-tab indicator / Desktop region + profile trigger */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab(activeTab)}
            className="lg:hidden min-h-[44px] px-2 rounded-xl inline-flex items-center gap-1.5 text-white font-bold text-[15px] whitespace-nowrap cursor-pointer"
          >
            <ActiveIcon className="w-[18px] h-[18px]" strokeWidth={2.3} />
            <span>{activeNav.mobileLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenRegionPicker}
            title="Change region or branch"
            className="hidden lg:inline-flex min-h-[42px] px-3.5 rounded-full border border-white/35 bg-[#072959] hover:bg-[#0A346F] text-xs font-bold text-white items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#A6E246] shrink-0" />
            <span>{selectedRegion}</span>
            {userDisplayName && (
              <>
                <span className="h-3.5 w-px bg-white/25" />
                <UserCircle2 className="w-4 h-4 text-[#A6E246]" />
                <span className="max-w-[96px] truncate">{userDisplayName}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  listCount: number;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  listCount,
}: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-b from-[#ADE14F] via-[#98D23B] to-[#7AB52B] border-t border-[#C4F06B] shadow-[0_-4px_18px_rgba(0,0,0,0.22)]"
    >
      <div className="grid grid-cols-5 items-center h-[68px] pb-[env(safe-area-inset-bottom)]">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative min-h-[54px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                isActive ? 'text-[#06285A]' : 'text-[#0A3168]/75'
              }`}
            >
              <span className="relative inline-flex items-center justify-center">
                <Icon
                  className="w-[23px] h-[23px]"
                  fill={isActive && item.id === 'home' ? '#06285A' : 'none'}
                  strokeWidth={isActive ? 2.4 : 2}
                />
                {item.id === 'list' && (
                  <span className="absolute -top-2 -right-3.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E31E24] border-2 border-white text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums leading-none shadow-sm">
                    {listCount > 99 ? '99+' : listCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  isActive ? 'font-extrabold' : 'font-semibold'
                }`}
              >
                {item.mobileLabel}
              </span>
              {isActive && (
                <span className="w-9 h-[2.5px] rounded-full bg-[#06285A] mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
