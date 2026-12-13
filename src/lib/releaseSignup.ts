// Use an operator-owned hosted signup form only when one has been configured.
const value = (import.meta.env.VITE_RELEASE_SIGNUP_URL ?? "").trim();
export const releaseSignup = /^https:\/\/[^\s]+$/.test(value) ? value : "";
