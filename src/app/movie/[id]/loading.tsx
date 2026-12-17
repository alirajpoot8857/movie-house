export default function MovieLoading() {
  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-4 py-12 sm:px-8">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <div className="skeleton-pulse aspect-[2/3] rounded-2xl bg-[#14141C]" />
        <div className="space-y-4 pt-6">
          <div className="skeleton-pulse h-12 w-2/3 rounded-lg bg-[#14141C]" />
          <div className="skeleton-pulse h-5 w-1/3 rounded bg-[#14141C]" />
          <div className="skeleton-pulse h-28 w-full max-w-2xl rounded-lg bg-[#14141C]" />
        </div>
      </div>
    </main>
  );
}
