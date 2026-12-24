/* ==========================================================================
   HAPPY BIRTHDAY BEGUM G! — INTERACTIVE ENGINE
   Handles: 3D Envelope Opening, Ishqa Music Player (Local MP3 + Official YT),
   Cake Cutting Ceremony, Fireworks/Confetti/Hearts, Swipe + Arrow Navigation,
   Photo Gallery & Lightbox, and Romantic Letter Reveal.
   ========================================================================== */

(() => {
  "use strict";

  // Official TuneCore / ARY Digital YouTube Upload:
  // "Ishqa (From Dar-E-Nijaat)" — Naveed Nashad, Osaf Fateh Ali Khan & Nabeel Shaukat Ali
  const ISHQA_YT_VIDEO_ID = "A_Sdgoik66k";
  // Exact lead-in (1:30) right before "Tujhe jo dekhoon toh dekhoon na kisi ko" (1:31)
  const ISHQA_START_SECONDS = 90;
  const LOCAL_MP3_PATH = "ishqa.mp3";

  const sections = Array.from(document.querySelectorAll(".story-section"));
  let currentSectionIndex = 0;
  let isOpened = false;
  let cakeHasBeenCut = false;
  let wishAnimated = false;
  let finaleInterval = null;

  // DOM Elements
  const openingOverlay = document.getElementById("openingOverlay");
  const envelope = document.getElementById("envelope");
  const cakeSection = document.getElementById("cake");
  const restOfSurprises = document.getElementById("restOfSurprises");
  const openSurpriseBtn = document.getElementById("openSurpriseBtn");

  const musicPlayerEl = document.getElementById("musicPlayer");
  const musicPlayBtn = document.getElementById("musicPlayBtn");
  const musicMuteBtn = document.getElementById("musicMuteBtn");
  const musicStatusEl = document.getElementById("musicStatus");
  const localAudio = document.getElementById("localAudio");

  const navPrev = document.getElementById("navPrev");
  const navNext = document.getElementById("navNext");
  const progressNav = document.getElementById("progressNav");
  const progressLabel = document.getElementById("progressLabel");
  const progressDots = Array.from(document.querySelectorAll(".progress-dot"));

  const cakeStage = document.getElementById("cakeStage");
  const relightCakeBtn = document.getElementById("relightCakeBtn");
  const continueAfterCakeBtn = document.getElementById("continueAfterCakeBtn");
  const cakeKnife = document.getElementById("cakeKnife");
  const sliceTrail = document.getElementById("sliceTrail");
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
  // 3. BACKGROUND MUSIC ENGINE — "ISHQA (FROM DAR-E-NIJAAT)"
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
            setMusicUI(true, "Playing • Dar-E-Nijaat");
          } else if (e.data === YT.PlayerState.PAUSED) {
            setMusicUI(false, "Paused • Tap Play");
          } else if (e.data === YT.PlayerState.ENDED) {
            ytPlayer.seekTo(ISHQA_START_SECONDS, true);
            ytPlayer.playVideo();
          }
        },
        onError: () => {
          if (musicMode === "youtube") {
            setMusicUI(false, "Add ishqa.mp3 / Tap Play");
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
          setMusicUI(true, "Playing • Dar-E-Nijaat");
          if (!isMuted) {
            fadeInAudio((v) => { localAudio.volume = v / 100; }, 90);
          }
        })
        .catch(() => setMusicUI(false, "Tap Play for Ishqa 🎶"));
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
        setMusicUI(true, "Playing • Dar-E-Nijaat");
        pendingPlay = false;
      } catch (_) {
        setMusicUI(false, "Tap Play for Ishqa 🎶");
      }
    } else {
      pendingPlay = true;
      musicStatusEl.textContent = "Loading Ishqa…";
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

  // ========================================================================
  // 4. MAGICAL 3D ENVELOPE OPENING -> DIRECTLY TO STANDALONE CAKE PAGE
  // ========================================================================
  let surprisesUnlocked = false;

  openSurpriseBtn.addEventListener("click", () => {
    if (isOpened) return;
    isOpened = true;

    // Start Ishqa at 1:30 inside the click gesture for iPhone Safari
    startMusic();

    openSurpriseBtn.disabled = true;
    if (envelope) envelope.classList.add("opening");

    // Sparkles & hearts burst from envelope center
    const rect = envelope ? envelope.getBoundingClientRect() : { left: vw / 2, top: vh / 2, width: 0, height: 0 };
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setTimeout(() => launchConfetti(cx, cy, 75), 320);
    setTimeout(() => launchFirework(cx, cy - 40), 520);

    // Transition directly into the Standalone Cake Ceremony screen
    setTimeout(() => {
      openingOverlay.classList.add("dismissed");
      document.body.classList.remove("locked");
      musicPlayerEl.classList.add("visible");
      if (cakeSection) {
        cakeSection.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
      }
      burstBalloons(6);
      window.scrollTo({ top: 0, behavior: "instant" });
    }, 1550);
  });

  // ========================================================================
  // 5. MANUAL INTERACTIVE CAKE CUTTING (DRAG FINGER / MOUSE ACROSS CAKE)
  // ========================================================================
  let isSlicingCake = false;
  let sliceMinX = Infinity;
  let sliceMaxX = -Infinity;
  let lastSparkTime = 0;

  function completeCakeCut() {
    if (cakeHasBeenCut) return;
    cakeHasBeenCut = true;
    isSlicingCake = false;
    cakeStage.classList.remove("dragging");
    cakeStage.classList.add("cut");

    const rect = cakeStage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.44;

    if (sliceTrail) {
      sliceTrail.style.width = "230px";
    }

    // Immediate celebration: confetti, pink fireworks, hearts & balloons
    launchConfetti(cx, cy, 130);
    launchFirework(vw * 0.25, vh * 0.26);
    setTimeout(() => launchFirework(vw * 0.75, vh * 0.24), 240);
    setTimeout(() => launchFirework(vw * 0.5, vh * 0.18), 500);
    burstBalloons(12);

    setTimeout(() => {
      cakeCelebrationMsg.classList.add("show");
      if (continueAfterCakeBtn) continueAfterCakeBtn.classList.remove("hidden");
      if (relightCakeBtn) relightCakeBtn.classList.remove("hidden");
    }, 520);
  }

  function updateKnifePosition(clientX, clientY) {
    const rect = cakeStage.getBoundingClientRect();
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;

    // Position realistic knife tip right under finger/cursor
    if (cakeKnife) {
      const clampedX = Math.max(10, Math.min(rect.width - 10, relX));
      const clampedY = Math.max(30, Math.min(rect.height - 20, relY));
      cakeKnife.style.right = "auto";
      cakeKnife.style.left = `${clampedX - 24}px`;
      cakeKnife.style.top = `${clampedY - 12}px`;
      cakeKnife.style.transform = "rotate(-10deg) scale(1.04)";
    }

    // Check if pointer is inside the cake body zone
    const cakeLeft = rect.width * 0.16;
    const cakeRight = rect.width * 0.84;
    const cakeTop = rect.height * 0.2;
    const cakeBottom = rect.height * 0.92;

    if (relX >= cakeLeft && relX <= cakeRight && relY >= cakeTop && relY <= cakeBottom) {
      sliceMinX = Math.min(sliceMinX, relX);
      sliceMaxX = Math.max(sliceMaxX, relX);
      const cutSpan = Math.max(0, sliceMaxX - sliceMinX);
      const requiredSpan = Math.min(145, rect.width * 0.42);

      if (sliceTrail) {
        sliceTrail.style.width = `${Math.min(230, cutSpan * 1.45)}px`;
      }

      // Emit subtle champagne sparkles along the knife blade while slicing
      const now = Date.now();
      if (now - lastSparkTime > 75 && cutSpan > 12) {
        lastSparkTime = now;
        launchConfetti(clientX, clientY, 6);
      }

      if (cutSpan >= requiredSpan) {
        completeCakeCut();
      }
    }
  }

  function onCakePointerDown(clientX, clientY) {
    if (cakeHasBeenCut) return;
    isSlicingCake = true;
    sliceMinX = Infinity;
    sliceMaxX = -Infinity;
    cakeStage.classList.add("dragging");
    updateKnifePosition(clientX, clientY);
  }

  function onCakePointerMove(clientX, clientY) {
    if (!isSlicingCake || cakeHasBeenCut) return;
    updateKnifePosition(clientX, clientY);
  }

  function onCakePointerEnd() {
    if (!isSlicingCake) return;
    isSlicingCake = false;
    cakeStage.classList.remove("dragging");
    if (!cakeHasBeenCut) {
      // Snap knife back gently if user lifted before finishing the cut
      if (cakeKnife) {
        cakeKnife.style.left = "";
        cakeKnife.style.top = "";
        cakeKnife.style.right = "";
        cakeKnife.style.transform = "";
      }
      if (sliceTrail) sliceTrail.style.width = "0px";
    }
  }

  // Pointer + Touch events for rock-solid iPhone Safari, Android & Desktop support
  cakeStage.addEventListener("pointerdown", (e) => {
    if (cakeHasBeenCut) return;
    e.preventDefault();
    if (cakeStage.setPointerCapture) {
      try { cakeStage.setPointerCapture(e.pointerId); } catch (_) {}
    }
    onCakePointerDown(e.clientX, e.clientY);
  });

  cakeStage.addEventListener("pointermove", (e) => {
    if (!isSlicingCake || cakeHasBeenCut) return;
    e.preventDefault();
    onCakePointerMove(e.clientX, e.clientY);
  });

  cakeStage.addEventListener("pointerup", onCakePointerEnd);
  cakeStage.addEventListener("pointercancel", onCakePointerEnd);

  // Touch fallback for older iOS Safari webviews (e.g. WhatsApp in-app browser)
  cakeStage.addEventListener(
    "touchstart",
    (e) => {
      if (cakeHasBeenCut || e.touches.length !== 1) return;
      e.preventDefault();
      onCakePointerDown(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: false }
  );

  cakeStage.addEventListener(
    "touchmove",
    (e) => {
      if (!isSlicingCake || cakeHasBeenCut || e.touches.length !== 1) return;
      e.preventDefault();
      onCakePointerMove(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: false }
  );

  cakeStage.addEventListener("touchend", onCakePointerEnd, { passive: true });

  if (relightCakeBtn) {
    relightCakeBtn.addEventListener("click", () => {
      cakeHasBeenCut = false;
      isSlicingCake = false;
      sliceMinX = Infinity;
      sliceMaxX = -Infinity;
      cakeStage.classList.remove("dragging", "cut");
      cakeCelebrationMsg.classList.remove("show");
      relightCakeBtn.classList.add("hidden");
      if (continueAfterCakeBtn) continueAfterCakeBtn.classList.add("hidden");
      if (cakeKnife) {
        cakeKnife.style.left = "";
        cakeKnife.style.top = "";
        cakeKnife.style.right = "";
        cakeKnife.style.transform = "";
      }
      if (sliceTrail) sliceTrail.style.width = "0px";
    });
  }

  // ========================================================================
  // 6. PHOTO REVEAL GALLERY & FULL-SCREEN LIGHTBOX
  // ========================================================================
  let activePhotoIdx = 0;

  function showPhoto(index) {
    activePhotoIdx = (index + photoThumbs.length) % photoThumbs.length;
    const thumb = photoThumbs[activePhotoIdx];
    const newSrc = thumb.dataset.src;
    const newCaption = thumb.dataset.caption;

    photoThumbs.forEach((t, i) => t.classList.toggle("active", i === activePhotoIdx));

    featuredPhoto.classList.add("fading");
    setTimeout(() => {
      featuredPhoto.src = newSrc;
      photoCaptionMain.textContent = newCaption;
      featuredPhoto.classList.remove("fading");
    }, 180);
  }

  photoThumbs.forEach((thumb, idx) => {
    thumb.addEventListener("click", () => showPhoto(idx));
  });

  // Swipe inside portrait frame switches between Amina's 5 photos
  let photoTouchX = 0;
  let photoTouchY = 0;

  portraitFrame.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      photoTouchX = e.touches[0].clientX;
      photoTouchY = e.touches[0].clientY;
    },
    { passive: true }
  );

  portraitFrame.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - photoTouchX;
      const dy = e.changedTouches[0].clientY - photoTouchY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        e.stopPropagation();
        showPhoto(dx < 0 ? activePhotoIdx + 1 : activePhotoIdx - 1);
      }
    },
    { passive: true }
  );

  // Lightbox
  function openLightbox() {
    lightboxImg.src = featuredPhoto.src;
    lightboxCaption.textContent = photoCaptionMain.textContent;
    photoLightbox.hidden = false;
  }

  function closeLightbox() {
    photoLightbox.hidden = true;
  }

  zoomPhotoBtn.addEventListener("click", openLightbox);
  featuredPhoto.addEventListener("click", openLightbox);
  lightboxClose.addEventListener("click", closeLightbox);
  photoLightbox.addEventListener("click", (e) => {
    if (e.target === photoLightbox) closeLightbox();
  });

  // ========================================================================
  // 7. PERSONAL BIRTHDAY WISH — TYPING + FADE-IN ANIMATION
  // ========================================================================
  function animateWishLetter() {
    if (wishAnimated) return;
    wishAnimated = true;

    const lines = Array.from(document.querySelectorAll("#wishTypingWrap .wish-para"));
    const signature = document.getElementById("wishSignature");

    lines.forEach((line, idx) => {
      setTimeout(() => {
        line.classList.add("shown");
      }, idx * 420);
    });

    setTimeout(() => {
      if (signature) signature.classList.add("shown");
    }, lines.length * 420 + 200);
  }

  // ========================================================================
  // 8. NAVIGATION ARROWS, SWIPE GESTURES & PROGRESS TRACKING
  //    (Preserves 100% Native Vertical Scrolling!)
  // ========================================================================
  function updateNavUI(index) {
    currentSectionIndex = Math.max(0, Math.min(sections.length - 1, index));
    const title = sections[currentSectionIndex].dataset.title || "";
    progressLabel.textContent = `${currentSectionIndex + 1} / ${sections.length} • ${title}`;

    progressDots.forEach((dot, i) => {
      dot.classList.toggle("active", i === currentSectionIndex);
      dot.setAttribute("aria-selected", i === currentSectionIndex ? "true" : "false");
    });

    navPrev.classList.toggle("disabled", currentSectionIndex === 0);
    navNext.classList.toggle("disabled", currentSectionIndex === sections.length - 1);
  }

  function openAllRemainingSurprises() {
    surprisesUnlocked = true;
    if (cakeSection) cakeSection.classList.add("cake-hidden");
    if (restOfSurprises) {
      restOfSurprises.classList.remove("hidden-stage");
      restOfSurprises.classList.add("stage-visible");
    }
    navPrev.classList.add("visible");
    navNext.classList.add("visible");
    progressNav.classList.add("visible");
    updateNavUI(1);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showCakeStageAgain() {
    surprisesUnlocked = false;
    if (restOfSurprises) {
      restOfSurprises.classList.add("hidden-stage");
      restOfSurprises.classList.remove("stage-visible");
    }
    if (cakeSection) {
      cakeSection.classList.remove("cake-hidden");
      cakeSection.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
    }
    navPrev.classList.remove("visible");
    navNext.classList.remove("visible");
    progressNav.classList.remove("visible");
    updateNavUI(0);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  if (continueAfterCakeBtn) {
    continueAfterCakeBtn.addEventListener("click", openAllRemainingSurprises);
  }

  function goToSection(index) {
    const clamped = Math.max(0, Math.min(sections.length - 1, index));
    if (clamped === 0) {
      showCakeStageAgain();
      return;
    }
    if (!surprisesUnlocked) {
      openAllRemainingSurprises();
    }
    sections[clamped].scrollIntoView({ behavior: "smooth", block: "start" });
    updateNavUI(clamped);
  }

  navPrev.addEventListener("click", () => goToSection(currentSectionIndex - 1));
  navNext.addEventListener("click", () => goToSection(currentSectionIndex + 1));

  progressDots.forEach((dot) => {
    dot.addEventListener("click", () => goToSection(Number(dot.dataset.index)));
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => goToSection(Number(btn.dataset.goto)));
  });

  // Keyboard arrow navigation (when on remaining surprises page)
  window.addEventListener("keydown", (e) => {
    if (!isOpened || !surprisesUnlocked || !photoLightbox.hidden) {
      if (e.key === "Escape" && !photoLightbox.hidden) closeLightbox();
      return;
    }
    if (e.key === "ArrowRight") goToSection(currentSectionIndex + 1);
    if (e.key === "ArrowLeft") goToSection(currentSectionIndex - 1);
  });

  // Safe Touch Swipe (only on remaining surprises page, never interferes with vertical scroll or cake cutting)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let touchInsideGallery = false;

  document.addEventListener(
    "touchstart",
    (e) => {
      if (!isOpened || !surprisesUnlocked || e.touches.length !== 1) return;
      touchInsideGallery = Boolean(e.target.closest("#portraitFrame") || e.target.closest("#cakeStage"));
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    },
    { passive: true }
  );

  document.addEventListener(
    "touchend",
    (e) => {
      if (!isOpened || !surprisesUnlocked || touchInsideGallery || !photoLightbox.hidden || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const dt = Date.now() - touchStartTime;

      if (dt < 700 && Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.65) {
        if (dx < 0 && currentSectionIndex < sections.length - 1) {
          goToSection(currentSectionIndex + 1);
        } else if (dx > 0 && currentSectionIndex > 1) {
          goToSection(currentSectionIndex - 1);
        }
      }
    },
    { passive: true }
  );

  // IntersectionObserver for smooth scroll reveals, wish letter & finale fireworks
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || !surprisesUnlocked) return;
        const idx = sections.indexOf(entry.target);
        if (idx > 0) updateNavUI(idx);

        if (entry.target.id === "wish") {
          animateWishLetter();
        }

        if (entry.target.id === "finale") {
          startFinaleFireworks();
        } else if (finaleInterval) {
          stopFinaleFireworks();
        }
      });
    },
    { threshold: 0.38 }
  );

  sections.forEach((sec) => sectionObserver.observe(sec));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal-up").forEach((el) => revealObserver.observe(el));

  // ========================================================================
  // 9. FINALE FIREWORKS CELEBRATION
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

  // Initialize decorative fairy lights
  initFairyLights();
})();
