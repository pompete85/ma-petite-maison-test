const CACHE_NAME = "ma-petite-maison-v109";
const APP_FILES = ["./core.js", "./style.css", "./data.js", "./house.js", "./manifest.webmanifest", "./index.html", "./suivi.js", "./LISEZMOI.txt", "./assets/icons/icon-192.png", "./assets/icons/icon-512.png", "./assets/icons/icon-512-maskable.png", "./assets/bg/salon.webp", "./assets/bg/facade.webp", "./assets/bg/jardin.webp", "./assets/bg/cuisine.webp", "./assets/bg/chambre.webp", "./assets/bg/sdb.webp", "./assets/items/greenhouseSmall.webp", "./assets/items/landscapeFrame.webp", "./assets/items/noelHoux.webp", "./assets/items/goldFrame.webp", "./assets/items/noelBonhomme.webp", "./assets/items/oliveTreePlanter.webp", "./assets/items/sectionalSofa.webp", "./assets/items/noelBougies.webp", "./assets/items/blueIrises.webp", "./assets/items/kitchenOven.webp", "./assets/items/wildflowerVase.webp", "./assets/items/pottedShrub.webp", "./assets/items/washer.webp", "./assets/items/lemonTreePlanter.webp", "./assets/items/bathVanity.webp", "./assets/items/housePlant.webp", "./assets/items/framedMirror.webp", "./assets/items/noelCouronne.webp", "./assets/items/kitchenCounter.webp", "./assets/items/tableLamp.webp", "./assets/items/noelGrandSapin.webp", "./assets/items/traditionalSofa.webp", "./assets/items/woodDresser.webp", "./assets/items/wallClock.webp", "./assets/items/gardenMazeSmall.webp", "./assets/items/noelCalendrier.webp", "./assets/items/flowerPatch.webp", "./assets/items/noelCadeaux.webp", "./assets/items/patioTable.webp", "./assets/items/cantileverUmbrella.webp", "./assets/items/spindleChair.webp", "./assets/items/diningTable.webp", "./assets/items/kitchenFridge.webp", "./assets/items/classicLamp.webp", "./assets/items/uprightPiano.webp", "./assets/items/gardenBbq.webp", "./assets/items/gardenChairWood.webp", "./assets/items/stoneArch.webp", "./assets/items/nightstandWood.webp", "./assets/items/noelTraineau.webp", "./assets/items/clayPotsSet.webp", "./assets/items/gardenLantern.webp", "./assets/items/steppingStonesSet.webp", "./assets/items/appleTreePlanter.webp", "./assets/items/noelGuirlandeLum.webp", "./assets/items/deckPlatform.webp", "./assets/items/blanketBasket.webp", "./assets/items/pedestalSink.webp", "./assets/items/blueSofa.webp", "./assets/items/writingDesk.webp", "./assets/items/booksAndCup.webp", "./assets/items/noelOurs.webp", "./assets/items/singleBed.webp", "./assets/items/noelGuirlande.webp", "./assets/items/stoneFireplace.webp", "./assets/items/noelLanterne.webp", "./assets/items/wardrobe.webp", "./assets/items/bathMirror.webp", "./assets/items/bookcase.webp", "./assets/items/gardenBenchWood.webp", "./assets/items/ornateBed.webp", "./assets/items/noelSapinTable.webp", "./assets/items/stringLights.webp", "./assets/items/grapeTrellis.webp", "./assets/items/clawBath.webp", "./assets/items/noelBas.webp", "./assets/items/bonsaiTree.webp", "./assets/items/drawerChest.webp", "./assets/items/mustardPouf.webp", "./assets/items/kitchenSink.webp", "./assets/items/nouvelAnHorlogeMinuit.webp", "./assets/items/nouvelAnGuirlandeEtoiles.webp", "./assets/items/nouvelAnFeuArtifice.webp", "./assets/items/nouvelAnTableFete.webp", "./assets/items/nouvelAnChatNoeud.webp", "./assets/items/nouvelAnBoulesArgentees.webp", "./assets/items/nouvelAnBougiesDorees.webp", "./assets/items/nouvelAnCarteVoeux.webp", "./assets/items/bedsideLamp.webp", "./assets/items/chandelier.webp", "./assets/items/arcFloorLamp.webp", "./"];
const CORE_FILES = ["./", "./index.html", "./style.css", "./core.js", "./data.js", "./house.js", "./suivi.js", "./manifest.webmanifest"];

// Mise a jour fiable (v109) : l'ancienne version servait tout depuis le
// cache, sans jamais revalider, et skipWaiting n'arrivait qu'apres un
// cache.addAll() atomique d'environ 100 fichiers, alimente par le cache
// HTTP du navigateur : un seul echec, ou un ancien style.css encore en
// cache HTTP, figeait l'ancienne version malgre les reouvertures.
async function precache(cache, files) {
  await Promise.allSettled(files.map(async (file) => {
    const response = await fetch(new Request(file, { cache: "reload" }));
    if (response && response.ok) await cache.put(file, response);
  }));
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await precache(cache, CORE_FILES);
    await precache(cache, APP_FILES.filter((file) => !CORE_FILES.includes(file)));
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const oldKeys = keys.filter((key) => key.startsWith("ma-petite-maison-") && key !== CACHE_NAME);
    await Promise.all(oldKeys.map((key) => caches.delete(key)));
    await self.clients.claim();
    if (oldKeys.length) {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      await Promise.allSettled(windows.map((client) => client.navigate(client.url)));
    }
  })());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const isCore = event.request.mode === "navigate" || /\.(?:html|css|js|webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/");
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (isCore) {
      try {
        const response = await fetch(new Request(event.request, { cache: "reload" }));
        if (response && response.ok) await cache.put(event.request, response.clone());
        return response;
      } catch (error) {
        return (await cache.match(event.request, { ignoreSearch: true })) || cache.match("./index.html");
      }
    }
    const cached = await cache.match(event.request);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response && response.ok) await cache.put(event.request, response.clone());
    return response;
  })());
});
