import { playSparkleChime, playSoftPop } from "./sfx.js";

export const initCakeScene = (celebrateFn) => {
  const matchboxBtn = document.getElementById("strikeMatchBtn");
  const floatingMatch = document.getElementById("floatingMatch");
  const floatingKnife = document.getElementById("floatingKnife");
  const lightAllBtn = document.getElementById("lightAllCandlesBtn");
  const blowBtn = document.getElementById("blowOutCandlesBtn");
  const cutBtn = document.getElementById("cutCakeBtn");
  const nextBtn = document.getElementById("nextFromCakeBtn");
  const subtitle = document.getElementById("cakeSubtitle");
  const cakeEl = document.getElementById("cssCake");
  const candles = Array.from(document.querySelectorAll(".candle-unit"));

  if (!matchboxBtn || candles.length === 0) return;

  let matchLit = false;
  let allBlown = false;
  let knifeActive = false;
  let cakeCut = false;

  const lightCandle = (candle) => {
    if (allBlown || candle.classList.contains("lit")) return;
    candle.classList.add("lit");
    candle.classList.remove("unlit-hint");
    playSoftPop();

    const litCount = candles.filter((c) => c.classList.contains("lit")).length;
    if (litCount === candles.length) {
      matchLit = false;
      floatingMatch.classList.remove("active");
      matchboxBtn.classList.remove("lit");
      const matchboxWrap = document.querySelector(".matchbox-wrap");
      if (matchboxWrap) matchboxWrap.style.display = "none";
      if (lightAllBtn) lightAllBtn.style.display = "none";
      const wishWrap = document.getElementById("wishInputWrap");
      if (wishWrap) wishWrap.style.display = "block";
      if (blowBtn) blowBtn.style.display = "inline-block";
      if (subtitle) {
        subtitle.textContent = "All 6 candles are lit! Make a wish & blow them out 💨";
      }
      candles.forEach((c) => c.classList.remove("unlit-hint"));
    }
  };

  const checkMatchHoverOnCandles = (x, y) => {
    if (!matchLit || allBlown) return;
    // Tip of the match flame is slightly above cursor
    const tipX = x;
    const tipY = y - 16;

    candles.forEach((candle) => {
      if (candle.classList.contains("lit")) return;
      const rect = candle.getBoundingClientRect();
      // Generous hit area around the wick/top of the candle
      const inX = tipX >= rect.left - 16 && tipX <= rect.right + 16;
      const inY = tipY >= rect.top - 28 && tipY <= rect.bottom;
      if (inX && inY) {
        lightCandle(candle);
      }
    });
  };

  const moveTool = (e) => {
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;

    if (matchLit && floatingMatch) {
      floatingMatch.style.left = `${x}px`;
      floatingMatch.style.top = `${y}px`;
      checkMatchHoverOnCandles(x, y);
    }

    if (knifeActive && floatingKnife) {
      floatingKnife.style.left = `${x}px`;
      floatingKnife.style.top = `${y}px`;
    }
  };

  window.addEventListener("mousemove", moveTool);
  window.addEventListener("touchmove", moveTool, { passive: true });

  matchboxBtn.onclick = (e) => {
    if (allBlown) return;
    matchLit = true;
    matchboxBtn.classList.add("lit");
    floatingMatch.classList.add("active");
    moveTool(e);
    candles.forEach((c) => {
      if (!c.classList.contains("lit")) c.classList.add("unlit-hint");
    });
    if (subtitle) {
      subtitle.textContent = "Hold the lit match over each candle to light it!";
    }
  };

  candles.forEach((candle) => {
    candle.addEventListener("mouseenter", () => {
      if (matchLit) lightCandle(candle);
    });
    candle.onclick = () => {
      if (!matchLit && !allBlown) {
        matchLit = true;
        matchboxBtn.classList.add("lit");
      }
      lightCandle(candle);
    };
  });

  if (lightAllBtn) {
    lightAllBtn.onclick = () => {
      if (allBlown) return;
      candles.forEach((c, idx) => {
        setTimeout(() => lightCandle(c), idx * 140);
      });
    };
  }

  if (blowBtn) {
    let micStream = null;
    let micRaf = null;

    const triggerBlowOut = () => {
      if (allBlown) return;
      allBlown = true;
      if (micRaf) cancelAnimationFrame(micRaf);
      if (micStream) micStream.getTracks().forEach((t) => t.stop());

      candles.forEach((c) => c.classList.add("blowing"));
      const wishWrap = document.getElementById("wishInputWrap");
      const wishInput = document.getElementById("secretWishInput");
      if (wishWrap && wishInput && wishInput.value.trim()) {
        wishWrap.classList.add("wish-dissolve");
      } else if (wishWrap) {
        wishWrap.style.display = "none";
      }
      setTimeout(() => {
        if (wishWrap) {
          wishWrap.style.display = "none";
          wishWrap.classList.remove("wish-dissolve");
        }
        if (wishInput) wishInput.value = "";
        candles.forEach((c) => c.classList.remove("lit", "blowing"));
        blowBtn.style.display = "none";
        playSparkleChime();
        if (celebrateFn) celebrateFn();

        // Activate Knife to Cut the Cake!
        knifeActive = true;
        if (floatingKnife) floatingKnife.classList.add("active");
        if (cakeEl) cakeEl.classList.add("cut-ready");
        if (cutBtn) cutBtn.style.display = "inline-block";
        if (subtitle) {
          subtitle.textContent = "Wish made! Now tap the cake (or button) to cut a slice 🔪🎂";
        }
      }, 450);
    };

    // Start mic listener when all candles are lit (optional real blow-out!)
    const startMicBlowDetector = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const Ctx = window.AudioContext || window.webkitAudioContext;
        const ctx = new Ctx();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        const src = ctx.createMediaStreamSource(micStream);
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        let blowFrames = 0;

        const check = () => {
          if (allBlown) return;
          analyser.getByteFrequencyData(data);
          // Low-mid wind/breath energy
          let sum = 0;
          for (let i = 0; i < 24; i++) sum += data[i];
          const avg = sum / 24;

          if (avg > 65) {
            candles.forEach((c) => c.classList.add("blowing"));
            blowFrames++;
            if (blowFrames > 10) {
              triggerBlowOut();
              return;
            }
          } else {
            candles.forEach((c) => c.classList.remove("blowing"));
            blowFrames = Math.max(0, blowFrames - 1);
          }
          micRaf = requestAnimationFrame(check);
        };
        check();
      } catch {
        // Mic permission declined — button click works seamlessly
      }
    };

    const observer = new MutationObserver(() => {
      if (blowBtn.style.display === "inline-block" && !allBlown && !micStream) {
        startMicBlowDetector();
      }
    });
    observer.observe(blowBtn, { attributes: true, attributeFilter: ["style"] });

    blowBtn.onclick = triggerBlowOut;
  }

  const sliceTheCake = () => {
    if (!allBlown || cakeCut) return;
    cakeCut = true;
    knifeActive = false;
    if (floatingKnife) {
      floatingKnife.classList.add("cutting");
      setTimeout(() => floatingKnife.classList.remove("active", "cutting"), 450);
    }
    if (cakeEl) cakeEl.classList.add("sliced");
    if (cutBtn) cutBtn.style.display = "none";
    playSparkleChime();
    if (celebrateFn) celebrateFn();
    if (subtitle) {
      subtitle.textContent = "Cake cut! Happy 15th Birthdayyyy, Kishu ✨🎉";
    }
    if (nextBtn) nextBtn.style.display = "inline-block";
  };

  if (cakeEl) cakeEl.addEventListener("click", sliceTheCake);
  if (cutBtn) cutBtn.addEventListener("click", sliceTheCake);
};
