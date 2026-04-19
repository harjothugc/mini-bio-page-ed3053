import { createProfiles, listProfiles } from "@/lib/db";
import { createProfileBodySchema } from "@/lib/validators/profiles";

function getValidationErrorMessage(error: { issues?: Array<{ message?: string }> }): string {
  return error.issues?.[0]?.message || "Invalid request body";
}

function isUsernameConflictError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return msg.includes("unique") || msg.includes("constraint") || msg.includes("profiles_username_unique");
}

export async function POST(req: Request) {
  let rawBody: unknown;

  try {
    rawBody = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body", code: "BAD_REQUEST" }, { status: 400 });
  }

  const parsed = createProfileBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      { error: getValidationErrorMessage(parsed.error), code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  const { username, displayName, bio, links } = parsed.data;

  try {
    const existing = (await listProfiles()).find((profile) => profile.username === username);
    if (existing) {
      return Response.json({ error: "Username is already taken", code: "CONFLICT" }, { status: 409 });
    }

    const created = await createProfiles({
      username,
      display_name: displayName,
      bio: bio ?? null,
      links_json: JSON.stringify(links),
    });

    const publicUrl = new URL(`/u/${created.username}`, req.url).toString();

    return Response.json(
      {
        id: created.id,
        username: created.username,
        publicUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    if (isUsernameConflictError(error)) {
      return Response.json({ error: "Username is already taken", code: "CONFLICT" }, { status: 409 });
    }

    return Response.json({ error: "Failed to create profile", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}