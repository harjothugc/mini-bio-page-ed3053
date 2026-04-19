export type ProfileLinkInput = {
  label: string;
  url: string;
};

export type ProfileFormInput = {
  username: string;
  displayName: string;
  bio: string;
  links: ProfileLinkInput[];
};

export type LinkErrorMap = Record<number, { label?: string; url?: string }>;

export type ProfileValidationResult = {
  isValid: boolean;
  fieldErrors: Partial<Record<"username" | "displayName" | "bio" | "links", string>>;
  linkErrors: LinkErrorMap;
};

const USERNAME_REGEX = /^[a-z0-9-]{3,30}$/;

function isValidHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateProfileForm(input: ProfileFormInput): ProfileValidationResult {
  const fieldErrors: ProfileValidationResult["fieldErrors"] = {};
  const linkErrors: LinkErrorMap = {};

  const username = input.username.trim();
  const displayName = input.displayName.trim();
  const bio = input.bio.trim();

  if (!USERNAME_REGEX.test(username)) {
    fieldErrors.username =
      "Use 3–30 lowercase letters, numbers, or hyphens for your username.";
  }

  if (displayName.length < 1 || displayName.length > 50) {
    fieldErrors.displayName = "Display name must be between 1 and 50 characters.";
  }

  if (bio.length > 160) {
    fieldErrors.bio = "Bio can be up to 160 characters.";
  }

  if (input.links.length === 0) {
    fieldErrors.links = "Add at least one link.";
  }

  input.links.forEach((link, index) => {
    const label = link.label.trim();
    const url = link.url.trim();

    if (label.length < 1 || label.length > 30) {
      linkErrors[index] = {
        ...(linkErrors[index] ?? {}),
        label: "Label must be between 1 and 30 characters.",
      };
    }

    if (!isValidHttpUrl(url)) {
      linkErrors[index] = {
        ...(linkErrors[index] ?? {}),
        url: "Enter a valid URL that starts with http:// or https://",
      };
    }
  });

  return {
    isValid: Object.keys(fieldErrors).length === 0 && Object.keys(linkErrors).length === 0,
    fieldErrors,
    linkErrors,
  };
}