let coepCredentialless = true;
if (typeof window === "undefined") {
  self.addEventListener("install", () => self.skipWaiting());
  self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
  self.addEventListener("fetch", event => {
    const r = event.request;
    if (r.cache === "only-if-cached" && r.mode !== "same-origin") return;
    const req = (coepCredentialless && r.mode === "no-cors")
      ? new Request(r, { credentials: "omit" }) : r;
    event.respondWith(fetch(req).then(res => {
      if (res.status === 0) return res;
      const h = new Headers(res.headers);
      h.set("Cross-Origin-Embedder-Policy", coepCredentialless ? "credentialless" : "require-corp");
      if (!coepCredentialless) h.set("Cross-Origin-Resource-Policy", "cross-origin");
      h.set("Cross-Origin-Opener-Policy", "same-origin");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }).catch(err => console.error(err)));
  });
} else if (navigator.serviceWorker) {
  navigator.serviceWorker.register(document.currentScript.src)
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      if (!navigator.serviceWorker.controller && !sessionStorage.getItem("coiReloaded")) {
        sessionStorage.setItem("coiReloaded", "1");
        location.reload();
      }
    })
    .catch(err => console.error("COI SW register failed", err));
}
