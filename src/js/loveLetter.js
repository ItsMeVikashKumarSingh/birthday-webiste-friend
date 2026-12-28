export const startLoveLetter = () => {
  const loveLetterSection = document.querySelector(".love-letter-section");
  const envelope = document.getElementById("envelope");
  const openBtn = document.getElementById("openEnvelope");
  const lettersContainer = document.getElementById("lettersContainer");

  const messages = [
    "Happy 15th Birthday, Kishu! Here is to a year that surprises you in the best ways.",
    "You have a quiet strength that handles more than most people ever notice.",
    "Whatever life you have imagined for yourself, you imagined it because you are capable of building it.",
    "Never shrink your dreams to fit anyone else's comfort. Keep aiming high, Kishu.",
    "Thank you for all the memories, laughs, and moments we have shared along the way.",
    "May Chapter 15 bring you peace of mind, real growth, and reasons to smile every day."
  ];

  const jarWishes = [
    "A year of fearless decisions ✨",
    "Zero stress, maximum peace 🌿",
    "Every goal on your list checked off ✅",
    "Main-character energy all year 😎",
    "Moments worth remembering forever 📸",
    "Unshakeable confidence in yourself 💪",
    "Laughs that make your cheeks hurt 😂"
  ];

  let currentMsgIndex = 0;

  loveLetterSection.style.display = "flex";
  loveLetterSection.classList.add("fade-in");

  openBtn.onclick = () => {
    envelope.classList.add("active");

    setTimeout(() => {
      envelope.style.opacity = "0";
      setTimeout(() => {
        envelope.style.display = "none";
        showNextLetter();
      }, 600);
    }, 800);
  };

  const showNextLetter = () => {
    if (currentMsgIndex >= messages.length) {
      const endMsg = document.createElement("div");
      endMsg.className = "letter show finale-end-card";
      endMsg.innerHTML = `
        <p>Go make Chapter 15 yours, Kishu! 🌟</p>
        <cite>With love, ${window.SENDER_NAME || "Khushi"}</cite>

        <div class="wish-jar-box" id="wishJarBox">
          <div class="jar-lid"></div>
          <div class="jar-body" id="jarBody" title="Tap to mix & pull a wish">
            <span class="jar-slip slip-1"></span>
            <span class="jar-slip slip-2"></span>
            <span class="jar-slip slip-3"></span>
            <span class="jar-slip slip-4"></span>
            <span class="jar-slip slip-5"></span>
            <span class="jar-slip slip-6"></span>
            <span class="jar-slip slip-7"></span>
            <span class="jar-label">Wish Jar</span>
          </div>
          <div class="pulled-wish-card" id="pulledWishCard"></div>
        </div>

        <div class="finale-actions">
          <button class="wish-jar-btn" id="wishJarBtn" type="button">Mix &amp; Pull a Wish ✨</button>
          <button class="replay-btn" id="replayMemoriesBtn" type="button">↺ Revisit Memories</button>
        </div>
      `;
      lettersContainer.appendChild(endMsg);

      const jarBody = document.getElementById("jarBody");
      const pulledCard = document.getElementById("pulledWishCard");
      const pullBtn = document.getElementById("wishJarBtn");
      let isMixing = false;
      let lastIdx = -1;

      const mixAndPull = () => {
        if (isMixing) return;
        isMixing = true;
        pulledCard.classList.remove("pop-out");
        jarBody.classList.add("mixing");

        setTimeout(() => {
          jarBody.classList.remove("mixing");
          let idx;
          do {
            idx = Math.floor(Math.random() * jarWishes.length);
          } while (idx === lastIdx && jarWishes.length > 1);
          lastIdx = idx;

          pulledCard.textContent = jarWishes[idx];
          pulledCard.classList.add("pop-out");
          isMixing = false;
        }, 650);
      };

      pullBtn.onclick = mixAndPull;
      jarBody.onclick = mixAndPull;

      document.getElementById("replayMemoriesBtn").onclick = () => {
        loveLetterSection.style.display = "none";
        lettersContainer.innerHTML = "";
        envelope.style.display = "";
        envelope.style.opacity = "1";
        envelope.classList.remove("active");
        const memFrame = document.querySelector(".frame-photos");
        if (memFrame) {
          memFrame.style.display = "flex";
          memFrame.classList.remove("fade-out");
          memFrame.classList.add("appear");
        }
      };
      return;
    }

    const msg = messages[currentMsgIndex];
    const letter = document.createElement("blockquote");
    letter.className = "letter";
    letter.innerHTML = `
      <p>${msg}</p>
      <cite>${window.SENDER_NAME || "Khushi"}</cite>
      <span style="font-size: 0.8rem; color: #888; margin-top: 20px; font-style: italic;">(Swipe or click to continue)</span>
    `;

    const rot = (Math.random() - 0.5) * 5;
    letter.style.setProperty("--rot", `${rot}deg`);
    lettersContainer.appendChild(letter);

    setTimeout(() => {
      letter.classList.add("show");
    }, 100);

    let startY = 0;
    let startX = 0;

    const triggerNext = () => {
      if (!letter.classList.contains("show")) return;
      letter.classList.remove("show");
      letter.classList.add("swipe-out");

      setTimeout(() => {
        letter.remove();
      }, 800);

      currentMsgIndex++;
      showNextLetter();
    };

    const handleSwipe = (e) => {
      const endY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
      const endX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;

      if (Math.abs(endY - startY) > 25 || Math.abs(endX - startX) > 25 || e.type === "click") {
        triggerNext();
      }
    };

    letter.addEventListener("touchstart", (e) => {
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
    });
    letter.addEventListener("touchend", handleSwipe);

    letter.addEventListener("mousedown", (e) => {
      startY = e.clientY;
      startX = e.clientX;
    });
    letter.addEventListener("mouseup", handleSwipe);
  };
};
