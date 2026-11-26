// Shared by the client forms and the API routes so both sides apply the same rules.

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && value.trim().length <= 254;

/** A phone number needs at least six digits; formatting characters are ignored. */
export const isPhone = (value: string) => {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 6 && digits.length <= 15 && /^[\d\s()+.-]+$/.test(value.trim());
};

export const clean = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
