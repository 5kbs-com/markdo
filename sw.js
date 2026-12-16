const release={"version":"1.0.1","revision":"d6689b3b78ef","published":"2026-12-16T10:35:21.848Z","size":10337977,"sha256":"5595cbb1c2803cc01d4c394c3aa7074c3ce5cc4cc0e4f5bd18f0117d06cf516a"}, integrity={"markdo-document.png":"sha256-l/gS9FEIP9cFCw/K2PCAIDJCytBrdi7jZilzKPd3A0I=","index.html":"sha256-iNfRod4rU4pBgcSqNBAoxAGYEuadpOJQkJQBVR5LXm8=","app.js":"sha256-VZXLscKAPMAdTDlMOqcHTDzlzEzA5PW9GPARfQbPUWo=","app.css":"sha256-k00NmcOGSeeHnjlIbzFeTNtpm1BfrR+sYdyvfypF9Nw=","markdo.svg":"sha256-ImU14ZE4K3BvSij6ikVuc8MEVFDWmBhLHroEa1hWCSE=","markdo.png":"sha256-sXtvdJCc9cYRPuAqc/IAnpPHj4+Ggx+PwVO4WYQ84+w=","manifest.webmanifest":"sha256-C4f7iKx/ysIaEPKrkBTXPSoqqUXP17m3UIR4TF55fJQ=","licenses.txt":"sha256-rn0ZxVhLaw1vZI72GMfFPZDH1CzZrjRzGuht32afNDY="};
const resources = Object.keys(integrity);
const prefix = "markdo-" + self.registration.scope + "-",
    cacheName = prefix + release.revision;
self.addEventListener("install", (event) =>
    event.waitUntil(
        (async () => {
            const cache = await caches.open(cacheName);
            let loaded = 0;
            try {
                for (const file of resources) {
                    const response = await fetch(file, {
                        cache: "reload",
                        integrity: integrity[file],
                    });
                    if (!response.ok) throw Error(file);
                    const bytes = await response.clone().arrayBuffer();
                    await cache.put(file, response);
                    loaded += bytes.byteLength;
                    for (const page of await clients.matchAll({
                        includeUncontrolled: true,
                    }))
                        page.postMessage({
                            type: "progress",
                            loaded,
                            total: release.size,
                        });
                }
            } catch (e) {
                await caches.delete(cacheName);
                throw e;
            }
        })(),
    ),
);
self.addEventListener("message", (event) => {
    if (event.data === "version") event.ports[0].postMessage(release);
});
self.addEventListener("activate", (event) =>
    event.waitUntil(
        (async () => {
            for (const key of await caches.keys())
                if (key.startsWith(prefix) && key !== cacheName)
                    await caches.delete(key);
            await self.clients.claim();
        })(),
    ),
);
self.addEventListener("message", (e) => {
    if (e.data === "apply") self.skipWaiting();
});
self.addEventListener("fetch", (event) => {
    if (
        event.request.method !== "GET" ||
        !event.request.url.startsWith(self.registration.scope)
    )
        return;
    const name =
        event.request.url.slice(self.registration.scope.length).split("?")[0] ||
        "index.html";
    if (resources.includes(name))
        event.respondWith(
            caches
                .open(cacheName)
                .then(
                    async (cache) =>
                        (await cache.match(name)) || fetch(event.request),
                ),
        );
});
