/** Native anchors and images need the repository prefix on GitHub Pages. */
export function sitePath(path: string) {
  return path.startsWith("/") && !path.startsWith("//")
    ? (process.env.NEXT_PUBLIC_SITE_BASE_PATH || "") + path
    : path;
}
