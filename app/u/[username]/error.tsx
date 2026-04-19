"use client";

import Link from "next/link";

export default function PublicProfileError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-4 py-10">
      <div
        className="w-full rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-center"
        data-testid="public-profile-error"
      >
        <h2 className="text-xl font-semibold text-rose-100">Couldn’t load this bio page</h2>
        <p className="mt-2 text-sm text-rose-200/90">
          The profile may be temporarily unavailable. Try again or return to the home page.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={reset}
            className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400"
            data-testid="retry-public-profile-button"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-rose-300/40 px-4 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-500/20"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}