import { MEMORIES } from "./memoriesData.js";
import { getCachedVideoUrl, whenVideoReady } from "./preload.js";

const TAPES = [
  new URL("../resources/stickers/tape-1.webp", import.meta.url).href,
  new URL("../resources/stickers/tape-2.webp", import.meta.url).href,
  new URL("../resources/stickers/tape-3.webp", import.meta.url).href,
  new URL("../resources/stickers/tape-4.webp", import.meta.url).href,
  new URL("../resources/stickers/tape-5.webp", import.meta.url).href,
  new URL("../resources/stickers/tape-6.webp", import.meta.url).href,
  new URL("../resources/stickers/tape-7.webp", import.meta.url).href,
];

const STICKERS = [
  new URL("../resources/stickers/sticker-2.webp", import.meta.url).href,
  new URL("../resources/stickers/sticker-3.webp", import.meta.url).href,
  new URL("../resources/stickers/sticker-5.webp", import.meta.url).href,
  new URL("../resources/stickers/sticker-6.webp", import.meta.url).href,
  new URL("../resources/stickers/cat-glasses.webp", import.meta.url).href,
];

const ROTATIONS = [-2.5, 2.0, -1.5, 2.4, -2.0, 1.5];

let activeVideos = 0;

const attachVideoAudioSync = (videoEl, musicAudio, isMusicManuallyMuted) => {
  videoEl.addEventListener("play", () => {
    document.querySelectorAll(".polaroid-card video").forEach((other) => {
      if (other !== videoEl && !other.paused) {
        other.pause();
      }
    });
    activeVideos++;
    if (musicAudio && !musicAudio.paused) {
      musicAudio.pause();
    }
  });

  const resumeIfIdle = () => {
    activeVideos = Math.max(0, activeVideos - 1);
    if (activeVideos === 0 && musicAudio && !isMusicManuallyMuted()) {
      musicAudio.play().catch(() => {});
    }
  };

  videoEl.addEventListener("pause", resumeIfIdle);
  videoEl.addEventListener("ended", resumeIfIdle);
};

const createVideoCard = (vid, idx, musicAudio, isMusicManuallyMuted, isSpotlight = false) => {
  const card = document.createElement("div");
  card.className = isSpotlight ? "polaroid-card video-card spotlight-card" : "polaroid-card video-card";
  card.style.setProperty("--tilt", isSpotlight ? "-1deg" : `${ROTATIONS[idx % ROTATIONS.length]}deg`);

  const tape = document.createElement("img");
  tape.src = TAPES[idx % TAPES.length];
  tape.alt = "";
  tape.className = "washi-tape";
  card.appendChild(tape);

  const videoEl = document.createElement("video");
  videoEl.src = `${getCachedVideoUrl(vid.src)}#t=0.5`;
  videoEl.controls = true;
  videoEl.playsInline = true;
  videoEl.preload = "auto";
  videoEl.muted = false; // Keep original sound ON

  // If Blob finishes downloading while she hasn't started playing, swap to instant RAM blob
  whenVideoReady(vid.src).then((blobUrl) => {
    if (blobUrl !== vid.src && videoEl.paused && videoEl.currentTime === 0 && !videoEl.src.startsWith("blob:")) {
      videoEl.src = `${blobUrl}#t=0.5`;
    }
  });

  attachVideoAudioSync(videoEl, musicAudio, isMusicManuallyMuted);
  card.appendChild(videoEl);

  const sticker = document.createElement("img");
  sticker.src = STICKERS[idx % STICKERS.length];
  sticker.alt = "";
  sticker.className = "corner-sticker";
  card.appendChild(sticker);

  return card;
};

export const initPhotosGallery = () => {
  const gallery = document.getElementById("photosGallery");
  const lightbox = document.getElementById("photoLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeLightbox = document.getElementById("closeLightbox");
  const closeLightboxOverlay = document.getElementById("closeLightboxOverlay");

  if (!gallery) return;
  gallery.innerHTML = "";

  const photos = MEMORIES.photos || [];
  if (photos.length === 0) {
    gallery.innerHTML = `<p class="memories-empty">Drop Kishu's photos in <code>local/memories/photos/</code> and rebuild!</p>`;
    return;
  }

  // Mode switcher: Shizu-ka Wall Projector vs Scrapbook Grid
  const modeBar = document.createElement("div");
  modeBar.className = "photos-mode-bar";
  modeBar.innerHTML = `
    <button class="mode-pill active" id="projModeBtn" type="button">📽️ Projector</button>
    <button class="mode-pill" id="gridModeBtn" type="button">🖼️ All Photos</button>
  `;
  gallery.appendChild(modeBar);

  // 1. Projector View (Shizu-ka inspo: STARRING slide + projector machine SVG + washi-tape Next photo)
  const projStage = document.createElement("div");
  projStage.className = "projector-stage";
  const portraitSrc = new URL("../pic.jpeg", import.meta.url).href;
  let slideIdx = 0; // 0 = STARRING, 1..N = photos

  const renderProjSlide = () => {
    const screen = projStage.querySelector("#projScreen");
    const counter = projStage.querySelector("#projCounter");
    const nextTape = projStage.querySelector("#projNext");
    if (!screen) return;

    if (slideIdx === 0) {
      screen.classList.remove("is-portrait");
      screen.innerHTML = `
        <div class="proj-starring">
          <span class="starring-label">STARRING</span>
          <img class="starring-pic" src="${portraitSrc}" alt="Kishu" />
          <span class="starring-name">KISHU</span>
        </div>
      `;
      if (counter) counter.textContent = `Intro / ${photos.length}`;
      if (nextTape) nextTape.textContent = "Next photo";
    } else {
      const p = photos[slideIdx - 1];
      screen.classList.add("is-portrait");
      screen.innerHTML = `<img src="${p.src}" alt="Projected memory" />`;
      if (counter) counter.textContent = `${slideIdx} / ${photos.length}`;
      if (nextTape) nextTape.textContent = slideIdx === photos.length ? "Back to start" : "Next photo";
    }
  };

  projStage.innerHTML = `
    <div class="proj-screen" id="projScreen" title="Tap for next photo"></div>
    <div class="proj-beam"></div>
    <svg class="proj-machine-svg" viewBox="0 0 160 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="24" y="24" width="112" height="40" rx="8" fill="#1E293B" stroke="#475569" stroke-width="2" />
      <rect x="40" y="34" width="44" height="20" rx="4" fill="#0F172A" />
      <circle cx="80" cy="18" r="10" fill="#FDE68A" opacity="0.9" />
      <circle cx="80" cy="18" r="16" fill="#F59E0B" opacity="0.25" />
      <circle cx="118" cy="44" r="6" fill="#F59E0B" />
      <rect x="34" y="64" width="14" height="6" rx="2" fill="#334155" />
      <rect x="112" y="64" width="14" height="6" rx="2" fill="#334155" />
    </svg>
    <div class="proj-controls">
      <button class="mode-pill" id="projPrev" type="button">← Prev</button>
      <button class="tape-next-btn" id="projNext" type="button">Next photo</button>
      <span class="proj-counter" id="projCounter"></span>
    </div>
  `;
  gallery.appendChild(projStage);
  renderProjSlide();

  const totalSlides = photos.length + 1;
  projStage.querySelector("#projScreen").onclick = () => {
    slideIdx = (slideIdx + 1) % totalSlides;
    renderProjSlide();
  };
  projStage.querySelector("#projPrev").onclick = () => {
    slideIdx = (slideIdx - 1 + totalSlides) % totalSlides;
    renderProjSlide();
  };
  projStage.querySelector("#projNext").onclick = () => {
    slideIdx = (slideIdx + 1) % totalSlides;
    renderProjSlide();
  };

  // Touch swipe on Wall Projector
  let projTouchX = 0;
  const projScreenEl = projStage.querySelector("#projScreen");
  projScreenEl.addEventListener("touchstart", (e) => { projTouchX = e.touches[0].clientX; }, { passive: true });
  projScreenEl.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - projTouchX;
    if (Math.abs(dx) > 40) {
      slideIdx = dx < 0 ? (slideIdx + 1) % totalSlides : (slideIdx - 1 + totalSlides) % totalSlides;
      renderProjSlide();
    }
  });

  // Keyboard arrow navigation on Wall Projector
  window.addEventListener("keydown", (e) => {
    const photosFrame = document.querySelector(".frame-photos");
    if (!photosFrame || photosFrame.style.display === "none") return;
    if (e.key === "ArrowRight") {
      slideIdx = (slideIdx + 1) % totalSlides;
      renderProjSlide();
    } else if (e.key === "ArrowLeft") {
      slideIdx = (slideIdx - 1 + totalSlides) % totalSlides;
      renderProjSlide();
    }
  });

  // 2. Scrapbook Grid View (Munna-Scriptz inspo)
  const photoGrid = document.createElement("div");
  photoGrid.className = "scrapbook-grid";
  photoGrid.style.display = "none";

  photos.forEach((photo, i) => {
    const card = document.createElement("div");
    card.className = "polaroid-card photo-card";
    card.style.setProperty("--tilt", `${ROTATIONS[i % ROTATIONS.length]}deg`);

    const tape = document.createElement("img");
    tape.src = TAPES[i % TAPES.length];
    tape.alt = "";
    tape.className = "washi-tape";
    card.appendChild(tape);

    const imgEl = document.createElement("img");
    imgEl.src = photo.src;
    imgEl.alt = "Kishu snapshot";
    imgEl.className = "polaroid-photo";
    card.appendChild(imgEl);

    const sticker = document.createElement("img");
    sticker.src = STICKERS[i % STICKERS.length];
    sticker.alt = "";
    sticker.className = "corner-sticker";
    card.appendChild(sticker);

    card.addEventListener("click", () => {
      if (lightbox && lightboxImg) {
        lightboxImg.src = photo.src;
        lightbox.classList.add("active");
      }
    });

    photoGrid.appendChild(card);
  });

  gallery.appendChild(photoGrid);

  const projBtn = modeBar.querySelector("#projModeBtn");
  const gridBtn = modeBar.querySelector("#gridModeBtn");
  projBtn.onclick = () => {
    projBtn.classList.add("active");
    gridBtn.classList.remove("active");
    projStage.style.display = "flex";
    photoGrid.style.display = "none";
  };
  gridBtn.onclick = () => {
    gridBtn.classList.add("active");
    projBtn.classList.remove("active");
    projStage.style.display = "none";
    photoGrid.style.display = "grid";
  };

  const hideLightbox = () => lightbox && lightbox.classList.remove("active");
  if (closeLightbox) closeLightbox.onclick = hideLightbox;
  if (closeLightboxOverlay) closeLightboxOverlay.onclick = hideLightbox;
};

export const initHerVideoGallery = (musicAudio, isMusicManuallyMuted) => {
  const gallery = document.getElementById("herVideoGallery");
  if (!gallery) return;
  gallery.innerHTML = "";

  const herVideos = MEMORIES.herVideos || [];
  if (herVideos.length === 0) return;

  const wrap = document.createElement("div");
  wrap.className = "spotlight-video-wrap";

  herVideos.forEach((vid, i) => {
    wrap.appendChild(createVideoCard(vid, i, musicAudio, isMusicManuallyMuted, true));
  });

  gallery.appendChild(wrap);
};

export const initMemoryVideosGallery = (musicAudio, isMusicManuallyMuted) => {
  const gallery = document.getElementById("memoryVideosGallery");
  if (!gallery) return;
  gallery.innerHTML = "";

  const memoryVideos = MEMORIES.memoryVideos || [];
  if (memoryVideos.length === 0) return;

  let current = 0;

  const wrap = document.createElement("div");
  wrap.className = "coverflow-wrap";

  const stage = document.createElement("div");
  stage.className = "coverflow-stage";

  const cards = memoryVideos.map((vid, idx) => {
    const card = document.createElement("div");
    card.className = "coverflow-card";

    const videoEl = document.createElement("video");
    videoEl.src = `${getCachedVideoUrl(vid.src)}#t=0.5`;
    videoEl.controls = true;
    videoEl.playsInline = true;
    videoEl.preload = "auto";
    videoEl.muted = false; // Original sound ON

    whenVideoReady(vid.src).then((blobUrl) => {
      if (blobUrl !== vid.src && videoEl.paused && videoEl.currentTime === 0 && !videoEl.src.startsWith("blob:")) {
        videoEl.src = `${blobUrl}#t=0.5`;
      }
    });

    attachVideoAudioSync(videoEl, musicAudio, isMusicManuallyMuted);
    card.appendChild(videoEl);

    card.addEventListener("click", () => {
      if (idx !== current) {
        current = idx;
        updatePositions();
      }
    });

    stage.appendChild(card);
    return { card, videoEl };
  });

  const controls = document.createElement("div");
  controls.className = "coverflow-controls";
  controls.innerHTML = `
    <button class="cf-btn" id="cfPrev" type="button" aria-label="Previous memory">&lt;</button>
    <span class="cf-counter" id="cfCounter">1 / ${memoryVideos.length}</span>
    <button class="cf-btn" id="cfNext" type="button" aria-label="Next memory">&gt;</button>
  `;

  wrap.appendChild(stage);
  wrap.appendChild(controls);
  gallery.appendChild(wrap);

  const updatePositions = () => {
    const n = cards.length;
    cards.forEach(({ card, videoEl }, i) => {
      card.classList.remove("is-center", "is-left", "is-right");
      if (i === current) {
        card.classList.add("is-center");
      } else {
        if (!videoEl.paused) videoEl.pause();
        if (i === (current - 1 + n) % n) {
          card.classList.add("is-left");
        } else {
          card.classList.add("is-right");
        }
      }
    });
    const counterEl = controls.querySelector("#cfCounter");
    if (counterEl) counterEl.textContent = `${current + 1} / ${n}`;
  };

  controls.querySelector("#cfPrev").onclick = () => {
    current = (current - 1 + cards.length) % cards.length;
    updatePositions();
  };

  controls.querySelector("#cfNext").onclick = () => {
    current = (current + 1) % cards.length;
    updatePositions();
  };

  // Touch swipe on 3D Coverflow
  let cfTouchX = 0;
  stage.addEventListener("touchstart", (e) => { cfTouchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - cfTouchX;
    if (Math.abs(dx) > 40) {
      current = dx < 0 ? (current + 1) % cards.length : (current - 1 + cards.length) % cards.length;
      updatePositions();
    }
  });

  // Keyboard arrow navigation on 3D Coverflow
  window.addEventListener("keydown", (e) => {
    const videosFrame = document.querySelector(".frame-videos");
    if (!videosFrame || videosFrame.style.display === "none") return;
    if (e.key === "ArrowRight") {
      current = (current + 1) % cards.length;
      updatePositions();
    } else if (e.key === "ArrowLeft") {
      current = (current - 1 + cards.length) % cards.length;
      updatePositions();
    }
  });

  updatePositions();
};
