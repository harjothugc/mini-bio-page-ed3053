"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Check, Copy, ExternalLink, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  validateProfileForm,
  type LinkErrorMap,
  type ProfileFormInput,
} from "@/lib/client/profileValidation";

type PublishResponse = {
  id: string;
  username: string;
  publicUrl: string;
};

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/30";

function normalizePublicUrl(publicUrl: string) {
  if (publicUrl.startsWith("http://") || publicUrl.startsWith("https://")) {
    return publicUrl;
  }
  const normalizedPath = publicUrl.startsWith("/") ? publicUrl : `/${publicUrl}`;
  return `${window.location.origin}${normalizedPath}`;
}

export default function HomePage() {
  const [form, setForm] = useState<ProfileFormInput>({
    username: "",
    displayName: "",
    bio: "",
    links: [{ label: "", url: "" }],
  });

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"username" | "displayName" | "bio" | "links", string>>
  >({});
  const [linkErrors, setLinkErrors] = useState<LinkErrorMap>({});
  const [submitError, setSubmitError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{
    id: string;
    username: string;
    publicUrl: string;
  } | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [isPending, startTransition] = useTransition();

  const previewPath = useMemo(() => {
    const cleaned = form.username.trim().toLowerCase();
    return cleaned ? `/u/${cleaned}` : "/u/your-name";
  }, [form.username]);

  const clearFieldError = (field: "username" | "displayName" | "bio" | "links") => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const clearLinkError = (index: number, field: "label" | "url") => {
    setLinkErrors((prev) => {
      const current = prev[index];
      if (!current?.[field]) return prev;
      const next = { ...prev };
      const entry = { ...current };
      delete entry[field];

      if (Object.keys(entry).length === 0) {
        delete next[index];
      } else {
        next[index] = entry;
      }
      return next;
    });
  };

  const updateLink = (index: number, field: "label" | "url", value: string) => {
    setForm((prev) => {
      const nextLinks = [...prev.links];
      nextLinks[index] = { ...nextLinks[index], [field]: value };
      return { ...prev, links: nextLinks };
    });
    clearLinkError(index, field);
  };

  const addLink = () => {
    setForm((prev) => ({ ...prev, links: [...prev.links, { label: "", url: "" }] }));
    clearFieldError("links");
  };

  const removeLink = (index: number) => {
    setForm((prev) => {
      if (prev.links.length === 1) return prev;
      const nextLinks = prev.links.filter((_, i) => i !== index);
      return { ...prev, links: nextLinks };
    });

    setLinkErrors((prev) => {
      const next: LinkErrorMap = {};
      Object.entries(prev).forEach(([key, value]) => {
        const currentIndex = Number(key);
        if (currentIndex < index) next[currentIndex] = value;
        if (currentIndex > index) next[currentIndex - 1] = value;
      });
      return next;
    });
  };

  const publishProfile = async () => {
    const payload = {
      username: form.username.trim().toLowerCase(),
      displayName: form.displayName.trim(),
      ...(form.bio.trim() ? { bio: form.bio.trim() } : {}),
      links: form.links.map((link) => ({
        label: link.label.trim(),
        url: link.url.trim(),
      })),
    };

    const response = await fetch("/api/profiles", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      let message = "Could not publish your page. Please try again.";
      try {
        const data = await response.json();
        if (typeof data?.error === "string") message = data.error;
        if (typeof data?.message === "string") message = data.message;
      } catch {
        // ignore non-json errors
      }
      throw new Error(message);
    }

    return (await response.json()) as PublishResponse;
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    setResult(null);
    setCopyState("idle");

    const validation = validateProfileForm(form);
    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors);
      setLinkErrors(validation.linkErrors);
      return;
    }

    setFieldErrors({});
    setLinkErrors({});
    setIsSubmitting(true);

    try {
      const published = await publishProfile();
      const resolvedUrl = normalizePublicUrl(published.publicUrl);

      startTransition(() => {
        setResult({
          id: published.id,
          username: published.username,
          publicUrl: resolvedUrl,
        });
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.publicUrl);
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("error");
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-4 py-10 sm:px-6 lg:py-16">
      <section className="mb-8">
        <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
          <Sparkles size={14} />
          Mini Bio Page
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Publish your link-in-bio page in under a minute
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
          Pick a username, add your best links, and share one clean URL with anyone.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-2xl shadow-slate-950/60 sm:p-6">
          <form onSubmit={onSubmit} className="space-y-5" data-testid="profile-form">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium text-slate-200">
                Username
              </label>
              <input
                id="username"
                data-testid="username-input"
                value={form.username}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, username: e.target.value }));
                  clearFieldError("username");
                }}
                placeholder="your-name"
                autoComplete="off"
                className={inputClass}
                maxLength={30}
              />
              <p className="text-xs text-slate-400">
                Your public URL:{" "}
                <span className="font-medium text-violet-300" data-testid="url-preview">
                  {previewPath}
                </span>
              </p>
              {fieldErrors.username && (
                <p className="text-xs text-rose-300" data-testid="username-error">
                  {fieldErrors.username}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="displayName" className="text-sm font-medium text-slate-200">
                Display name
              </label>
              <input
                id="displayName"
                data-testid="display-name-input"
                value={form.displayName}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, displayName: e.target.value }));
                  clearFieldError("displayName");
                }}
                placeholder="Jane Doe"
                className={inputClass}
                maxLength={50}
              />
              {fieldErrors.displayName && (
                <p className="text-xs text-rose-300" data-testid="display-name-error">
                  {fieldErrors.displayName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="bio" className="text-sm font-medium text-slate-200">
                Bio <span className="text-slate-400">(optional)</span>
              </label>
              <textarea
                id="bio"
                data-testid="bio-input"
                value={form.bio}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, bio: e.target.value }));
                  clearFieldError("bio");
                }}
                placeholder="I build products and share useful resources."
                maxLength={160}
                rows={3}
                className={`${inputClass} resize-none`}
              />
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{form.bio.length}/160</span>
                {fieldErrors.bio && (
                  <span className="text-rose-300" data-testid="bio-error">
                    {fieldErrors.bio}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-slate-200">Links</h2>
                <button
                  type="button"
                  onClick={addLink}
                  className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300 transition hover:bg-violet-500/20"
                  data-testid="add-link-button"
                >
                  <Plus size={14} />
                  Add link
                </button>
              </div>

              <div className="space-y-3">
                {form.links.map((link, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-800 bg-slate-950/40 p-3"
                    data-testid={`link-row-${index}`}
                  >
                    <div className="mb-3 grid gap-3 sm:grid-cols-[0.9fr_1.1fr_auto]">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-300">Label</label>
                        <input
                          value={link.label}
                          onChange={(e) => updateLink(index, "label", e.target.value)}
                          placeholder="Portfolio"
                          maxLength={30}
                          className={inputClass}
                          data-testid={`link-label-${index}`}
                        />
                        {linkErrors[index]?.label && (
                          <p className="text-xs text-rose-300" data-testid={`link-label-error-${index}`}>
                            {linkErrors[index]?.label}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-300">URL</label>
                        <input
                          value={link.url}
                          onChange={(e) => updateLink(index, "url", e.target.value)}
                          placeholder="https://example.com"
                          className={inputClass}
                          data-testid={`link-url-${index}`}
                        />
                        {linkErrors[index]?.url && (
                          <p className="text-xs text-rose-300" data-testid={`link-url-error-${index}`}>
                            {linkErrors[index]?.url}
                          </p>
                        )}
                      </div>

                      <div className="flex items-end">
                        <button
                          type="button"
                          disabled={form.links.length === 1}
                          onClick={() => removeLink(index)}
                          className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-3 text-slate-300 transition hover:border-rose-400 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`Remove link ${index + 1}`}
                          data-testid={`remove-link-${index}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {fieldErrors.links && (
                <p className="text-xs text-rose-300" data-testid="links-error">
                  {fieldErrors.links}
                </p>
              )}
            </div>

            {submitError && (
              <div
                className="rounded-xl border border-rose-500/50 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                data-testid="publish-error"
              >
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="submit-button"
              className="inline-flex w-full items-center justify-center rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Publishing..." : "Publish my bio page"}
            </button>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
            <p className="text-sm text-slate-300">
              Make one URL for everything you want to share:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-400">
              <li>Portfolio</li>
              <li>Resume</li>
              <li>Project demos</li>
              <li>Social profiles</li>
            </ul>
          </div>

          {result && (
            <div
              className="rounded-2xl border border-violet-500/40 bg-violet-500/10 p-5"
              data-testid="publish-result"
            >
              <p className="text-sm font-semibold text-violet-200">Your page is live</p>
              <p className="mt-2 break-all text-sm text-violet-100">{result.publicUrl}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 rounded-lg border border-violet-400/40 bg-slate-950/40 px-3 py-2 text-xs font-medium text-violet-100 transition hover:bg-slate-900"
                  data-testid="copy-public-url-button"
                >
                  {copyState === "copied" ? <Check size={14} /> : <Copy size={14} />}
                  {copyState === "copied"
                    ? "Copied"
                    : copyState === "error"
                      ? "Copy failed"
                      : "Copy URL"}
                </button>
                <a
                  href={result.publicUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-violet-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-400"
                  data-testid="open-public-url-button"
                >
                  Open page
                  <ExternalLink size={14} />
                </a>
              </div>
              <p className="mt-3 text-xs text-violet-200/90">
                Username: <span className="font-semibold">@{result.username}</span>
              </p>
            </div>
          )}

          {isPending && (
            <div
              className="rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-xs text-slate-300"
              data-testid="result-pending"
            >
              Updating your published result...
            </div>
          )}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
            <p className="text-xs uppercase tracking-wide text-slate-400">Try a public page</p>
            <Link
              href={previewPath}
              className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-violet-300 hover:text-violet-200"
              data-testid="preview-public-page-link"
            >
              Open {previewPath}
              <ExternalLink size={14} />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}