'use client';

import { useEffect } from 'react';

export const GMP_QUOTA_EVENT = 'gmp-quota-exceeded';

export function dispatchMapsQuotaExceeded(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(GMP_QUOTA_EVENT));
}

export function isMapsQuotaError(err: unknown): boolean {
  if (!err) return false;
  const text =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object'
        ? JSON.stringify(err)
        : String(err);
  const upper = text.toUpperCase();
  return (
    upper.includes('OVERQUOTAMAPERROR') ||
    upper.includes('QUOTAEXCEEDEDERROR') ||
    upper.includes('OVER_QUERY_LIMIT') ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('QUOTA') ||
    upper.includes('429')
  );
}

interface MapsQuotaGuardProps {
  onQuotaExceeded: () => void;
}

declare global {
  interface Window {
    gm_authFailure?: () => void;
    __gmpQuotaListenerInstalled?: boolean;
  }
}

export function MapsQuotaGuard({ onQuotaExceeded }: MapsQuotaGuardProps) {
  useEffect(() => {
    const handleQuotaEvent = () => {
      onQuotaExceeded();
    };

    window.addEventListener(GMP_QUOTA_EVENT, handleQuotaEvent);

    if (!window.__gmpQuotaListenerInstalled) {
      window.__gmpQuotaListenerInstalled = true;

      const prevAuthFailure = window.gm_authFailure;
      window.gm_authFailure = () => {
        if (typeof prevAuthFailure === 'function') {
          prevAuthFailure();
        }
        window.dispatchEvent(new CustomEvent(GMP_QUOTA_EVENT));
      };

      const origError = console.error;
      console.error = (...args: unknown[]) => {
        origError.apply(console, args);
        const msg = args.map((a) => String(a)).join(' ');
        if (
          msg.includes('OverQuotaMapError') ||
          msg.includes('QuotaExceededError')
        ) {
          window.dispatchEvent(new CustomEvent(GMP_QUOTA_EVENT));
        }
      };
    }

    return () => {
      window.removeEventListener(GMP_QUOTA_EVENT, handleQuotaEvent);
    };
  }, [onQuotaExceeded]);

  return null;
}

interface MapsQuotaBannerProps {
  visible: boolean;
}

export function MapsQuotaBanner({ visible }: MapsQuotaBannerProps) {
  if (!visible) return null;

  return (
    <div
      role="alert"
      className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
    >
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
    </div>
  );
}
