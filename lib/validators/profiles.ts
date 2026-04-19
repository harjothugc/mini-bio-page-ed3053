import { z } from "zod";

export const usernameSchema = z
  .string()
  .regex(/^[a-z0-9-]{3,30}$/, "username must be 3-30 chars: lowercase letters, numbers, or hyphen");

export const profileLinkSchema = z.object({
  label: z.string().min(1, "label is required").max(30, "label must be at most 30 characters"),
  url: z
    .string()
    .url("url must be a valid URL")
    .refine((value) => value.startsWith("http://") || value.startsWith("https://"), {
      message: "url must start with http:// or https://",
    }),
});

export const createProfileBodySchema = z.object({
  username: usernameSchema,
  displayName: z.string().min(1, "displayName is required").max(50, "displayName must be at most 50 characters"),
  bio: z.string().max(160, "bio must be at most 160 characters").optional(),
  links: z.array(profileLinkSchema).min(1, "at least one link is required"),
});

export const getProfileParamsSchema = z.object({
  username: usernameSchema,
});

export const profileLinksJsonSchema = z.array(profileLinkSchema);