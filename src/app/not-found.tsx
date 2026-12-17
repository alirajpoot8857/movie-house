import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#09090D] px-4 text-center">
      <p className="text-xs font-bold tracking-[0.25em] text-[#E5A93C] uppercase">404 Error</p>
      <h1 className="mt-2 text-4xl font-black text-white sm:text-5xl">
        This Reel Doesn&apos;t Exist.
      </h1>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        The movie or page you requested could not be found.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-[#E5A93C] px-5 py-2.5 text-xs font-bold text-[#09090D] uppercase"
      >
        Return Home
      </Link>
    </main>
  );
}
