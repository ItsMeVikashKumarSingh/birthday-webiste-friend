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
  const isDesktop = window.innerWidth >= 769;

  // 1. Priority assets needed right after pulling the cord (cake, bg-1, card, NASA Earth)
  const priorityImages = [
    isDesktop
      ? new URL("../resources/backgrounds/bg-1-desktop.webp", import.meta.url).href
      : new URL("../resources/backgrounds/bg-1.webp", import.meta.url).href,
    new URL("../resources/img/matchbox.png", import.meta.url).href,
    new URL("../pic.jpeg", import.meta.url).href,
    new URL("../pic2.jpeg", import.meta.url).href,
    isDesktop
      ? new URL("../resources/backgrounds/bg-2-desktop.webp", import.meta.url).href
      : new URL("../resources/backgrounds/bg-2.webp", import.meta.url).href,
    isDesktop
      ? new URL("../resources/backgrounds/bg-3-desktop.webp", import.meta.url).href
      : new URL("../resources/backgrounds/bg-3.webp", import.meta.url).href,
    isDesktop
      ? new URL("../resources/backgrounds/bg-4-desktop.webp", import.meta.url).href
      : new URL("../resources/backgrounds/bg-4.webp", import.meta.url).href,
    isDesktop
      ? new URL("../resources/backgrounds/bg-5-desktop.webp", import.meta.url).href
      : new URL("../resources/backgrounds/bg-5.webp", import.meta.url).href,
    isDesktop
      ? new URL("../resources/backgrounds/bg-6-desktop.webp", import.meta.url).href
      : new URL("../resources/backgrounds/bg-6.webp", import.meta.url).href,
    isDesktop
      ? new URL("../resources/backgrounds/bg-7-desktop.webp", import.meta.url).href
      : new URL("../resources/backgrounds/bg-7.webp", import.meta.url).href,
  ];

  await Promise.all(priorityImages.map(preloadImage));

  // 2. Start preloading videos AND photos in parallel so videos are ready fast!
  const videos = [
    ...(MEMORIES.herVideos || []).map((v) => v.src),
    ...(MEMORIES.memoryVideos || []).map((v) => v.src),
  ];

  const videoPromise = Promise.all(videos.map(warmCacheUrl));

  const photos = (MEMORIES.photos || []).map((p) => p.src);
  const photoPromise = (async () => {
    for (let i = 0; i < photos.length; i += 4) {
      await Promise.all(photos.slice(i, i + 4).map(preloadImage));
    }
  })();

  await Promise.all([videoPromise, photoPromise]);
};
