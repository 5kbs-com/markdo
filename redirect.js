const path = location.pathname;
if (/^\/(?:(?:en|vi)\/)?donate\/?$/.test(path)) {
    location.replace("https://www.5kbs.com/donate");
} else if (/^\/(?:(?:en|vi)\/)?(?:download|eula|terms|privacy|licenses|releases\/\d+\.\d+\.\d+)\/?$/.test(path)) {
    location.replace("https://markdo-app.kio.run" + path + location.search + location.hash);
}
