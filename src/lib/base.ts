/** Prefixes a path in /public with the base path, which is set for the GitHub Pages build. */
export const withBase = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
