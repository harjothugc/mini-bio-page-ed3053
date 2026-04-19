import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ExternalLink, Link2 } from "lucide-react";

type PublicProfile = {
  username: string;
  displayName: string;
  bio: string;
  links: { label: string; url: string }[];
};

function getBaseUrl() {
  const incomingHeaders = headers();
  const host = incomingHeaders.get("x-forwarded-host") ?? incomingHeaders.get("host");
  const protocol = incomingHeaders.get("x-forwarded-proto") ?? "http";
  return host ? `${protocol}://${host}` : "http://localhost:3000";
}

async function getProfile(username: string): Promise<PublicProfile | null> {
  const response = await fetch(`${getBaseUrl()}/api/profiles/${encodeURIComponent(username)}`, {
    method: "GET",
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to load profile.");
  }

  return (await response.json()) as PublicProfile;
}

export default async function PublicProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const username = params.username?.trim().toLowerCase();

  if (!username) {
    notFound();
  }

  const profile = await getProfile(username);

  if (!profile) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-10 sm:px-6 lg:py-16">
      <article
        className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/70 sm:p-8"
        data-testid="public-profile-page"
      >
        <p className="text-xs uppercase tracking-wide text-violet-300">Mini Bio Page</p>
        <h1 className="mt-2 text-3xl font-semibold text-white" data-testid="public-profile-name">
          {profile.displayName}
        </h1>
        <p className="mt-1 text-sm text-violet-300" data-testid="public-profile-username">
          @{profile.username}
        </p>

        {profile.bio ? (
          <p className="mt-4 text-sm leading-relaxed text-slate-300" data-testid="public-profile-bio">
            {profile.bio}
          </p>
        ) : null}

        <div className="mt-6 space-y-3" data-testid="public-profile-links">
          {profile.links.map((link, index) => (
            <a
              key={`${link.url}-${index}`}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950/50 px-4 py-3 text-sm text-slate-100 transition hover:border-violet-500/50 hover:bg-violet-500/10"
              data-testid={`public-link-${index}`}
            >
              <span className="inline-flex items-center gap-2">
                <Link2 size={15} className="text-violet-300" />
                {link.label}
              </span>
              <ExternalLink size={14} className="text-slate-400 transition group-hover:text-violet-300" />
            </a>
          ))}
        </div>
      </article>

      <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/40 px-4 py-3 text-xs text-slate-400">
        <span>Want your own page?</span>
        <Link href="/" className="font-medium text-violet-300 hover:text-violet-200">
          Create yours
        </Link>
      </div>
    </main>
  );
}