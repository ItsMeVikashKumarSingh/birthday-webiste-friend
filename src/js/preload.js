import { MEMORIES } from "./memoriesData.js";

const VIDEO_BLOB_CACHE = new Map();
const VIDEO_PROMISES = new Map();

const preloadImage = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = resolve;
    img.onerror = resolve;
    img.src = url;
  });

const preloadVideoBlob = (url) => {
  if (VIDEO_PROMISES.has(url)) return VIDEO_PROMISES.get(url);
  const p = fetch(url)
    .then((res) => (res.ok ? res.blob() : null))
    .then((blob) => {
      if (blob) {
        const objUrl = URL.createObjectURL(blob);
        VIDEO_BLOB_CACHE.set(url, objUrl);
        return objUrl;
      }
      return url;
    })
    .catch(() => url);
  VIDEO_PROMISES.set(url, p);
  return p;
};

export const getCachedVideoUrl = (url) => VIDEO_BLOB_CACHE.get(url) || url;
export const whenVideoReady = (url) => preloadVideoBlob(url);

export const startBackgroundPreload = () => {
  const isDesktop = window.innerWidth >= 769;

  // 1. Priority assets (backgrounds, matchbox, portraits)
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

  // Fire all 3 streams immediately in parallel from Slide 0!
  priorityImages.forEach(preloadImage);

  (MEMORIES.photos || []).forEach((p) => preloadImage(p.src));

  const videos = [
    ...(MEMORIES.herVideos || []).map((v) => v.src),
    ...(MEMORIES.memoryVideos || []).map((v) => v.src),
  ];
  videos.forEach(preloadVideoBlob);
};
