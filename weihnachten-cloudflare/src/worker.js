// Liefert die Pages-Seite unter der workers.dev-Adresse aus.
const ZIEL = "https://chefsache-9na.pages.dev";

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    }
    const url = new URL(request.url);
    return fetch(new Request(ZIEL + url.pathname + url.search, request));
  },
};
