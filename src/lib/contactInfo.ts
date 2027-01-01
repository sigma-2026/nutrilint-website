export const CONTACT_INFO = {
  email: (import.meta.env.VITE_CONTACT_EMAIL ?? "").trim(),
  qq: (import.meta.env.VITE_CONTACT_QQ ?? "").trim(),
  feedbackUrl: (import.meta.env.VITE_CONTACT_URL ?? "").trim(),
} as const;

export const HAS_DIRECT_CONTACT = Boolean(
  CONTACT_INFO.email || CONTACT_INFO.qq || CONTACT_INFO.feedbackUrl
);
