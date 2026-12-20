const CACHE_NAME = "ma-petite-maison-v89-v3";
const APP_FILES = ["./core.js", "./style.css", "./data.js", "./house.js", "./manifest.webmanifest", "./index.html", "./suivi.js", "./LISEZMOI.txt", "./assets/icons/icon-192.png", "./assets/icons/icon-512.png", "./assets/icons/icon-512-maskable.png", "./assets/bg/salon.webp", "./assets/bg/facade.webp", "./assets/bg/jardin.webp", "./assets/bg/cuisine.webp", "./assets/bg/chambre.webp", "./assets/bg/sdb.webp", "./assets/items/greenhouseSmall.webp", "./assets/items/landscapeFrame.webp", "./assets/items/noelHoux.webp", "./assets/items/goldFrame.webp", "./assets/items/noelBonhomme.webp", "./assets/items/oliveTreePlanter.webp", "./assets/items/sectionalSofa.webp", "./assets/items/noelBougies.webp", "./assets/items/blueIrises.webp", "./assets/items/kitchenOven.webp", "./assets/items/wildflowerVase.webp", "./assets/items/pottedShrub.webp", "./assets/items/washer.webp", "./assets/items/lemonTreePlanter.webp", "./assets/items/bathVanity.webp", "./assets/items/housePlant.webp", "./assets/items/framedMirror.webp", "./assets/items/noelCouronne.webp", "./assets/items/kitchenCounter.webp", "./assets/items/tableLamp.webp", "./assets/items/noelGrandSapin.webp", "./assets/items/traditionalSofa.webp", "./assets/items/woodDresser.webp", "./assets/items/wallClock.webp", "./assets/items/gardenMazeSmall.webp", "./assets/items/noelCalendrier.webp", "./assets/items/flowerPatch.webp", "./assets/items/noelCadeaux.webp", "./assets/items/patioTable.webp", "./assets/items/cantileverUmbrella.webp", "./assets/items/spindleChair.webp", "./assets/items/diningTable.webp", "./assets/items/kitchenFridge.webp", "./assets/items/classicLamp.webp", "./assets/items/uprightPiano.webp", "./assets/items/gardenBbq.webp", "./assets/items/gardenChairWood.webp", "./assets/items/stoneArch.webp", "./assets/items/nightstandWood.webp", "./assets/items/noelTraineau.webp", "./assets/items/clayPotsSet.webp", "./assets/items/gardenLantern.webp", "./assets/items/steppingStonesSet.webp", "./assets/items/appleTreePlanter.webp", "./assets/items/noelGuirlandeLum.webp", "./assets/items/deckPlatform.webp", "./assets/items/blanketBasket.webp", "./assets/items/pedestalSink.webp", "./assets/items/blueSofa.webp", "./assets/items/writingDesk.webp", "./assets/items/booksAndCup.webp", "./assets/items/noelOurs.webp", "./assets/items/singleBed.webp", "./assets/items/noelGuirlande.webp", "./assets/items/stoneFireplace.webp", "./assets/items/noelLanterne.webp", "./assets/items/wardrobe.webp", "./assets/items/bathMirror.webp", "./assets/items/bookcase.webp", "./assets/items/gardenBenchWood.webp", "./assets/items/ornateBed.webp", "./assets/items/noelSapinTable.webp", "./assets/items/stringLights.webp", "./assets/items/grapeTrellis.webp", "./assets/items/clawBath.webp", "./assets/items/noelBas.webp", "./assets/items/bonsaiTree.webp", "./assets/items/drawerChest.webp", "./assets/items/mustardPouf.webp", "./assets/items/kitchenSink.webp", "./"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("ma-petite-maison-") && key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    if (response && response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)); }
    return response;
  }).catch(() => caches.match("./index.html"))));
});
