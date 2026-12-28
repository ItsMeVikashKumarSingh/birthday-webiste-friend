//jshint esversion:8
import { initPhotosGallery, initHerVideoGallery, initMemoryVideosGallery } from "./memories.js";
import { initCakeScene } from "./cakeScene.js";
import { playSparkleChime } from "./sfx.js";
import { startBackgroundPreload } from "./preload.js";

const darkroom = document.querySelector(".darkroom"),
  blackText = document.querySelectorAll(".bb-text");

const light = document.querySelector(".switch-aud"),
  music = document.querySelector(".hbd-aud");

let manuallyMuted = false;

const readMsg = (text) => {
  for (let i = 0; i < text.length; i++) {
    setTimeout(() => {
      text[i].classList.add("read");
    }, 2400 * i);
  }
};

const celebrate = () => {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  let particles = [];
  const colors = ["#FFD700", "#FFA500", "#4ECDC4", "#60A5FA", "#F472B6", "#FFFFFF"];

  const starCanvas = document.createElement("canvas");
  starCanvas.width = 40;
  starCanvas.height = 40;
  const sCtx = starCanvas.getContext("2d");
  sCtx.font = "28px serif";
  sCtx.fillText("✨", 2, 30);

  class Particle {
    constructor() {
      this.x = canvas.width / 2;
      this.y = canvas.height / 2;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.2;
      this.vx = (Math.random() - 0.5) * 25;
      this.vy = (Math.random() - 0.5) * 25 - 10;
      this.gravity = 0.2;
      this.friction = 0.98;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.size = Math.random() * 15 + 10;
      this.life = 1;
      this.decay = Math.random() * 0.01 + 0.002;
      this.isStar = Math.random() > 0.65;
    }

    draw() {
      ctx.globalAlpha = this.life;
      if (this.isStar) {
        ctx.drawImage(starCanvas, this.x, this.y, this.size, this.size);
      } else {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size / 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    update() {
      this.vx *= this.friction;
      this.vy *= this.friction;
      this.vy += this.gravity;
      this.angle += this.spin;
      this.x += this.vx + Math.sin(this.angle) * 3;
      this.y += this.vy;
      this.life -= this.decay;
    }
  }

  for (let i = 0; i < 150; i++) {
    particles.push(new Particle());
  }

  const animateParticles = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0);
    particles.forEach((p) => {
      p.update();
      p.draw();
    });

    if (particles.length > 0) {
      requestAnimationFrame(animateParticles);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  animateParticles();
};

const setSceneMeta = (num, isGrid = false) => {
  const counter = document.getElementById("sceneCounter");
  if (counter) {
    counter.style.display = "block";
    counter.textContent = `SCENE ${num} OF 8`;
  }
  const progressFill = document.getElementById("topProgressFill");
  if (progressFill) {
    progressFill.style.width = `${Math.min(100, Math.max(0, (num / 8) * 100))}%`;
  }
  document.body.classList.remove("bg-scene-1", "bg-scene-3", "bg-scene-4", "bg-scene-5", "bg-scene-6", "bg-scene-7");
  if (!isGrid && [1, 3, 4, 5, 6, 7].includes(num)) {
    document.body.classList.add(`bg-scene-${num}`);
  }
  document.body.classList.toggle("grid-theme", isGrid);
};

const showFrame = (hideEl, showEl, sceneNum, isGrid = false, onShown = null) => {
  if (hideEl) {
    hideEl.querySelectorAll("video").forEach((v) => {
      if (!v.paused) v.pause();
    });
    hideEl.classList.remove("appear");
    hideEl.classList.add("fade-out");
    setTimeout(() => {
      hideEl.style.display = "none";
      hideEl.classList.remove("fade-out");
      setSceneMeta(sceneNum, isGrid);
      if (showEl) {
        showEl.scrollTop = 0;
        showEl.style.display = "flex";
        showEl.style.opacity = "1";
        showEl.classList.add("appear");
        if (onShown) onShown();
      }
    }, 500);
  }
};

let typedDone = false;
const startTypedMotivation = () => {
  const target = document.getElementById("typedMotivation");
  if (!target || typedDone) return;
  typedDone = true;

  const text =
    "Enjoy your life right now, Kishu. Laugh louder, take the random photos, enjoy the late-night talks, and do not rush growing uppp. You are allowed to have fun, rest when you are tired, and still chase every big dream you have. Chapter 15 is for living, not stressing.";

  target.textContent = "";
  let i = 0;
  const timer = setInterval(() => {
    target.textContent += text[i];
    i++;
    if (i >= text.length) clearInterval(timer);
  }, 25);
};

const setupAllScenes = () => {
  const cakeFrame = document.querySelector(".frame-cake");
  const cardFrame = document.querySelector(".frame-card");
  const nasaFrame = document.querySelector(".frame-nasa");
  const herVideoFrame = document.querySelector(".frame-her-video");
  const photosFrame = document.querySelector(".frame-photos");
  const videosFrame = document.querySelector(".frame-videos");
  const wishesFrame = document.querySelector(".frame-wishes");
  const musicToggle = document.getElementById("musicToggle");

  if (musicToggle) {
    musicToggle.style.display = "inline-flex";
    const label = musicToggle.querySelector(".music-label");
    music.addEventListener("play", () => musicToggle.classList.add("is-playing"));
    music.addEventListener("pause", () => musicToggle.classList.remove("is-playing"));
    musicToggle.onclick = () => {
      manuallyMuted = !manuallyMuted;
      if (manuallyMuted) {
        music.pause();
        musicToggle.classList.remove("is-playing");
        if (label) label.textContent = "Music Off";
      } else {
        music.play().catch(() => {});
        musicToggle.classList.add("is-playing");
        if (label) label.textContent = "Music On";
      }
    };
  }

  // Tappable Corner Mascot
  const mascot = document.getElementById("mascotBuddy");
  const mascotBubble = document.getElementById("mascotBubble");
  const mascotLines = [
    "happy 15thhh!! ✨",
    "main character energy 😎",
    "enjoy todayyyy!! 🎀",
    "zero stress today 🌿",
    "chapter 15 slayyyy 🦋"
  ];
  let mIdx = 0;
  if (mascot && mascotBubble) {
    mascot.onclick = () => {
      mIdx = (mIdx + 1) % mascotLines.length;
      mascotBubble.textContent = mascotLines[mIdx];
      mascot.classList.remove("bounce");
      void mascot.offsetWidth;
      mascot.classList.add("bounce");
    };
  }

  initCakeScene(celebrate);

  initHerVideoGallery(music, () => manuallyMuted);
  initPhotosGallery();
  initMemoryVideosGallery(music, () => manuallyMuted);

  // Navigation: Cake(1) <-> Card(2, grid) <-> NASA(3) <-> Her Video(4) <-> Projector/Photos(5) <-> Core Memories(6) <-> Motivation(7) <-> Puzzle(8)
  document.getElementById("nextFromCakeBtn").onclick = () => showFrame(cakeFrame, cardFrame, 2, true);
  document.getElementById("backToCake").onclick = () => showFrame(cardFrame, cakeFrame, 1, false);

  document.getElementById("nextToNasa").onclick = () => showFrame(cardFrame, nasaFrame, 3, false);
  document.getElementById("backToCard").onclick = () => showFrame(nasaFrame, cardFrame, 2, true);

  document.getElementById("nextToHerVideo").onclick = () => showFrame(nasaFrame, herVideoFrame, 4, false);
  document.getElementById("backToNasa").onclick = () => showFrame(herVideoFrame, nasaFrame, 3, false);

  document.getElementById("nextToPhotos").onclick = () => showFrame(herVideoFrame, photosFrame, 5, false);
  document.getElementById("backToHerVideo").onclick = () => showFrame(photosFrame, herVideoFrame, 4, false);

  document.getElementById("nextToMemories").onclick = () => showFrame(photosFrame, videosFrame, 6, false);
  document.getElementById("backToPhotos").onclick = () => showFrame(videosFrame, photosFrame, 5, false);

  document.getElementById("nextToWishes").onclick = () => showFrame(videosFrame, wishesFrame, 7, false, startTypedMotivation);
  document.getElementById("backToMemories").onclick = () => showFrame(wishesFrame, videosFrame, 6, false);

  document.getElementById("nextToPuzzle").onclick = () => {
    setSceneMeta(8, false);
    wishesFrame.classList.add("fade-out");
    setTimeout(() => {
      wishesFrame.style.display = "none";
      import("./puzzle.js").then((m) => m.startPuzzle());
    }, 500);
  };

  // Modals
  const setupModal = (openId, modalId, closeIds) => {
    const openBtn = document.getElementById(openId);
    const modal = document.getElementById(modalId);
    if (openBtn && modal) {
      openBtn.onclick = () => modal.classList.add("active");
      closeIds.forEach((id) => {
        const closeBtn = document.getElementById(id);
        if (closeBtn) {
          closeBtn.onclick = () => modal.classList.remove("active");
        }
      });
    }
  };

  setupModal("openMsgModal", "msgModal", ["closeMsgModal", "closeMsgModalOverlay"]);
  setupModal("openNasaModal", "nasaModal", ["closeNasaModal", "closeNasaModalOverlay"]);

  // Chapter 15 Fortune Mini-Deck
  const fortuneBtn = document.getElementById("fortuneBtn");
  const fortuneText = document.getElementById("fortuneText");
  const predictions = [
    "Plot twist: everything you worried about this year works out.",
    "You are about to outgrow every doubt you ever had.",
    "A random Tuesday in Chapter 15 will become your favorite memory.",
    "Your quiet consistency is about to pay off big time.",
    "15 is the year you realize how unstoppable you actually are."
  ];
  let fIdx = 0;
  if (fortuneBtn && fortuneText) {
    fortuneBtn.onclick = () => {
      fortuneText.textContent = predictions[fIdx % predictions.length];
      fortuneText.classList.remove("pop");
      void fortuneText.offsetWidth;
      fortuneText.classList.add("pop");
      fIdx++;
    };
  }

  // Touch-Sparkle Burst Anywhere
  document.addEventListener("pointerdown", (e) => {
    if (!document.body.classList.contains("lights-on")) return;
    if (e.target.closest("button, video, input, a")) return;
    const emojis = ["✨", "⭐", "🌟"];
    for (let i = 0; i < 3; i++) {
      const sp = document.createElement("span");
      sp.className = "tap-sparkle";
      sp.textContent = emojis[i % emojis.length];
      sp.style.left = `${e.clientX + (Math.random() - 0.5) * 26}px`;
      sp.style.top = `${e.clientY + (Math.random() - 0.5) * 20}px`;
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 650);
    }
  });
};

export const animate = function () {
  // Start preloading Earth image, matchbox, photos, and videos in background immediately
  startBackgroundPreload();

  const timeEl = document.getElementById("darkRoomTime");
  if (timeEl) {
    timeEl.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  const counter = document.getElementById("sceneCounter");
  if (counter) {
    counter.style.display = "block";
    counter.textContent = "SCENE 0 OF 8";
  }

  // Animate opening story beats one by one
  const beats = document.querySelectorAll(".darkroom-script .script-beat");
  beats.forEach((beat, idx) => {
    setTimeout(() => {
      beat.classList.add("is-visible");
    }, 350 + idx * 1250);
  });

  const pullCord = document.getElementById("pullCordBtn");
  if (!pullCord) return;

  const turnOnLights = () => {
    light.play().catch(() => {});
    playSparkleChime();
    const soundHint = document.getElementById("soundHint");
    if (soundHint) soundHint.style.display = "none";
    document.body.classList.add("lights-on");
    darkroom.classList.add("fade-in");
    darkroom.style.opacity = "0";

    setTimeout(() => {
      darkroom.style.display = "none";
      music.loop = true;
      music.play().catch(() => {});
      celebrate();

      const cakeFrame = document.querySelector(".frame-cake");
      setSceneMeta(1, false);
      cakeFrame.style.display = "flex";
      cakeFrame.style.opacity = "1";
      cakeFrame.classList.add("appear");
      setupAllScenes();
    }, 1000);
  };

  pullCord.addEventListener("click", turnOnLights);
  pullCord.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") turnOnLights();
  });
};
