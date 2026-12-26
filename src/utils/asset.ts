/**
 * Resolves relative public asset paths against Vite's statically injected BASE_URL.
 * Leaves absolute HTTP(S), blob:, and data: URLs untouched.
 */
export const asset = (p: string): string => {
  if (/^(https?:|blob:|data:)/i.test(p)) {
    return p;
  }
  return `${import.meta.env.BASE_URL}${p.replace(/^\/+/, '')}`;
};
