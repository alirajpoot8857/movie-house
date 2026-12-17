'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { isAgeVerified, markAgeVerified } from '@/lib/storage';

interface AgeGateModalProps {
  isMature: boolean;
  title: string;
}

export const AgeGateModal: React.FC<AgeGateModalProps> = ({ isMature, title }) => {
  const [verified, setVerified] = useState(true);

  useEffect(() => {
    if (!isMature) {
      setVerified(true);
      return;
    }
    setVerified(isAgeVerified());
  }, [isMature]);

  if (!isMature || verified) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090D]/95 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Age verification required"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E11D48]/50 bg-[#14141C] p-6 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E11D48]/15 text-[#E11D48]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <span className="mt-4 inline-block rounded bg-[#E11D48] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
          18+ Mature Rated
        </span>
        <h2 className="mt-3 text-2xl font-bold text-white">Age Verification Required</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          <strong className="text-white">{title}</strong> carries a mature (18+/R) classification for intense horror, violence, or thematic material. Please confirm you are 18 or older to continue.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              markAgeVerified();
              setVerified(true);
            }}
            className="flex-1 rounded-lg bg-[#E5A93C] px-4 py-2.5 text-xs font-bold tracking-wider text-[#09090D] uppercase hover:brightness-110"
          >
            I am 18 or Older — Continue
          </button>
          <Link
            href="/"
            className="flex-1 rounded-lg border border-white/20 bg-[#09090D] px-4 py-2.5 text-xs font-semibold tracking-wider text-zinc-300 uppercase hover:text-white"
          >
            Go Back
          </Link>
        </div>
      </div>
    </div>
  );
};
