const release={"version":"1.0.1","revision":"293b7669b309","published":"2026-12-20T08:23:15.845Z","size":10258155,"sha256":"10fbf56553282ca3c26bb73bdd74f7c6a92b06e4c8d9bd5445e5af0414b015a6"}, integrity={"markdo-document.png":"sha256-l/gS9FEIP9cFCw/K2PCAIDJCytBrdi7jZilzKPd3A0I=","index.html":"sha256-59C+lEGLhfeeNztKldyzmeNoATVn1yD1Hbw0vf2CMwA=","app.js":"sha256-EPv1ZVMoLKPCa7c73XT3xqkrBuTI2b1UReWvBBSwFaY=","app.css":"sha256-Sytx+QXIjqF/+8R/pCUL2rfl0JJy2SwRYLJ/2YpVuFg=","markdo.svg":"sha256-ImU14ZE4K3BvSij6ikVuc8MEVFDWmBhLHroEa1hWCSE=","markdo.png":"sha256-sXtvdJCc9cYRPuAqc/IAnpPHj4+Ggx+PwVO4WYQ84+w=","manifest.webmanifest":"sha256-C4f7iKx/ysIaEPKrkBTXPSoqqUXP17m3UIR4TF55fJQ=","licenses.txt":"sha256-ynXefYcyVPHgSWyutuVA0DuQ7TPAzdDOVYWkPo6/2JQ=","feature-bindings.js":"sha256-aFXnmK8bksSNSDn6WKQgYx10VZ736CPFuom+jAihrXs=","feature-code.css":"sha256-nlTQE8qNtXsqCBCbwc6lSDCOio8ebsGzDdsDGpcQlPE=","feature-code.js":"sha256-8CvvSAek1q4sUdvxt+Ksg7aTpU0b8yGVQ0urHVWcgXs=","feature-diagram.js":"sha256-0ff4nPSoMzZn9wOVNfHrXF/DQklutXzVzQAAI55f4yk=","feature-editor.js":"sha256-k8SwwfDBTtJ64QvaI2wPpPuynx0WgfEWdQP9LSmG6WU=","feature-images.js":"sha256-0WflBGYw9H3vWo6EWOuks5DgVJ4I8l/o8TmIG8c0Rqg=","feature-math.css":"sha256-1voOfqam90EgebHhSCPgv3DqpoY7Grfqhg8V8lwdZOE=","feature-math.js":"sha256-Bp2iqG9f/eZ8eBd4DkK3orQqoAlx/MxVawA33aLg1sE=","feature-preview.js":"sha256-ShwaF29Ng+aqyaERWEqToLQVmZ5RwjW3/M3jWUiCZTg=","feature-shared.js":"sha256-slHaRIrwocEPuRQ7QenqDh2d1x3sqn9M85H5TRJrIVk=","feature-visual.css":"sha256-Mzk0rGbRmyMuY2kTTTxmm8BBDNOuiIJjiFhj9h3kmRI=","feature-visual.js":"sha256-DQi5YAHTLbbPaQZW+afMr5lh430r0aoxGDeu5uKns6Y="};
const resources = Object.keys(integrity);
const prefix = "markdo-" + self.registration.scope + "-",
    cacheName = prefix + release.revision;
self.addEventListener("install", (event) =>
    event.waitUntil(
        (async () => {
            const cache = await caches.open(cacheName);
            let loaded = 0;
            try {
                const queue = [...resources];
                async function cacheFiles() {
                while (queue.length) {
                    const file = queue.shift();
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
                }
                await Promise.all([cacheFiles(), cacheFiles(), cacheFiles()]);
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
