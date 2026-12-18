/* Silly RNG OTA Full-Resource Cache Service Worker (v1.2.0) */
const CACHE_NAME = 'silly-rng-ota-v1.2.0';
const CORE_PRECACHE = ["./","./index.html","./css/25-mobile-opt.css","./js/25-mobile-opt.js","./js/26-firebase-cloud.js","./version.json","./studio.html","./sw-ota.js","./js/00-asset-manager.js","./js/00b-audio-manager.js","./js/01-state-config.js","./js/02-data-characters.js","./js/02b-character-art.js","./js/02c-pack-anis.js","./js/02c-pack-flash-fx.js","./js/02c-pack-geto-fx.js","./js/02c-pack-gojo-awakened.js","./js/02c-pack-ichigo-hollow.js","./js/02c-pack-kabuto-fx.js","./js/02c-pack-kakuzu-fx.js","./js/02c-pack-megumi-fx.js","./js/02c-pack-nami-fx.js","./js/02c-pack-rapi.js","./js/02c-pack-rin-fx.js","./js/02c-pack-sanji-fx.js","./js/02c-pack-superman-fx.js","./js/02c-pack-tsunade-fx.js","./js/03-gacha-economy.js","./js/04-battle-engine.js","./js/04a-combat-log.js","./js/05-battle-render.js","./js/06-backgrounds-ui.js","./js/07-asset-hooks.js","./js/08-server-ao.js","./js/09-ui-v2.js","./js/10-banner-gift.js","./js/11-rngx.js","./js/12-limit-break.js","./js/13-honor-trade.js","./js/14-ui-v3.js","./js/15-vx-rework.js","./js/20-nikke-ui.js","./js/21-nikke-battle.js","./js/22-nikke-collection.js","./js/23-nikke-guild.js","./js/24-perf.js","./js/90-studio-apply.js","./js/90-studio-data.js","./js/90-studio-order.js","./js/studio/studio-app.js","./js/studio/studio-boot.js","./js/studio/studio-game.js","./js/studio/studio-health.js","./js/studio/studio-io.js","./js/studio/studio-manifest.js","./js/studio/studio-project.js","./js/battle/00-registry.js","./js/battle/skills-01.js","./js/battle/skills-02.js","./js/battle/skills-03.js","./js/battle/skills-04.js","./js/battle/skills-05.js","./js/battle/skills-06.js","./js/battle/skills-07.js","./js/battle/skills-08.js","./js/battle/skills-09.js","./js/battle/skills-10.js","./js/battle/skills-11.js","./js/battle/skills-12.js","./js/battle/skills-pack-anis.js","./js/battle/skills-pack-gojo-awakened.js","./js/battle/skills-pack-ichigo-hollow.js","./js/battle/skills-pack-rapi.js","./css/00-assets.css","./css/01-characters-1.css","./css/02-characters-2.css","./css/03-characters-3.css","./css/04-characters-4.css","./css/05-ui-backgrounds.css","./css/11-rngx.css","./css/12-limit-break.css","./css/13-honor-trade.css","./css/14-ui-v3.css","./css/20-nikke-ui.css","./css/21-nikke-game.css","./css/23-nikke-guild.css","./css/24-perf.css","./css/30-chars-anis.css","./css/30-chars-flash.css","./css/30-chars-geto.css","./css/30-chars-gojo-awakened.css","./css/30-chars-gojo-blue.css","./css/30-chars-ichigo-hollow.css","./css/30-chars-kabuto.css","./css/30-chars-kakuzu.css","./css/30-chars-megumi.css","./css/30-chars-nami.css","./css/30-chars-rapi.css","./css/30-chars-rin.css","./css/30-chars-sanji.css","./css/30-chars-superman.css","./css/30-chars-tsunade.css","./css/27-encyclopedia.css","./js/27-encyclopedia.js","./assets/manifest.js","./js/31-combat-v2.js","./js/32-gacha-v2.js","./css/31-combat-v2.css","./css/32-gacha-v2.css"];
const ASSET_WARMUP = ["./assets/DINHHUY.mp4","./assets/video/goddess-of-victory.1920x1080.mp4","./assets/video/icfc.mp4","./assets/video/jonathan-joestar.mp4","./assets/video/nikke-goddess-of-victory.1920x1080.mp4","./assets/studio/raiden_mythic/ndoyitqz1hf71.gif","./assets/studio/hashirama_founder/3.png","./assets/img/chars/_example.png","./assets/img/bg/demon_slayer_infinity_castle_animated_wallpaper_by_favorisxp_dk6jetj-pre.jpg","./assets/img/bg/images.jpg","./assets/img/bg/infinity_castle.jpg","./assets/img/bg/_example_bg.png","./assets/audio/bgm/Good Day Commander [GODDESS OF VICTORY NIKKE OST].mp3","./assets/audio/bgm/Infinity Castle Ost (Kimetsu no Yaiba).mp3","./assets/audio/bgm/infinity_castle.mp3","./assets/audio/bgm/JOJO SONO CHINO SADAME.mp3","./assets/audio/bgm/Jonathan.mp3","./assets/audio/bgm/Screenshot_1.jpg","./assets/audio/bgm/Threads of Memory GODDESS OF VICTORY NIKKE OST.mp3","./assets/audio/bgm/Usagi Flap.mp3"];

async function safeCacheAddBatch(cache, urls, batchSize) {
  for (let i = 0; i < urls.length; i += batchSize) {
    const slice = urls.slice(i, i + batchSize);
    await Promise.all(
      slice.map((u) =>
        cache.match(u).then((hit) => {
          if (hit) return;
          return fetch(u).then((res) => {
            if (res && res.ok) return cache.put(u, res);
          }).catch(() => {});
        })
      )
    );
  }
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => safeCacheAddBatch(cache, CORE_PRECACHE, 8))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(async () => {
      await self.clients.claim();
      const cache = await caches.open(CACHE_NAME);
      safeCacheAddBatch(cache, ASSET_WARMUP, 6).catch(() => {});
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const p = url.pathname.toLowerCase();
  const isCodeOrData =
    req.mode === 'navigate' ||
    p.endsWith('/') ||
    p.endsWith('.html') ||
    p.endsWith('.js') ||
    p.endsWith('.css') ||
    p.endsWith('.json');

  // Network-first (bypassing stale WebView HTTP cache) for all HTML, JS, CSS & JSON data
  // so edits pushed directly to GitHub (like char rates or Cloud patch) auto-update on next open!
  if (isCodeOrData) {
    event.respondWith(
      fetch(req.url, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Stale-while-revalidate for heavy images, audio & fonts: instant load + silent background refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      const netFetch = fetch(req.url, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || netFetch;
    })
  );
});
