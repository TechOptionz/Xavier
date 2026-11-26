export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** First value of a query parameter, trimmed to a sane length. */
export const firstParam = (value: string | string[] | undefined): string | undefined => {
  const v = Array.isArray(value) ? value[0] : value;
  return v ? v.slice(0, 64) : undefined;
};
