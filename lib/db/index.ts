import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import { profiles } from "./schema";

const client = createClient({
  url: process.env.LIBSQL_URL ?? "file:./app.db",
  authToken: process.env.LIBSQL_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
export { schema };

export type Profiles = typeof profiles.$inferSelect;

export async function listProfiles(): Promise<Profiles[]> {
  return db.select().from(profiles);
}

export async function getProfilesById(id: string): Promise<Profiles | undefined> {
  return db.select().from(profiles).where(eq(profiles.id, id)).get();
}

type CreateProfilesInput = Omit<typeof profiles.$inferInsert, "id" | "created_at" | "updated_at"> &
  Partial<Pick<typeof profiles.$inferInsert, "id">>;

export async function createProfiles(data: CreateProfilesInput): Promise<Profiles> {
  const row = await db
    .insert(profiles)
    .values({
      id: data.id ?? crypto.randomUUID(),
      username: data.username,
      display_name: data.display_name,
      bio: data.bio ?? null,
      links_json: data.links_json,
      created_at: new Date(),
      updated_at: new Date(),
    })
    .returning()
    .get();

  return row;
}

type UpdateProfilesInput = Partial<Omit<typeof profiles.$inferInsert, "id" | "created_at" | "updated_at">>;

export async function updateProfiles(id: string, patch: UpdateProfilesInput): Promise<Profiles | undefined> {
  const values: Partial<typeof profiles.$inferInsert> = {
    updated_at: new Date(),
  };

  if (patch.username !== undefined) values.username = patch.username;
  if (patch.display_name !== undefined) values.display_name = patch.display_name;
  if (patch.bio !== undefined) values.bio = patch.bio;
  if (patch.links_json !== undefined) values.links_json = patch.links_json;

  return db.update(profiles).set(values).where(eq(profiles.id, id)).returning().get();
}

export async function deleteProfiles(id: string): Promise<Profiles | undefined> {
  return db.delete(profiles).where(eq(profiles.id, id)).returning().get();
}