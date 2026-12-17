'use client';

import Link from 'next/link';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#09090D] px-4 text-center">
      <h1 className="text-3xl font-bold text-white">Something Went Wrong</h1>
      <p className="mt-2 text-sm text-zinc-400">
        Please try reloading this page or return to the Midnight Reel homepage.
      </p>
      <div className="mt-5 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-[#E5A93C] px-5 py-2.5 text-xs font-bold text-[#09090D] uppercase"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-white/20 px-5 py-2.5 text-xs font-semibold text-white uppercase"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
