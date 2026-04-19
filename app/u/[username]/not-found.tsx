import Link from "next/link";

export default function PublicProfileNotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-4 py-10">
      <div
        className="w-full rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center"
        data-testid="public-profile-not-found"
      >
        <h1 className="text-2xl font-semibold text-white">Profile not found</h1>
        <p className="mt-2 text-sm text-slate-300">
          This username hasn’t been published yet, or the page URL is incorrect.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-lg bg-violet-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-400"
        >
          Create a Mini Bio Page
        </Link>
      </div>
    </main>
  );
}