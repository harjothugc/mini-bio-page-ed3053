import { listProfiles } from "@/lib/db";
import { getProfileParamsSchema, profileLinksJsonSchema } from "@/lib/validators/profiles";

function getValidationErrorMessage(error: { issues?: Array<{ message?: string }> }): string {
  return error.issues?.[0]?.message || "Invalid request params";
}

export async function GET(_req: Request, { params }: { params: { username: string } }) {
  const parsedParams = getProfileParamsSchema.safeParse(params);
  if (!parsedParams.success) {
    return Response.json(
      { error: getValidationErrorMessage(parsedParams.error), code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  try {
    const profile = (await listProfiles()).find((row) => row.username === parsedParams.data.username);

    if (!profile) {
      return Response.json({ error: "Profile not found", code: "NOT_FOUND" }, { status: 404 });
    }

    let rawLinks: unknown;
    try {
      rawLinks = JSON.parse(profile.links_json);
    } catch {
      return Response.json({ error: "Profile data is invalid", code: "INTERNAL_ERROR" }, { status: 500 });
    }

    const linksParsed = profileLinksJsonSchema.safeParse(rawLinks);
    if (!linksParsed.success) {
      return Response.json({ error: "Profile data is invalid", code: "INTERNAL_ERROR" }, { status: 500 });
    }

    return Response.json({
      username: profile.username,
      displayName: profile.display_name,
      bio: profile.bio ?? "",
      links: linksParsed.data,
    });
  } catch {
    return Response.json({ error: "Failed to fetch profile", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}