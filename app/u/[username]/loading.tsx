export default function PublicProfileLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-10 sm:px-6 lg:py-16">
      <div
        className="animate-pulse rounded-3xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8"
        data-testid="public-profile-loading"
      >
        <div className="h-3 w-28 rounded bg-slate-700" />
        <div className="mt-4 h-8 w-56 rounded bg-slate-700" />
        <div className="mt-2 h-4 w-32 rounded bg-slate-700" />
        <div className="mt-6 h-4 w-full rounded bg-slate-800" />
        <div className="mt-2 h-4 w-4/5 rounded bg-slate-800" />
        <div className="mt-6 space-y-3">
          <div className="h-12 w-full rounded-xl bg-slate-800" />
          <div className="h-12 w-full rounded-xl bg-slate-800" />
          <div className="h-12 w-full rounded-xl bg-slate-800" />
        </div>
      </div>
    </main>
  );
}