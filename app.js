/* ==========================================================================
   HAPPY BIRTHDAY BEGUM G! — INTERACTIVE ENGINE
   Handles: 3D Envelope Opening, Ishqa Music Player (Local MP3 + Official YT),
   Cake Cutting Ceremony, Fireworks/Confetti/Hearts, Swipe + Arrow Navigation,
   Photo Gallery & Lightbox, and Romantic Letter Reveal.
   ========================================================================== */

(() => {
  "use strict";

  // Official TuneCore / ARY Digital YouTube Upload:
  // "Tum Ho Toh (From Saiyaara)" — Vishal Mishra & Hansika Pareek (Official YRF)
  const ISHQA_YT_VIDEO_ID = "rOUuGvJkBrQ";
  // Exact lead-in (1:30) right before "Tujhe jo dekhoon toh dekhoon na kisi ko" (1:31)
  const ISHQA_START_SECONDS = 49;
  const LOCAL_MP3_PATH = "tum-ho-toh.mp3";

  const sections = Array.from(document.querySelectorAll(".story-section"));
  let currentSectionIndex = 0;
  let isOpened = false;
  let cakeHasBeenCut = false;
  let wishAnimated = false;
  let finaleInterval = null;

  // DOM Elements
  const openingOverlay = document.getElementById("openingOverlay");
  const envelope = document.getElementById("envelope");
  const openSurpriseBtn = document.getElementById("openSurpriseBtn");

  const darkRoomOverlay = document.getElementById("darkRoomOverlay");
  const turnOnLightsBtn = document.getElementById("turnOnLightsBtn");
  const enterCakeBtn = document.getElementById("enterCakeBtn");
  const darkRoomTitle = document.getElementById("darkRoomTitle");
  const darkRoomSub = document.getElementById("darkRoomSub");
  const roomCandleIcon = document.getElementById("roomCandleIcon");
  const bouquetStage = document.getElementById("bouquetStage");
  const bouquetNextStepBtn = document.getElementById("bouquetNextStepBtn");

  const cakeSection = document.getElementById("cake");
  const restOfSurprises = document.getElementById("restOfSurprises");

  const musicPlayerEl = document.getElementById("musicPlayer");
  const musicPlayBtn = document.getElementById("musicPlayBtn");
  const musicMuteBtn = document.getElementById("musicMuteBtn");
  const musicStatusEl = document.getElementById("musicStatus");
  const localAudio = document.getElementById("localAudio");

  const cakeStage = document.getElementById("cakeStage");
  const candlesRow = document.getElementById("candlesRow");
  const cutGuidePill = document.getElementById("cutGuidePill");
  const cakeInstruction = document.getElementById("cakeInstruction");
  const sliceTrail = document.getElementById("sliceTrail");
  const relightCakeBtn = document.getElementById("relightCakeBtn");
  const continueAfterCakeBtn = document.getElementById("continueAfterCakeBtn");
  const cakeCelebrationMsg = document.getElementById("cakeCelebrationMsg");

  const featuredPhoto = document.getElementById("featuredPhoto");
  const photoCaptionMain = document.getElementById("photoCaptionMain");
  const photoThumbs = Array.from(document.querySelectorAll(".photo-thumb"));
  const portraitFrame = document.getElementById("portraitFrame");
  const zoomPhotoBtn = document.getElementById("zoomPhotoBtn");

  const photoLightbox = document.getElementById("photoLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  const moreFireworksBtn = document.getElementById("moreFireworksBtn");

  // ========================================================================
  // 1. FAIRY LIGHTS & FLOATING BALLOONS
  // ========================================================================
  function initFairyLights() {
    const container = document.getElementById("fairyBulbs");
    if (!container) return;
    const count = window.innerWidth < 600 ? 12 : 20;
    for (let i = 0; i < count; i++) {
      const bulb = document.createElement("span");
      bulb.className = "fairy-bulb";
      const pct = ((i + 0.5) / count) * 100;
      const waveY = 14 + Math.abs(Math.sin((i / count) * Math.PI * 3)) * 22;
      bulb.style.left = `${pct}%`;
      bulb.style.top = `${waveY}px`;
      bulb.style.setProperty("--twinkle-dur", `${2.2 + Math.random() * 2.4}s`);
      bulb.style.setProperty("--twinkle-delay", `${Math.random() * 2}s`);
      container.appendChild(bulb);
    }
  }

  const balloonLayer = document.getElementById("balloonLayer");
  const balloonColors = [
    "radial-gradient(circle at 35% 30%, #ffffff 0%, #fadadd 65%, #ea9ab2 100%)",
    "radial-gradient(circle at 35% 30%, #ffffff 0%, #fff4f7 70%, #f1cad5 100%)",
    "radial-gradient(circle at 35% 30%, #fffdf8 0%, #f7e6c4 65%, #d9b474 100%)",
    "radial-gradient(circle at 35% 30%, #ffeef2 0%, #f3b5c7 65%, #d37995 100%)"
  ];

  function spawnBalloon(fast = false) {
    if (!balloonLayer) return;
    const b = document.createElement("div");
    b.className = "balloon";
    const size = 38 + Math.random() * 28;
    b.style.width = `${size}px`;
    b.style.height = `${size * 1.22}px`;
    b.style.left = `${4 + Math.random() * 90}%`;
    b.style.background = balloonColors[Math.floor(Math.random() * balloonColors.length)];
    b.style.setProperty("--dur", `${fast ? 6 + Math.random() * 4 : 14 + Math.random() * 9}s`);
    b.style.setProperty("--sway", `${(Math.random() - 0.5) * 70}px`);
    balloonLayer.appendChild(b);
    setTimeout(() => b.remove(), fast ? 10500 : 23500);
  }

  function burstBalloons(count = 10) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => spawnBalloon(true), i * 160);
    }
  }

  // Gentle ambient balloons
  setInterval(() => {
    if (document.visibilityState === "visible") {
      spawnBalloon(false);
    }
  }, 3400);

  // ========================================================================
  // 2. AMBIENT SPARKLES + ROMANTIC HEARTS CANVAS & CELEBRATION FX CANVAS
  // ========================================================================
  const ambientCanvas = document.getElementById("ambientCanvas");
  const aCtx = ambientCanvas.getContext("2d");
  const fxCanvas = document.getElementById("fxCanvas");
  const fCtx = fxCanvas.getContext("2d");

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvases() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    [ambientCanvas, fxCanvas].forEach((c) => {
      c.width = Math.floor(vw * dpr);
      c.height = Math.floor(vh * dpr);
    });
    aCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvases();
  window.addEventListener("resize", resizeCanvases, { passive: true });

  // Ambient sparkles & tiny floating hearts
  const ambientParticles = Array.from({ length: 42 }, () => ({
    x: Math.random() * vw,
    y: Math.random() * vh,
    r: 1.2 + Math.random() * 2.6,
    vy: -0.18 - Math.random() * 0.35,
    vx: (Math.random() - 0.5) * 0.25,
    alpha: 0.25 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    isHeart: Math.random() < 0.28,
    color: Math.random() < 0.5 ? "#e2c693" : "#ea9ab2"
  }));

  function drawHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size, -size * 0.35, -size * 0.55, -size * 1.1, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.55, -size * 1.1, size, -size * 0.35, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function renderAmbient() {
    aCtx.clearRect(0, 0, vw, vh);
    for (const p of ambientParticles) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase) * 0.14;
      p.phase += 0.02;
      if (p.y < -16) {
        p.y = vh + 16;
        p.x = Math.random() * vw;
      }
      if (p.x < -16) p.x = vw + 16;
      if (p.x > vw + 16) p.x = -16;

      const pulse = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.4));
      if (p.isHeart) {
        drawHeart(aCtx, p.x, p.y, p.r * 2.6, p.color, pulse * 0.72);
      } else {
        aCtx.save();
        aCtx.globalAlpha = pulse;
        aCtx.fillStyle = p.color;
        aCtx.shadowColor = p.color;
        aCtx.shadowBlur = 8;
        aCtx.beginPath();
        aCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        aCtx.fill();
        aCtx.restore();
      }
    }
    requestAnimationFrame(renderAmbient);
  }
  renderAmbient();

  // Celebration FX (Confetti, Fireworks, Glowing Hearts)
  const fxParticles = [];
  const fxPalette = ["#f5bcc9", "#ea9ab2", "#ffffff", "#e2c693", "#ffd9e4", "#d4a66a", "#ff8eb3"];

  function launchConfetti(originX = vw / 2, originY = vh * 0.45, count = 90) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 8.5;
      fxParticles.push({
        type: Math.random() < 0.22 ? "heart" : "confetti",
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        gravity: 0.14,
        drag: 0.985,
        size: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        color: fxPalette[Math.floor(Math.random() * fxPalette.length)],
        life: 1,
        decay: 0.008 + Math.random() * 0.009
      });
    }
  }

  function launchFirework(x = vw * (0.2 + Math.random() * 0.6), y = vh * (0.18 + Math.random() * 0.36)) {
    const count = 48;
    const baseColor = fxPalette[Math.floor(Math.random() * fxPalette.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const speed = 1.8 + Math.random() * 5.2;
      fxParticles.push({
        type: i % 7 === 0 ? "heart" : "spark",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.055,
        drag: 0.965,
        size: 2.4 + Math.random() * 2.8,
        color: Math.random() < 0.6 ? baseColor : "#fff5db",
        life: 1,
        decay: 0.013 + Math.random() * 0.012
      });
    }
  }

  function renderFx() {
    fCtx.clearRect(0, 0, vw, vh);
    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const p = fxParticles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        fxParticles.splice(i, 1);
        continue;
      }

      if (p.type === "heart") {
        drawHeart(fCtx, p.x, p.y, p.size * 1.35, p.color, p.life);
      } else if (p.type === "confetti") {
        p.rot += p.vRot;
        fCtx.save();
        fCtx.globalAlpha = p.life;
        fCtx.translate(p.x, p.y);
        fCtx.rotate(p.rot);
        fCtx.fillStyle = p.color;
        fCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.65);
        fCtx.restore();
      } else {
        fCtx.save();
        fCtx.globalAlpha = p.life;
        fCtx.fillStyle = p.color;
        fCtx.shadowColor = p.color;
        fCtx.shadowBlur = 10;
        fCtx.beginPath();
        fCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fCtx.fill();
        fCtx.restore();
      }
    }
    requestAnimationFrame(renderFx);
  }
  renderFx();

  // ========================================================================
  // 3. BACKGROUND MUSIC ENGINE — "TUM HO TOH (FROM SAIYAARA)"
  //    Starts smoothly at 1:30 (right before "Tujhe jo dekhoon toh dekhoon na kisi ko")
  // ========================================================================
  let musicMode = "youtube"; // "local" | "youtube"
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlay = false;
  let isPlaying = false;
  let isMuted = false;
  let hasStartedOnce = false;
  let fadeTimer = null;

  function fadeInAudio(applyVol, targetVol = 85) {
    if (fadeTimer) clearInterval(fadeTimer);
    let step = 0;
    const totalSteps = 18;
    applyVol(0);
    fadeTimer = setInterval(() => {
      step += 1;
      const v = Math.min(targetVol, Math.round((step / totalSteps) * targetVol));
      applyVol(v);
      if (step >= totalSteps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, 55);
  }

  // Check if local MP3 exists (silently falls back to official YouTube embed)
  fetch(LOCAL_MP3_PATH, { method: "HEAD" })
    .then((res) => {
      if (res.ok) {
        musicMode = "local";
        localAudio.src = LOCAL_MP3_PATH;
        localAudio.loop = false;
        localAudio.addEventListener("loadedmetadata", () => {
          if (localAudio.duration > ISHQA_START_SECONDS) {
            localAudio.currentTime = ISHQA_START_SECONDS;
          }
        });
        localAudio.addEventListener("ended", () => {
          localAudio.currentTime = localAudio.duration > ISHQA_START_SECONDS ? ISHQA_START_SECONDS : 0;
          localAudio.play().catch(() => {});
        });
        localAudio.load();
      }
    })
    .catch(() => {
      musicMode = "youtube";
    });

  // Official YouTube IFrame API callback
  window.onYouTubeIframeAPIReady = function () {
    if (typeof YT === "undefined" || !YT.Player) return;
    ytPlayer = new YT.Player("ytPlayer", {
      height: "2",
      width: "2",
      videoId: ISHQA_YT_VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 0,
        start: ISHQA_START_SECONDS,
        loop: 1,
        playlist: ISHQA_YT_VIDEO_ID,
        playsinline: 1,
        modestbranding: 1,
        rel: 0
      },
      events: {
        onReady: () => {
          ytReady = true;
          if (pendingPlay && musicMode === "youtube") {
            startMusic();
          }
        },
        onStateChange: (e) => {
          if (musicMode !== "youtube") return;
          if (e.data === YT.PlayerState.PLAYING) {
            setMusicUI(true, "Playing • Saiyaara");
          } else if (e.data === YT.PlayerState.PAUSED) {
            setMusicUI(false, "Paused • Tap Play");
          } else if (e.data === YT.PlayerState.ENDED) {
            ytPlayer.seekTo(ISHQA_START_SECONDS, true);
            ytPlayer.playVideo();
          }
        },
        onError: () => {
          if (musicMode === "youtube") {
            setMusicUI(false, "Tap Play for Tum Ho Toh 🎶");
          }
        }
      }
    });
  };

  function setMusicUI(playing, statusText) {
    isPlaying = playing;
    musicPlayerEl.classList.toggle("playing", playing);
    if (statusText) musicStatusEl.textContent = statusText;
  }

  function startMusic() {
    if (musicMode === "local") {
      localAudio.muted = isMuted;
      if (!hasStartedOnce && (!localAudio.duration || localAudio.duration > ISHQA_START_SECONDS)) {
        try { localAudio.currentTime = ISHQA_START_SECONDS; } catch (_) {}
      }
      hasStartedOnce = true;
      localAudio
        .play()
        .then(() => {
          setMusicUI(true, "Playing • Saiyaara");
          if (!isMuted) {
            fadeInAudio((v) => { localAudio.volume = v / 100; }, 90);
          }
        })
        .catch(() => setMusicUI(false, "Tap Play for Tum Ho Toh 🎶"));
      return;
    }

    if (ytPlayer && ytReady) {
      try {
        if (isMuted) ytPlayer.mute();
        else ytPlayer.unMute();
        if (!hasStartedOnce) {
          ytPlayer.seekTo(ISHQA_START_SECONDS, true);
          hasStartedOnce = true;
        }
        ytPlayer.playVideo();
        if (!isMuted) {
          fadeInAudio((v) => {
            try { ytPlayer.setVolume(v); } catch (_) {}
          }, 85);
        }
        setMusicUI(true, "Playing • Saiyaara");
        pendingPlay = false;
      } catch (_) {
        setMusicUI(false, "Tap Play for Tum Ho Toh 🎶");
      }
    } else {
      pendingPlay = true;
      musicStatusEl.textContent = "Loading Tum Ho Toh…";
    }
  }

  function pauseMusic() {
    pendingPlay = false;
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    if (musicMode === "local") {
      localAudio.pause();
      setMusicUI(false, "Paused • Tap Play");
      return;
    }
    if (ytPlayer && ytReady) {
      try {
        ytPlayer.pauseVideo();
      } catch (_) {}
    }
    setMusicUI(false, "Paused • Tap Play");
  }

  function toggleMute() {
    isMuted = !isMuted;
    musicPlayerEl.classList.toggle("muted", isMuted);
    if (musicMode === "local") {
      localAudio.muted = isMuted;
    } else if (ytPlayer && ytReady) {
      try {
        if (isMuted) ytPlayer.mute();
        else ytPlayer.unMute();
      } catch (_) {}
    }
  }

  musicPlayBtn.addEventListener("click", () => {
    if (isPlaying) pauseMusic();
    else startMusic();
  });

  musicMuteBtn.addEventListener("click", toggleMute);

  // Gently pause Ishqa background music when a Memory Book video plays with original audio
  let musicPausedForMemoryVideo = false;
  window.addEventListener("amina:memoryVideoPlay", () => {
    if (isPlaying) {
      musicPausedForMemoryVideo = true;
      pauseMusic();
    }
  });
  window.addEventListener("amina:memoryVideoStop", () => {
    if (musicPausedForMemoryVideo) {
      musicPausedForMemoryVideo = false;
      startMusic();
    }
  });

  // ========================================================================
  // 4. ORIGINAL ENVELOPE -> DARK ROOM -> TURN ON LIGHTS -> CAKE
  //    (NO EXTRA GREETING CARD — ZERO AUTO-SKIPPING!)
  // ========================================================================
  // Single New Luxury 3D Envelope Entrance -> Starts Ishqa Music & Enters Dark Romantic Room Directly
  window.addEventListener("amina:envelopeOpeningStarted", () => {
    if (isOpened) return;
    isOpened = true;
    // Start Ishqa at 1:30 inside the user click gesture (100% iPhone Safari compatible)
    startMusic();
  }, { once: true });

  window.addEventListener("amina:envelopeOpeningComplete", () => {
    if (musicPlayerEl) musicPlayerEl.classList.add("visible");
    if (darkRoomOverlay) {
      darkRoomOverlay.classList.add("active");
      window.dispatchEvent(new CustomEvent("amina:roomEntered"));
    }
  }, { once: true });

  // Dark Room "Turn On The Lights" -> Golden hanging lights from top + teddy bears + Next button
  if (turnOnLightsBtn && darkRoomOverlay) {
    turnOnLightsBtn.addEventListener("click", () => {
      turnOnLightsBtn.classList.add("hidden");
      darkRoomOverlay.classList.add("lights-on");
      window.dispatchEvent(new CustomEvent("amina:roomLightsOn"));

      setTimeout(() => {
        const roomLitMessage = document.getElementById("roomLitMessage");
        if (roomLitMessage) roomLitMessage.hidden = false;
      }, 1300);

      setTimeout(() => {
        if (enterCakeBtn) enterCakeBtn.classList.remove("hidden");
      }, 1750);
    });
  }

  // Interactive Tap on Lit-Room Greeting -> Lovely Heart & Confetti Burst + Glow Pulse
  const darkRoomCard = document.getElementById("darkRoomCard");
  const greetingTapArea = document.getElementById("greetingTapArea");
  const greetingTapHint = document.getElementById("greetingTapHint");

  function celebrateGreetingTap(clientX, clientY) {
    if (!darkRoomOverlay || !darkRoomOverlay.classList.contains("lights-on")) return;
    const rect = darkRoomCard ? darkRoomCard.getBoundingClientRect() : { left: vw / 2, top: vh / 2, width: 0, height: 0 };
    const cx = typeof clientX === "number" ? clientX : rect.left + rect.width / 2;
    const cy = typeof clientY === "number" ? clientY : rect.top + rect.height * 0.42;

    if (darkRoomCard) {
      darkRoomCard.classList.remove("greeting-pulse");
      void darkRoomCard.offsetWidth;
      darkRoomCard.classList.add("greeting-pulse");
    }

    // Heart & confetti mini-burst right around the greeting
    launchConfetti(cx, cy, 48);
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
      const speed = 2.0 + Math.random() * 4.4;
      fxParticles.push({
        type: "heart",
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        gravity: 0.08,
        drag: 0.98,
        size: 5 + Math.random() * 4,
        color: i % 3 === 0 ? "#e5b45c" : (i % 2 === 0 ? "#e63963" : "#f79ab8"),
        life: 1,
        decay: 0.011 + Math.random() * 0.008
      });
    }
    if (greetingTapHint) {
      if (greetingTapHint) greetingTapHint.textContent = "Happy Birthday Meri Jaan Amina ❤️ Tap again anytime ✨";
    }
  }

  if (greetingTapArea) {
    greetingTapArea.addEventListener("click", (e) => {
      celebrateGreetingTap(e.clientX, e.clientY);
    });
    greetingTapArea.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        celebrateGreetingTap();
      }
    });
  }

    // Lit Room "Next →" -> Birthday Cake & Candle Ceremony
  const surpriseCardOverlay = document.getElementById("surpriseCardOverlay");
  const surpriseCardBook = document.getElementById("surpriseCardBook");
  const cardToCakeBtn = document.getElementById("cardToCakeBtn");

  function enterCakeCeremonyStage() {
    if (surpriseCardOverlay) {
      surpriseCardOverlay.classList.add("dismissed");
      surpriseCardOverlay.classList.remove("active");
      setTimeout(() => {
        surpriseCardOverlay.hidden = true;
      }, 650);
    }
    document.body.classList.remove("locked");
    if (cakeSection) {
      cakeSection.classList.remove("cake-hidden");
      cakeSection.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  if (enterCakeBtn && darkRoomOverlay) {
    enterCakeBtn.addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("amina:roomDismissed"));
      darkRoomOverlay.classList.add("dismissed");
      darkRoomOverlay.classList.remove("active");

      if (surpriseCardOverlay && surpriseCardBook) {
        surpriseCardOverlay.hidden = false;
        void surpriseCardOverlay.offsetWidth;
        surpriseCardOverlay.classList.add("active");

        // Keep the closed "For Meri Jaan" card visible for exactly 2 seconds before opening automatically
        setTimeout(() => {
          surpriseCardBook.classList.add("card-opened");
          setTimeout(() => launchConfetti(vw / 2, vh * 0.44, 55), 700);
        }, 2000);

        // Reveal the "Next →" button after the inside message finishes appearing; card stays open until clicked!
        setTimeout(() => {
          if (cardToCakeBtn) cardToCakeBtn.classList.remove("hidden");
        }, 4600);
      } else {
        enterCakeCeremonyStage();
      }
    });
  }

  if (cardToCakeBtn) {
    cardToCakeBtn.addEventListener("click", enterCakeCeremonyStage);
  }

  // ========================================================================
  // 5. INTERACTIVE CAKE CUTTING (FINGER SWIPE) & BLOWABLE CANDLES (MIC + TAP)
  // ========================================================================
  const candleBtns = Array.from(document.querySelectorAll(".candle-btn"));
  const candleCounterEl = document.getElementById("candleCounter");
  const micBlowBtn = document.getElementById("micBlowBtn");
  const micBtnLabel = document.getElementById("micBtnLabel");
  const pillCandles = document.getElementById("pillCandles");
  const pillCut = document.getElementById("pillCut");

  let blownSet = new Set();
  let candlesBlownOut = false;
  let isSlicingCake = false;
  let sliceStartX = 0;
  let sliceStartY = 0;
  let sliceMinX = Infinity;
  let sliceMaxX = -Infinity;
  let lastSparkTime = 0;

  // Microphone Blow Detection State
  let micStream = null;
  let audioCtx = null;
  let micRaf = null;
  let micActive = false;
  let blowCooldown = 0;

  function stopMicBlow() {
    micActive = false;
    if (micRaf) cancelAnimationFrame(micRaf);
    micRaf = null;
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch (_) {}
      audioCtx = null;
    }
    if (micBlowBtn) micBlowBtn.classList.remove("listening");
    if (micBtnLabel && !candlesBlownOut) micBtnLabel.textContent = "Use Mic to Blow 🎤";
  }

  function updateCakeStatusUI() {
    const remaining = candleBtns.length - blownSet.size;
    if (candleCounterEl) {
      candleCounterEl.textContent = remaining > 0
        ? `${remaining} candle${remaining === 1 ? "" : "s"} lit`
        : "All candles blown! ✨";
    }
    if (pillCandles) {
      pillCandles.classList.toggle("done", candlesBlownOut);
      pillCandles.classList.toggle("active", !candlesBlownOut);
    }
    if (pillCut) {
      pillCut.classList.toggle("done", cakeHasBeenCut);
      pillCut.classList.toggle("active", candlesBlownOut && !cakeHasBeenCut);
    }
  }

  function showCakeNextControls() {
    if (cakeCelebrationMsg) cakeCelebrationMsg.classList.add("show");
    if (continueAfterCakeBtn) {
      continueAfterCakeBtn.classList.remove("hidden");
      continueAfterCakeBtn.hidden = false;
      continueAfterCakeBtn.style.display = "inline-flex";
      continueAfterCakeBtn.style.visibility = "visible";
      continueAfterCakeBtn.style.opacity = "1";
    }
    if (relightCakeBtn) {
      relightCakeBtn.classList.remove("hidden");
      relightCakeBtn.hidden = false;
      relightCakeBtn.style.display = "inline-flex";
    }
    setTimeout(() => {
      if (continueAfterCakeBtn && typeof continueAfterCakeBtn.scrollIntoView === "function") {
        continueAfterCakeBtn.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 180);
  }

  function checkCeremonyComplete() {
    updateCakeStatusUI();
    if (cakeHasBeenCut && candlesBlownOut) {
      stopMicBlow();
      if (cakeInstruction) {
        if (cakeInstruction) cakeInstruction.textContent = "Happy Birthday Meri Jaan Amina! Tap Next below ❤️";
      }
      setTimeout(showCakeNextControls, 280);
    }
  }

  function extinguishSingleCandle(idx) {
    if (blownSet.has(idx) || !candleBtns[idx]) return;
    blownSet.add(idx);
    const btn = candleBtns[idx];
    btn.classList.remove("blowing");
    btn.classList.add("blown-out");

    const r = btn.getBoundingClientRect();
    launchConfetti(r.left + r.width / 2, r.top + 8, 12);

    if (blownSet.size >= candleBtns.length) {
      candlesBlownOut = true;
      cakeStage.classList.add("candles-out");
      stopMicBlow();
      if (micBtnLabel) micBtnLabel.textContent = "Candles Blown ✨";
      launchFirework(vw * 0.5, vh * 0.22);

      if (!cakeHasBeenCut) {
        if (cutGuidePill) cutGuidePill.textContent = "Now swipe your finger across the cake ✨";
        if (cakeInstruction) cakeInstruction.textContent = "Wish made! Now swipe your finger across the cake to cut it 🎂";
      }
      checkCeremonyComplete();
    } else {
      updateCakeStatusUI();
    }
  }

  // Tap-to-blow fallback on each candle (works reliably on iPhone Safari)
  candleBtns.forEach((btn, idx) => {
    let touched = false;
    btn.addEventListener("touchend", (e) => {
      e.preventDefault();
      e.stopPropagation();
      touched = true;
      extinguishSingleCandle(idx);
      setTimeout(() => { touched = false; }, 350);
    }, { passive: false });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (touched) return;
      extinguishSingleCandle(idx);
    });
  });

  // Fallback on #candlesRow container: tapping gaps between candles still blows out next lit candle
  if (candlesRow) {
    let rowTouched = false;
    const blowNextLitCandle = (e) => {
      if (e.target.closest(".candle-btn")) return;
      const nextIdx = candleBtns.findIndex((_, i) => !blownSet.has(i));
      if (nextIdx !== -1) extinguishSingleCandle(nextIdx);
    };
    candlesRow.addEventListener("touchend", (e) => {
      if (e.target.closest(".candle-btn")) return;
      e.preventDefault();
      e.stopPropagation();
      rowTouched = true;
      blowNextLitCandle(e);
      setTimeout(() => { rowTouched = false; }, 350);
    }, { passive: false });
    candlesRow.addEventListener("click", (e) => {
      if (rowTouched) return;
      blowNextLitCandle(e);
    });
  }

  // Microphone Blow Detection (with automatic graceful fallback to tap)
  async function startMicBlow() {
    if (candlesBlownOut) return;
    if (micActive) {
      stopMicBlow();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (micBtnLabel) micBtnLabel.textContent = "Tap candles to blow 🕯️";
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(micStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      micActive = true;
      if (micBlowBtn) micBlowBtn.classList.add("listening");
      if (micBtnLabel) micBtnLabel.textContent = "Blow into mic now! 💨";

      const listenLoop = () => {
        if (!micActive || candlesBlownOut) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;

        // Flicker flames when air/sound hits mic
        candleBtns.forEach((btn, i) => {
          if (!blownSet.has(i)) btn.classList.toggle("blowing", avg > 24);
        });

        const now = Date.now();
        if (avg > 42 && now - blowCooldown > 240) {
          blowCooldown = now;
          const litIndices = candleBtns
            .map((_, i) => i)
            .filter((i) => !blownSet.has(i));
          if (litIndices.length > 0) {
            const pick = litIndices[Math.floor(Math.random() * litIndices.length)];
            extinguishSingleCandle(pick);
          }
        }
        micRaf = requestAnimationFrame(listenLoop);
      };
      listenLoop();
    } catch (_) {
      stopMicBlow();
      if (micBtnLabel) micBtnLabel.textContent = "Tap candles to blow 🕯️";
    }
  }

  if (micBlowBtn) {
    micBlowBtn.addEventListener("click", startMicBlow);
  }

  function completeCakeCut() {
    if (cakeHasBeenCut) return;
    cakeHasBeenCut = true;
    isSlicingCake = false;
    cakeStage.classList.remove("dragging");
    cakeStage.classList.add("cut");

    const rect = cakeStage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.52;

    if (sliceTrail) sliceTrail.style.width = "240px";

    launchConfetti(cx, cy, 135);
    launchFirework(vw * 0.25, vh * 0.25);
    setTimeout(() => launchFirework(vw * 0.75, vh * 0.24), 240);
    burstBalloons(10);

    if (!candlesBlownOut) {
      if (cakeInstruction) cakeInstruction.textContent = "Cake cut! Now blow or tap the glowing candles to make your wish 🕯️✨";
      updateCakeStatusUI();
    } else {
      checkCeremonyComplete();
    }
  }

  function beginSlice(clientX, clientY) {
    if (cakeHasBeenCut) return;
    isSlicingCake = true;
    sliceStartX = clientX;
    sliceStartY = clientY;
    sliceMinX = clientX;
    sliceMaxX = clientX;
    cakeStage.classList.add("dragging");
  }

  function moveSlice(clientX, clientY) {
    if (!isSlicingCake || cakeHasBeenCut) return;
    sliceMinX = Math.min(sliceMinX, clientX);
    sliceMaxX = Math.max(sliceMaxX, clientX);

    const horizSpan = sliceMaxX - sliceMinX;
    const totalDist = Math.hypot(clientX - sliceStartX, clientY - sliceStartY);
    const progressSpan = Math.max(horizSpan, totalDist * 0.88);

    if (sliceTrail) {
      sliceTrail.style.width = `${Math.min(240, progressSpan * 2.6)}px`;
    }

    const now = Date.now();
    if (now - lastSparkTime > 55 && progressSpan > 6) {
      lastSparkTime = now;
      launchConfetti(clientX, clientY, 7);
    }

    // Smooth 55px finger swipe threshold for effortless iPhone cutting
    if (progressSpan >= 55) {
      completeCakeCut();
    }
  }

  function endSlice() {
    if (!isSlicingCake) return;
    isSlicingCake = false;
    cakeStage.classList.remove("dragging");
    if (!cakeHasBeenCut && sliceTrail) {
      sliceTrail.style.width = "0px";
    }
  }

  // Dedicated Touch Events (iPhone Safari & Android)
  cakeStage.addEventListener("touchstart", (e) => {
    if (cakeHasBeenCut || e.touches.length !== 1 || e.target.closest("#candlesRow")) return;
    e.preventDefault();
    beginSlice(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });

  cakeStage.addEventListener("touchmove", (e) => {
    if (!isSlicingCake || cakeHasBeenCut || e.touches.length !== 1) return;
    e.preventDefault();
    moveSlice(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });

  cakeStage.addEventListener("touchend", endSlice, { passive: true });
  cakeStage.addEventListener("touchcancel", endSlice, { passive: true });

  // Desktop Mouse Events
  cakeStage.addEventListener("mousedown", (e) => {
    if (cakeHasBeenCut || e.target.closest("#candlesRow")) return;
    e.preventDefault();
    beginSlice(e.clientX, e.clientY);
  });

  window.addEventListener("mousemove", (e) => {
    if (!isSlicingCake || cakeHasBeenCut) return;
    moveSlice(e.clientX, e.clientY);
  });

  window.addEventListener("mouseup", endSlice);

  if (relightCakeBtn) {
    relightCakeBtn.addEventListener("click", () => {
      cakeHasBeenCut = false;
      candlesBlownOut = false;
      isSlicingCake = false;
      blownSet.clear();
      stopMicBlow();
      candleBtns.forEach((btn) => btn.classList.remove("blown-out", "blowing"));
      cakeStage.classList.remove("dragging", "cut", "candles-out");
      cakeCelebrationMsg.classList.remove("show");
      relightCakeBtn.classList.add("hidden");
      relightCakeBtn.style.display = "";
      if (continueAfterCakeBtn) {
        continueAfterCakeBtn.classList.add("hidden");
        continueAfterCakeBtn.style.display = "";
      }
      if (sliceTrail) sliceTrail.style.width = "0px";
      if (cutGuidePill) cutGuidePill.textContent = "Swipe your finger across the cake ✨";
      if (cakeInstruction) cakeInstruction.textContent = "Blow out the candles (mic or tap), then swipe your finger across the cake to cut it ✨";
      if (micBtnLabel) micBtnLabel.textContent = "Use Mic to Blow 🎤";
      updateCakeStatusUI();
    });
  }

  // ========================================================================
  // 6. INTERACTIVE RED ROSE BOUQUET — INSTAGRAM-REELS TALKING KITTEN & AUDIO
  // ========================================================================
  const bouquetInteractive = document.getElementById("bouquetInteractive");
  const bouquetRevealCard = document.getElementById("bouquetRevealCard");
  const bouquetTapHint = document.getElementById("bouquetTapHint");
  const petalShowerLayer = document.getElementById("petalShowerLayer");

  const kittenReelStage = document.getElementById("kittenReelStage");
  const kittenGreetTalk = document.getElementById("kittenGreetTalk");
  const kittenBouquetTalk = document.getElementById("kittenBouquetTalk");
  const kittenSpeechBubble = document.getElementById("kittenSpeechBubble");
  const kittenSpeechText = document.getElementById("kittenSpeechText");
  const kittenTapOverlay = document.getElementById("kittenTapOverlay");
  const kittenControlsBar = document.getElementById("kittenControlsBar");
  const kittenReplayBtn = document.getElementById("kittenReplayBtn");
  const kittenReplayIcon = document.getElementById("kittenReplayIcon");
  const kittenReplayText = document.getElementById("kittenReplayText");
  const kittenVoiceAudio = document.getElementById("kittenVoiceAudio");

  // 20fps amplitude envelope extracted directly from kitten-birthday-voice.mp3 for exact mouth lip-sync on iPhone Safari
  const KITTEN_VOICE_ENV = [0, 0, 0, 22, 45, 45, 43, 54, 50, 50, 53, 48, 45, 48, 42, 53, 59, 53, 51, 46, 47, 37, 39, 38, 39, 51, 70, 68, 77, 93, 90, 32, 0, 0, 32, 32, 23, 0, 27, 36, 61, 83, 83, 82, 67, 0, 0, 52, 59, 62, 73, 43, 15, 28, 86, 71, 88, 47, 0, 0, 0, 0, 75, 73, 84, 68, 80, 82, 89, 84, 97, 96, 98, 97, 95, 91, 77, 74, 70, 64, 58, 37, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 30, 49, 69, 71, 80, 65, 67, 56, 56, 48, 48, 47, 50, 43, 28, 22, 0, 0, 0, 0, 0, 0, 0, 28, 25, 0, 0, 0, 0, 66, 86, 71, 80, 50, 51, 48, 28, 46, 66, 60, 51, 78, 44, 37, 44, 44, 33, 42, 52, 56, 36, 0, 0, 55, 53, 51, 49, 35, 33, 29, 0, 54, 53, 66, 45, 22, 39, 100, 91, 91, 90, 59, 31, 18, 17, 0, 0, 0, 0, 0, 0, 59, 68, 24, 0, 0, 0, 0];
  const KITTEN_BOUQUET_CUE = 4.248;
  const KITTEN_LINE2_START = 4.818;
  const KITTEN_FINAL_MEOW_CUE = 8.502;
  let kittenRafId = null;
  let kittenHasStarted = false;
  let kittenBouquetRevealed = false;
  let kittenFinalMeowBurst = false;
  let kittenSmoothMouth = 0;

  function spawnRosePetals(count = 30) {
    if (!petalShowerLayer) return;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const petal = document.createElement("span");
        petal.className = "falling-petal";
        petal.style.left = `${Math.random() * 100}%`;
        petal.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
        petal.style.setProperty("--dur", `${3.4 + Math.random() * 2.8}s`);
        petal.style.setProperty("--rot", `${Math.random() * 360}deg`);
        petal.style.width = `${14 + Math.random() * 14}px`;
        petal.style.height = `${18 + Math.random() * 16}px`;
        petalShowerLayer.appendChild(petal);
        setTimeout(() => petal.remove(), 6500);
      }, i * 65);
    }
  }

  function setKittenSpeech(text, show = true) {
    if (!kittenSpeechBubble || !kittenSpeechText) return;
    if (text && kittenSpeechText.textContent !== text) {
      kittenSpeechText.textContent = text;
    }
    kittenSpeechBubble.classList.toggle("visible", !!show);
  }

  function resetKittenMouth() {
    kittenSmoothMouth = 0;
    if (kittenGreetTalk) kittenGreetTalk.style.opacity = "0";
    if (kittenBouquetTalk) kittenBouquetTalk.style.opacity = "0";
  }

  function stopKittenPerformance(resumeBgMusic = true) {
    if (kittenRafId) {
      cancelAnimationFrame(kittenRafId);
      kittenRafId = null;
    }
    if (kittenVoiceAudio && !kittenVoiceAudio.paused) {
      try { kittenVoiceAudio.pause(); } catch (e) {}
    }
    resetKittenMouth();
    if (kittenReelStage) {
      kittenReelStage.classList.remove("kitten-speaking", "kitten-playing");
    }
    if (kittenReplayBtn) kittenReplayBtn.classList.remove("is-playing");
    if (kittenReplayIcon) kittenReplayIcon.textContent = "🔊";
    if (kittenReplayText) kittenReplayText.textContent = "Replay Kitten Voice";
    if (resumeBgMusic) {
      window.dispatchEvent(new CustomEvent("amina:memoryVideoStop"));
    }
  }

  function syncKittenLipFrame() {
    if (!kittenVoiceAudio || kittenVoiceAudio.paused || kittenVoiceAudio.ended) {
      kittenRafId = null;
      return;
    }
    const t = kittenVoiceAudio.currentTime || 0;
    const idx = Math.min(KITTEN_VOICE_ENV.length - 1, Math.max(0, Math.floor(t * 20)));
    const targetOpen = (KITTEN_VOICE_ENV[idx] || 0) / 100;
    // Fast-attack, natural-release mouth smoothing
    kittenSmoothMouth += (targetOpen - kittenSmoothMouth) * (targetOpen > kittenSmoothMouth ? 0.58 : 0.32);
    const mouthOpacity = kittenSmoothMouth < 0.06 ? 0 : Math.min(1, kittenSmoothMouth * 1.08);

    // Stage 1 (0s .. bouquetCue): Greeting & "Meowww... Happy Birthday, Amina!"
    if (t < KITTEN_BOUQUET_CUE) {
      if (kittenGreetTalk) kittenGreetTalk.style.opacity = mouthOpacity.toFixed(3);
      if (kittenBouquetTalk) kittenBouquetTalk.style.opacity = "0";
      setKittenSpeech("“Meowww… Happy Birthday, Amina! ❤️”", true);
    } else {
      // Stage 2: Kitten brings forward the BIG full red rose bouquet with "WIFEY ❤️" ribbon!
      if (!kittenBouquetRevealed) {
        kittenBouquetRevealed = true;
        if (kittenReelStage) {
          kittenReelStage.classList.add("kitten-bouquet-shown", "kitten-bouquet-reveal-pop");
        }
        if (kittenGreetTalk) kittenGreetTalk.style.opacity = "0";
        spawnRosePetals(28);
        if (bouquetInteractive) {
          const rect = bouquetInteractive.getBoundingClientRect();
          launchConfetti(rect.left + rect.width / 2, rect.top + rect.height * 0.42, 38);
        }
        if (bouquetRevealCard) bouquetRevealCard.classList.add("revealed");
      }

      if (kittenBouquetTalk) kittenBouquetTalk.style.opacity = mouthOpacity.toFixed(3);

      if (t >= KITTEN_FINAL_MEOW_CUE) {
        setKittenSpeech("“Meow! 🐾❤️”", true);
        if (!kittenFinalMeowBurst) {
          kittenFinalMeowBurst = true;
          spawnRosePetals(24);
        }
      } else if (t >= KITTEN_LINE2_START - 0.15) {
        setKittenSpeech("“These roses are just for you! 🌹✨”", true);
      }
    }

    kittenRafId = requestAnimationFrame(syncKittenLipFrame);
  }

  function startKittenPerformance(isReplay = false) {
    if (!kittenVoiceAudio || !kittenReelStage) return;

    kittenHasStarted = true;
    kittenBouquetRevealed = false;
    kittenFinalMeowBurst = false;
    resetKittenMouth();

    if (kittenTapOverlay) kittenTapOverlay.classList.add("hidden");
    if (kittenControlsBar) kittenControlsBar.classList.add("visible");
    if (bouquetTapHint) {
      bouquetTapHint.classList.add("bouquet-hint-hidden");
      bouquetTapHint.setAttribute("aria-hidden", "true");
    }
    if (bouquetInteractive) bouquetInteractive.classList.add("tapped");

    // Reset visual stage cleanly so replay shows the full entrance -> greeting -> bouquet reveal again
    kittenReelStage.classList.remove("kitten-bouquet-shown", "kitten-bouquet-reveal-pop");
    void kittenReelStage.offsetWidth;
    kittenReelStage.classList.add("kitten-entered", "kitten-playing", "kitten-speaking");
    setKittenSpeech("“Meowww… Happy Birthday, Amina! ❤️”", true);

    if (kittenReplayBtn) kittenReplayBtn.classList.add("is-playing");
    if (kittenReplayIcon) kittenReplayIcon.textContent = "🐾";
    if (kittenReplayText) kittenReplayText.textContent = "Playing Kitten Voice…";

    // Gently pause background song so Amina hears the cute kitten voice clearly
    window.dispatchEvent(new CustomEvent("amina:memoryVideoPlay"));

    try {
      kittenVoiceAudio.currentTime = 0;
      const playPromise = kittenVoiceAudio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // If browser blocked audio, keep visual sequence graceful
          if (kittenReplayText) kittenReplayText.textContent = "Tap to Replay Sound";
        });
      }
    } catch (e) {}

    if (kittenRafId) cancelAnimationFrame(kittenRafId);
    kittenRafId = requestAnimationFrame(syncKittenLipFrame);

    if (!isReplay) {
      spawnRosePetals(16);
    }
  }

  if (kittenVoiceAudio) {
    kittenVoiceAudio.addEventListener("ended", () => {
      if (kittenRafId) {
        cancelAnimationFrame(kittenRafId);
        kittenRafId = null;
      }
      resetKittenMouth();
      if (kittenReelStage) {
        kittenReelStage.classList.remove("kitten-speaking");
        kittenReelStage.classList.add("kitten-bouquet-shown");
      }
      if (bouquetRevealCard) bouquetRevealCard.classList.add("revealed");
      setKittenSpeech("“These roses are just for you! 🌹❤️”", true);
      if (kittenReplayBtn) kittenReplayBtn.classList.remove("is-playing");
      if (kittenReplayIcon) kittenReplayIcon.textContent = "🔊";
      if (kittenReplayText) kittenReplayText.textContent = "Replay Kitten Voice";
      // Smoothly resume background song after kitten finishes
      setTimeout(() => {
        if (kittenVoiceAudio.paused || kittenVoiceAudio.ended) {
          window.dispatchEvent(new CustomEvent("amina:memoryVideoStop"));
        }
      }, 450);
    });
  }

  function triggerBouquetSurprise(e) {
    if (e && e.target && e.target.closest("#kittenReplayBtn")) return;
    startKittenPerformance(kittenHasStarted);
  }

  if (kittenReplayBtn) {
    kittenReplayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      startKittenPerformance(true);
    });
  }

  if (bouquetInteractive) {
    bouquetInteractive.addEventListener("click", triggerBouquetSurprise);
    bouquetInteractive.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerBouquetSurprise(e);
      }
    });
  }

  // ========================================================================
  // 7. PREMIUM ROMANTIC PHOTO GALLERY & FULL-SCREEN SWIPEABLE LIGHTBOX
  // ========================================================================
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxCounter = document.getElementById("lightboxCounter");

  let activeLightboxList = [];
  let activeLightboxIndex = 0;

  function renderLightboxSlide(idx) {
    if (!activeLightboxList.length) return;
    activeLightboxIndex = (idx + activeLightboxList.length) % activeLightboxList.length;
    const item = activeLightboxList[activeLightboxIndex];
    lightboxImg.classList.add("lb-switching");
    setTimeout(() => {
      lightboxImg.src = item.src;
      lightboxCaption.textContent = item.caption || "";
      if (lightboxCounter) {
        lightboxCounter.textContent = `${activeLightboxIndex + 1} / ${activeLightboxList.length}`;
      }
      lightboxImg.classList.remove("lb-switching");
    }, 120);
  }

  function openGalleryLightbox(list, startIndex) {
    activeLightboxList = list;
    activeLightboxIndex = startIndex;
    const item = activeLightboxList[activeLightboxIndex];
    lightboxImg.src = item.src;
    lightboxCaption.textContent = item.caption || "";
    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeLightboxIndex + 1} / ${activeLightboxList.length}`;
    }
    const showNav = activeLightboxList.length > 1;
    if (lightboxPrev) lightboxPrev.style.display = showNav ? "flex" : "none";
    if (lightboxNext) lightboxNext.style.display = showNav ? "flex" : "none";
    photoLightbox.hidden = false;
  }

  function closeLightbox() {
    photoLightbox.hidden = true;
  }

  // Bind all 5 Amina gallery cards
  const aminaGalleryCards = Array.from(document.querySelectorAll("#aminaGalleryGrid .gallery-card"));
  const aminaGalleryItems = aminaGalleryCards.map((c) => ({
    src: c.dataset.src,
    caption: c.dataset.caption || ""
  }));
  aminaGalleryCards.forEach((card, idx) => {
    card.addEventListener("click", () => openGalleryLightbox(aminaGalleryItems, idx));
  });

  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", (e) => {
      e.stopPropagation();
      renderLightboxSlide(activeLightboxIndex - 1);
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener("click", (e) => {
      e.stopPropagation();
      renderLightboxSlide(activeLightboxIndex + 1);
    });
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (photoLightbox) {
    photoLightbox.addEventListener("click", (e) => {
      if (e.target === photoLightbox) closeLightbox();
    });
    // Swipe left/right inside full-screen lightbox
    let lbStartX = 0;
    photoLightbox.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) lbStartX = e.touches[0].clientX;
    }, { passive: true });
    photoLightbox.addEventListener("touchend", (e) => {
      if (e.changedTouches.length !== 1 || activeLightboxList.length < 2) return;
      const dx = e.changedTouches[0].clientX - lbStartX;
      if (Math.abs(dx) > 42) {
        renderLightboxSlide(dx < 0 ? activeLightboxIndex + 1 : activeLightboxIndex - 1);
      }
    }, { passive: true });
  }

  window.addEventListener("keydown", (e) => {
    if (photoLightbox.hidden) return;
    if (e.key === "ArrowRight") renderLightboxSlide(activeLightboxIndex + 1);
    if (e.key === "ArrowLeft") renderLightboxSlide(activeLightboxIndex - 1);
  });

  // ========================================================================
  // 8. HERO GOLDEN HEART SEAL, SCRAPBOOK LIGHTBOX, 3D LOVE ENVELOPE & SMOOTH SCROLL
  // ========================================================================

  // 8A. Hero Interactive Golden Heart Seal (Releases Tiny Hearts on Tap)
  const heroHeartSeal = document.getElementById("heroHeartSeal");
  const heroSealLabel = document.getElementById("heroSealLabel");

  function burstHeroSealHearts() {
    if (!heroHeartSeal) return;
    heroHeartSeal.classList.remove("seal-pop");
    void heroHeartSeal.offsetWidth;
    heroHeartSeal.classList.add("seal-pop");
    setTimeout(() => heroHeartSeal.classList.remove("seal-pop"), 320);

    const r = heroHeartSeal.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (let i = 0; i < 16; i++) {
      const angle = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
      const speed = 1.6 + Math.random() * 3.8;
      fxParticles.push({
        type: "heart",
        x: cx + (Math.random() - 0.5) * 14,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        gravity: 0.06,
        drag: 0.982,
        size: 4.5 + Math.random() * 4.5,
        color: i % 2 === 0 ? "#e4b45c" : "#e6426c",
        life: 1,
        decay: 0.011 + Math.random() * 0.008
      });
    }
    if (heroSealLabel) heroSealLabel.textContent = "Love sent to Meri Jaan Amina ❤️";
  }

  if (heroHeartSeal) {
    heroHeartSeal.addEventListener("click", burstHeroSealHearts);
  }

  // 8B. Our Little Love Story Couple Photos -> Full-Screen Swipeable Gallery Lightbox
  const coupleBoxes = Array.from(document.querySelectorAll("[data-lightbox-src]"));
  const coupleItems = coupleBoxes.map((b) => ({
    src: b.dataset.lightboxSrc,
    caption: b.dataset.lightboxCaption || ""
  }));
  coupleBoxes.forEach((box, idx) => {
    box.addEventListener("click", () => openGalleryLightbox(coupleItems, idx));
  });

  // 8C. Smooth-Scrolling Next Buttons Across ONE Continuous Vertical Page
  document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.querySelector(btn.dataset.scrollTo);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // 8D. 3D Romantic Envelope + Wax Heart Seal -> Smoothly Unfolds Complete Handwritten Letter
  const wishCard = document.getElementById("wishCard");
  const loveEnvelopeStage = document.getElementById("loveEnvelopeStage");
  const loveLetterEnvelope = document.getElementById("loveLetterEnvelope");
  let letterEnvelopeOpened = false;

  function animateWishLetter() {
    if (wishAnimated) return;
    wishAnimated = true;

    const lines = Array.from(document.querySelectorAll("#wishTypingWrap .wish-para"));
    const signature = document.getElementById("wishSignature");

    lines.forEach((line, idx) => {
      setTimeout(() => {
        line.classList.add("shown");
      }, idx * 360);
    });

    setTimeout(() => {
      if (signature) signature.classList.add("shown");
    }, lines.length * 360 + 180);
  }

  function openLoveLetterEnvelope() {
    if (letterEnvelopeOpened || !loveLetterEnvelope) return;
    letterEnvelopeOpened = true;
    loveLetterEnvelope.classList.add("opening");

    const r = loveLetterEnvelope.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.45;
    launchConfetti(cx, cy, 46);
    for (let i = 0; i < 12; i++) {
      const angle = -Math.PI + Math.random() * Math.PI;
      const speed = 1.8 + Math.random() * 3.6;
      fxParticles.push({
        type: "heart",
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        gravity: 0.06,
        drag: 0.98,
        size: 5 + Math.random() * 4,
        color: i % 2 === 0 ? "#e5b45c" : "#e23d66",
        life: 1,
        decay: 0.011 + Math.random() * 0.008
      });
    }

    setTimeout(() => {
      if (loveEnvelopeStage) loveEnvelopeStage.classList.add("envelope-done");
      if (wishCard) {
        wishCard.classList.add("card-opened");
        wishCard.classList.add("in-view");
      }
      animateWishLetter();
    }, 920);
  }

  if (loveLetterEnvelope) {
    loveLetterEnvelope.addEventListener("click", openLoveLetterEnvelope);
    loveLetterEnvelope.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLoveLetterEnvelope();
      }
    });
  }

  // ========================================================================
  // 9. CAKE -> RED ROSE BOUQUET -> ONE CONTINUOUS VERTICAL SCROLLING PAGE
  // ========================================================================
  let scrollRevealObserver = null;

  function setupContinuousScrollReveals() {
    if (!restOfSurprises) return;
    const revealEls = Array.from(restOfSurprises.querySelectorAll(".reveal-up"));
    const finaleSec = document.getElementById("finale");

    if ("IntersectionObserver" in window) {
      scrollRevealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              scrollRevealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => scrollRevealObserver.observe(el));

      if (finaleSec) {
        const finaleObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) startFinaleFireworks();
              else stopFinaleFireworks();
            });
          },
          { threshold: 0.25 }
        );
        finaleObserver.observe(finaleSec);
      }
    } else {
      revealEls.forEach((el) => el.classList.add("in-view"));
    }

    // Immediately reveal Hero elements visible at top of page
    const heroSec = document.getElementById("hero");
    if (heroSec) {
      heroSec.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
    }
  }

  // After Cake & Candles, clicking "Next →" smoothly opens Red Rose Bouquet
  if (continueAfterCakeBtn) {
    let cakeNextLock = false;
    const goToRedRoses = () => {
      if (cakeNextLock) return;
      cakeNextLock = true;
      stopMicBlow();
      if (cakeSection) cakeSection.classList.add("cake-hidden");
      if (bouquetStage) {
        bouquetStage.classList.remove("bouquet-hidden");
        bouquetStage.classList.add("bouquet-visible");
        bouquetStage.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
      }
      launchConfetti(vw / 2, vh * 0.36, 55);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => { cakeNextLock = false; }, 500);
    };
    continueAfterCakeBtn.addEventListener("click", goToRedRoses);
    continueAfterCakeBtn.addEventListener("touchend", (e) => {
      e.preventDefault();
      goToRedRoses();
    }, { passive: false });
  }

  // Clicking "Next →" below the Bouquet triggers a smooth, cinematic rose-gold transition
  if (bouquetNextStepBtn) {
    let bouquetTransitioning = false;
    bouquetNextStepBtn.addEventListener("click", () => {
      if (bouquetTransitioning) return;
      bouquetTransitioning = true;

      const curtain = document.getElementById("bouquetTransitionCurtain");
      stopKittenPerformance(true);
      if (bouquetStage) bouquetStage.classList.add("bouquet-exiting");
      spawnRosePetals(22);

      // Step 1: Soft luminous curtain fades in over the exiting bouquet
      if (curtain) {
        curtain.hidden = false;
        void curtain.offsetWidth;
        curtain.classList.add("curtain-in");
      }

      // Step 2: Swap stages invisibly behind the silky curtain (zero snap/flash!)
      setTimeout(() => {
        if (bouquetStage) {
          bouquetStage.classList.add("bouquet-hidden");
          bouquetStage.classList.remove("bouquet-visible", "bouquet-exiting");
        }
        if (restOfSurprises) {
          restOfSurprises.classList.remove("hidden-stage");
          restOfSurprises.classList.add("stage-visible");
        }
        window.scrollTo({ top: 0, behavior: "instant" });
        setupContinuousScrollReveals();
        // Notify scene3d.js to boot Three.js & run the coordinated GSAP cinema entrance
        window.dispatchEvent(new CustomEvent("amina:enterCelebration3D"));
      }, 680);

      // Step 3: Curtain dissolves upward smoothly into the glowing 3D birthday celebration
      setTimeout(() => {
        if (curtain) {
          curtain.classList.remove("curtain-in");
          curtain.classList.add("curtain-out");
        }
        launchConfetti(vw / 2, vh * 0.28, 48);
      }, 1180);

      setTimeout(() => {
        if (curtain) {
          curtain.classList.remove("curtain-out");
          curtain.hidden = true;
        }
        bouquetTransitioning = false;
      }, 2050);
    });
  }

  // "Replay From Top ↑" scrolls smoothly back to the top of the continuous page
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !photoLightbox.hidden) closeLightbox();
  });

  // ========================================================================
  // 10. FINALE FIREWORKS CELEBRATION
  // ========================================================================
  function startFinaleFireworks() {
    if (finaleInterval) return;
    launchFirework(vw * 0.3, vh * 0.25);
    setTimeout(() => launchFirework(vw * 0.72, vh * 0.22), 320);
    finaleInterval = setInterval(() => {
      if (document.visibilityState === "visible") {
        launchFirework();
      }
    }, 1500);
  }

  function stopFinaleFireworks() {
    clearInterval(finaleInterval);
    finaleInterval = null;
  }

  moreFireworksBtn.addEventListener("click", () => {
    launchFirework(vw * 0.25, vh * 0.24);
    setTimeout(() => launchFirework(vw * 0.75, vh * 0.26), 220);
    setTimeout(() => launchFirework(vw * 0.5, vh * 0.18), 450);
    launchConfetti(vw / 2, vh * 0.4, 85);
    burstBalloons(8);
  });

  // Interactive Tap Sparkle on Each of the 5 Reasons Cards
  document.querySelectorAll(".reason-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      card.classList.add("reason-loved");
      card.classList.remove("reason-pulse");
      void card.offsetWidth;
      card.classList.add("reason-pulse");
      const r = card.getBoundingClientRect();
      const cx = e.clientX || (r.left + r.width / 2);
      const cy = e.clientY || (r.top + r.height / 2);
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI + Math.random() * Math.PI;
        const speed = 1.5 + Math.random() * 3.2;
        fxParticles.push({
          type: "heart",
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          gravity: 0.06,
          drag: 0.98,
          size: 4.5 + Math.random() * 3.5,
          color: i % 2 === 0 ? "#e4b45c" : "#e23d66",
          life: 1,
          decay: 0.012 + Math.random() * 0.008
        });
      }
    });
  });

  // Initialize decorative fairy lights
  // ========================================================================
  // FIVE REASONS — SINGLE COMPACT INTERACTIVE CARD (01 / 05 -> 05 / 05)
  // ========================================================================
  const singleReasonStage = document.getElementById("singleReasonStage");
  const singleReasonCounter = document.getElementById("singleReasonCounter");
  const singleReasonGlyph = document.getElementById("singleReasonGlyph");
  const singleReasonTitle = document.getElementById("singleReasonTitle");
  const singleReasonDesc = document.getElementById("singleReasonDesc");
  const singleReasonPrevBtn = document.getElementById("singleReasonPrevBtn");
  const singleReasonNextBtn = document.getElementById("singleReasonNextBtn");
  const singleReasonNextLabel = document.getElementById("singleReasonNextLabel");
  const singleReasonDots = Array.from(document.querySelectorAll("#singleReasonDots .sr-dot"));

  if (singleReasonStage && singleReasonNextBtn) {
    const REASONS_DATA = [
      {
        glyph: "♥",
        title: "My Beautiful Pookie ❤️",
        desc: "Your smile alone turns my ordinary days into my favourite memories."
      },
      {
        glyph: "✦",
        title: "My Happiness 😘",
        desc: "No matter how far apart we are, talking to you brings instant peace to my heart."
      },
      {
        glyph: "👑",
        title: "My Favourite Person 👑",
        desc: "Through every laugh, every cute argument, and every quiet moment — it is always you."
      },
      {
        glyph: "♥",
        title: "My Forever Love ❤️",
        desc: "Every passing day only makes me more grateful to Allah for writing you into my life."
      },
      {
        glyph: "💍",
        title: "My Life Partner 💍",
        desc: "My wife, my best friend, my home, and the most precious blessing of my entire life."
      }
    ];

    let currentReasonIdx = 0;
    let isReasonSwitching = false;

    const renderReason = (idx, animate = true) => {
      const item = REASONS_DATA[idx];
      if (!item) return;

      const applyContent = () => {
        if (singleReasonCounter) singleReasonCounter.textContent = `0${idx + 1} / 0${REASONS_DATA.length}`;
        if (singleReasonGlyph) singleReasonGlyph.textContent = item.glyph;
        if (singleReasonTitle) singleReasonTitle.textContent = item.title;
        if (singleReasonDesc) singleReasonDesc.textContent = item.desc;
        singleReasonDots.forEach((d, i) => d.classList.toggle("active", i === idx));
        if (singleReasonPrevBtn) singleReasonPrevBtn.disabled = idx === 0;
        if (singleReasonNextLabel) {
          singleReasonNextLabel.textContent = idx === REASONS_DATA.length - 1 ? "Continue → ✨" : "Next →";
        }
      };

      if (!animate) {
        applyContent();
        return;
      }

      isReasonSwitching = true;
      singleReasonStage.classList.add("sr-fade-out");
      setTimeout(() => {
        applyContent();
        singleReasonStage.classList.remove("sr-fade-out");
        singleReasonStage.classList.add("sr-fade-in");
        setTimeout(() => {
          singleReasonStage.classList.remove("sr-fade-in");
          isReasonSwitching = false;
        }, 320);
      }, 210);
    };

    singleReasonNextBtn.addEventListener("click", () => {
      if (isReasonSwitching) return;
      if (currentReasonIdx < REASONS_DATA.length - 1) {
        currentReasonIdx += 1;
        renderReason(currentReasonIdx, true);
      } else {
        // After the 5th message, smoothly continue to the next section (Voice Message -> Final Surprise)
        const nextSec = document.getElementById("husbandVoice") || document.getElementById("finale");
        if (nextSec) nextSec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    if (singleReasonPrevBtn) {
      singleReasonPrevBtn.addEventListener("click", () => {
        if (isReasonSwitching || currentReasonIdx <= 0) return;
        currentReasonIdx -= 1;
        renderReason(currentReasonIdx, true);
      });
    }

    renderReason(0, false);
  }

  // ========================================================================
  // "US, IN EVERY LIFETIME" (3 COUPLE PHOTOS) -> FULL-SCREEN SWIPE LIGHTBOX
  // ========================================================================
  const lifetimeCards = Array.from(document.querySelectorAll("#lifetimeGalleryGrid .lifetime-card"));
  if (lifetimeCards.length) {
    const lifetimePhotos = lifetimeCards.map((card) => {
      const img = card.querySelector("img");
      const cap = card.querySelector("figcaption");
      return {
        src: img ? img.getAttribute("src") : "",
        caption: cap ? cap.textContent.trim() : "Us, In Every Lifetime ❤️"
      };
    });
    lifetimeCards.forEach((card, idx) => {
      const openCard = () => {
        if (typeof openGalleryLightbox === "function") {
          openGalleryLightbox(lifetimePhotos, idx);
        }
      };
      card.addEventListener("click", openCard);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCard();
        }
      });
    });
  }

  // ========================================================================
  // A LITTLE MESSAGE FROM YOUR HUSBAND (ORIGINAL VOICE RECORDING PLAYER)
  // ========================================================================
  const husbandAudio = document.getElementById("husbandAudio");
  const voicePlayerCard = document.getElementById("voicePlayerCard");
  const voiceHeartPlayBtn = document.getElementById("voiceHeartPlayBtn");
  const voicePlayIcon = document.getElementById("voicePlayIcon");
  const voiceStatusLabel = document.getElementById("voiceStatusLabel");
  const voiceToggleTextBtn = document.getElementById("voiceToggleTextBtn");
  const voiceToggleTextLabel = document.getElementById("voiceToggleTextLabel");
  const voiceReplayBtn = document.getElementById("voiceReplayBtn");
  const voiceProgressTrack = document.getElementById("voiceProgressTrack");
  const voiceProgressFill = document.getElementById("voiceProgressFill");
  const voiceProgressThumb = document.getElementById("voiceProgressThumb");
  const voiceCurrentTimeEl = document.getElementById("voiceCurrentTime");
  const voiceTotalTimeEl = document.getElementById("voiceTotalTime");

  if (husbandAudio && voiceHeartPlayBtn) {
    let bgMusicWasPlaying = false;

    const fmtTime = (secs) => {
      if (!isFinite(secs) || secs < 0) return "0:00";
      const m = Math.floor(secs / 60);
      const s = Math.floor(secs % 60);
      return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    const pauseBgForVoice = () => {
      try {
        if (typeof ytPlayer !== "undefined" && ytPlayer && typeof ytPlayer.getPlayerState === "function" && ytPlayer.getPlayerState() === 1) {
          bgMusicWasPlaying = true;
          ytPlayer.pauseVideo();
        } else if (typeof localAudio !== "undefined" && localAudio && !localAudio.paused) {
          bgMusicWasPlaying = true;
          localAudio.pause();
        }
      } catch (_) {}
    };

    const resumeBgAfterVoice = () => {
      if (!bgMusicWasPlaying) return;
      bgMusicWasPlaying = false;
      try {
        if (typeof ytPlayer !== "undefined" && ytPlayer && typeof ytPlayer.playVideo === "function") {
          ytPlayer.playVideo();
        } else if (typeof localAudio !== "undefined" && localAudio) {
          localAudio.play().catch(() => {});
        }
      } catch (_) {}
    };

    const syncVoiceUI = (playing) => {
      if (voicePlayerCard) voicePlayerCard.classList.toggle("is-playing", playing);
      voiceHeartPlayBtn.setAttribute("aria-pressed", String(playing));
      if (voicePlayIcon) voicePlayIcon.textContent = playing ? "❚❚" : "▶";
      if (voiceToggleTextLabel) voiceToggleTextLabel.textContent = playing ? "❚❚ Pause" : "▶ Play";
      if (voiceStatusLabel) {
        voiceStatusLabel.textContent = playing
          ? "Listening to your husband… ❤️"
          : (husbandAudio.currentTime > 0 && husbandAudio.currentTime < (husbandAudio.duration || 15) - 0.2
              ? "Paused — tap heart to continue"
              : "Tap the heart to listen ❤️");
      }
    };

    const updateVoiceProgress = () => {
      const dur = isFinite(husbandAudio.duration) && husbandAudio.duration > 0 ? husbandAudio.duration : 14.47;
      const cur = husbandAudio.currentTime || 0;
      const pct = Math.max(0, Math.min(100, (cur / dur) * 100));
      if (voiceProgressFill) voiceProgressFill.style.width = `${pct}%`;
      if (voiceProgressThumb) voiceProgressThumb.style.left = `${pct}%`;
      if (voiceProgressTrack) voiceProgressTrack.setAttribute("aria-valuenow", String(Math.round(pct)));
      if (voiceCurrentTimeEl) voiceCurrentTimeEl.textContent = fmtTime(cur);
      if (voiceTotalTimeEl) voiceTotalTimeEl.textContent = fmtTime(dur);
    };

    const toggleVoicePlayback = () => {
      if (husbandAudio.paused) {
        pauseBgForVoice();
        husbandAudio.play().then(() => syncVoiceUI(true)).catch(() => {});
      } else {
        husbandAudio.pause();
        syncVoiceUI(false);
        resumeBgAfterVoice();
      }
    };

    const replayVoice = () => {
      pauseBgForVoice();
      husbandAudio.currentTime = 0;
      updateVoiceProgress();
      husbandAudio.play().then(() => syncVoiceUI(true)).catch(() => {});
    };

    voiceHeartPlayBtn.addEventListener("click", toggleVoicePlayback);
    if (voiceToggleTextBtn) voiceToggleTextBtn.addEventListener("click", toggleVoicePlayback);
    if (voiceReplayBtn) voiceReplayBtn.addEventListener("click", replayVoice);

    husbandAudio.addEventListener("loadedmetadata", updateVoiceProgress);
    husbandAudio.addEventListener("timeupdate", updateVoiceProgress);
    husbandAudio.addEventListener("ended", () => {
      syncVoiceUI(false);
      if (voiceStatusLabel) voiceStatusLabel.textContent = "With all my love — tap Replay to hear again ❤️";
      resumeBgAfterVoice();
    });

    if (voiceProgressTrack) {
      const seekAtClientX = (clientX) => {
        const rect = voiceProgressTrack.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)));
        const dur = isFinite(husbandAudio.duration) && husbandAudio.duration > 0 ? husbandAudio.duration : 14.47;
        husbandAudio.currentTime = ratio * dur;
        updateVoiceProgress();
      };
      voiceProgressTrack.addEventListener("click", (e) => seekAtClientX(e.clientX));
      voiceProgressTrack.addEventListener("touchstart", (e) => {
        if (e.touches[0]) seekAtClientX(e.touches[0].clientX);
      }, { passive: true });
    }
  }

  // ========================================================================
  // LIVE BIRTHDAY COUNTDOWN -> 30 DECEMBER 2026, 00:00:00 BRUSSELS TIME (CET, UTC+1)
  // ========================================================================
  (function initBrusselsBirthdayCountdown() {
    try {
      const countdownGrid = document.getElementById("countdownGrid");
      const countdownCelebration = document.getElementById("countdownCelebration");
      const cdDaysEl = document.getElementById("cdDays");
      const cdHoursEl = document.getElementById("cdHours");
      const cdMinutesEl = document.getElementById("cdMinutes");
      const cdSecondsEl = document.getElementById("cdSeconds");

      if (!countdownGrid || !cdDaysEl || !cdHoursEl || !cdMinutesEl || !cdSecondsEl) return;

      // 30 December 2026, 00:00:00 Europe/Brussels (CET = UTC+1) == 2026-12-29T23:00:00Z
      const TARGET_BRUSSELS_MS = Date.UTC(2026, 11, 29, 23, 0, 0);
      let countdownReached = false;
      let countdownTimer = null;

      const pad2 = (n) => (n < 10 ? `0${n}` : String(n));

      const renderCountdown = () => {
        const nowMs = Date.now();
        const diffMs = Math.max(0, TARGET_BRUSSELS_MS - nowMs);

        if (diffMs <= 0) {
          cdDaysEl.textContent = "00";
          cdHoursEl.textContent = "00";
          cdMinutesEl.textContent = "00";
          cdSecondsEl.textContent = "00";
          countdownGrid.hidden = true;
          if (countdownCelebration) {
            countdownCelebration.hidden = false;
            countdownCelebration.classList.add("cd-celeb-active");
          }
          if (!countdownReached) {
            countdownReached = true;
            if (countdownTimer) {
              clearInterval(countdownTimer);
              countdownTimer = null;
            }
            const cardEl = document.getElementById("countdownCard");
            if (cardEl) {
              const r = cardEl.getBoundingClientRect();
              if (r.top < window.innerHeight && r.bottom > 0) {
                launchConfetti(r.left + r.width / 2, r.top + r.height / 2, 90);
                launchFirework(vw * 0.5, vh * 0.25);
              }
            }
          }
          return;
        }

        const totalSec = Math.floor(diffMs / 1000);
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const minutes = Math.floor((totalSec % 3600) / 60);
        const seconds = totalSec % 60;

        countdownGrid.hidden = false;
        if (countdownCelebration) countdownCelebration.hidden = true;
        cdDaysEl.textContent = pad2(days);
        cdHoursEl.textContent = pad2(hours);
        cdMinutesEl.textContent = pad2(minutes);
        cdSecondsEl.textContent = pad2(seconds);
      };

      renderCountdown();
      if (!countdownReached) {
        countdownTimer = setInterval(renderCountdown, 1000);
      }
    } catch (err) {
      console.warn("Countdown init warning:", err);
    }
  })();

  initFairyLights();
})();
