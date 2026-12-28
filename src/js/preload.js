import { MEMORIES } from "./memoriesData.js";

const preloadImage = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = resolve;
    img.onerror = resolve;
    img.src = url;
  });

const warmCacheUrl = (url) =>
  fetch(url, { cache: "force-cache" }).catch(() => {});

export const startBackgroundPreload = async () => {
  // 1. Priority assets needed right after pulling the cord (cake, card, NASA Earth)
  const priorityImages = [
    new URL("../resources/img/matchbox.png", import.meta.url).href,
    new URL("../pic.jpeg", import.meta.url).href,
    new URL("../pic2.jpeg", import.meta.url).href,
  ];

  await Promise.all(priorityImages.map(preloadImage));

  // 2. Preload all 14 photos into browser cache
  const photos = (MEMORIES.photos || []).map((p) => p.src);
  for (let i = 0; i < photos.length; i += 4) {
    await Promise.all(photos.slice(i, i + 4).map(preloadImage));
  }

  // 3. Warm-cache videos in background (her spotlight video first, then 3 memory videos)
  const videos = [
    ...(MEMORIES.herVideos || []).map((v) => v.src),
    ...(MEMORIES.memoryVideos || []).map((v) => v.src),
  ];

  for (const vUrl of videos) {
    await warmCacheUrl(vUrl);
  }
};
