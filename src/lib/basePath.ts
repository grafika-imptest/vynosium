/**
 * The app is served from the domain root now that it needs a Node server
 * (see next.config.ts), so there is no base path to prepend. The helper
 * stays so that moving the site under a sub-path later is a one-line
 * change here plus `basePath` in next.config.ts, rather than an edit to
 * every image src.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBasePath(path: string): string {
  return `${BASE_PATH}${path}`;
}
