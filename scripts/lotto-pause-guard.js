/* Phase92 private pause guard; activate only after separate release approval. */
(() => {
  self.addEventListener("fetch", event => {
    const url = new URL(event.request.url);
    if (event.request.method !== "GET" || url.origin !== self.location.origin ||
        url.pathname !== "/lotto-adsterra-loader.js") return;
    event.stopImmediatePropagation();
    event.respondWith(new Response("/* Apps & Games — temporary advertising pause, private source proposal.\n * No provider request, ad insertion, cookie read, storage write or automatic reactivation.\n * Restore only after Shared Core verification and separate explicit approval.\n */\n\"use strict\";\n", {
      status: 200, headers: {"Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"}
    }));
  });
})();