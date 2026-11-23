import { PWA_CONFIG } from "../config/pwa.config";

interface MatchArgs {
  request: Request;
  url: URL;
  sameOrigin: boolean;
}

function isPrivatePath(pathname: string) {
  return PWA_CONFIG.neverCachePrefixes.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

/** Only same-origin, non-private, GET requests are ever eligible. */
function eligible({ request, url, sameOrigin }: MatchArgs) {
  return sameOrigin && request.method === "GET" && !isPrivatePath(url.pathname);
}

export const matchNextStatic = (a: MatchArgs) =>
  eligible(a) && a.url.pathname.startsWith("/_next/static/");

export const matchFonts = (a: MatchArgs) =>
  eligible(a) && a.request.destination === "font";

export const matchImages = (a: MatchArgs) =>
  eligible(a) &&
  a.request.destination === "image" &&
  !a.url.pathname.startsWith("/_next/image");
