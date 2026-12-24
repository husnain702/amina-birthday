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
  const openSurpriseBtn = document.getElementById("openSurpriseBtn");

  const greetingCardStage = document.getElementById("greetingCardStage");
  const greetingNextBtn = document.getElementById("greetingNextBtn");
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
  // 4. ENVELOPE -> GREETING CARD -> DARK ROOM -> TURN ON LIGHTS -> CAKE
  //    (EVERY STEP WAITS FOR AMINA'S CLICK — ZERO AUTO-SKIPPING!)
  // ========================================================================
  openSurpriseBtn.addEventListener("click", () => {
    if (isOpened) return;
    isOpened = true;

    // Start Ishqa at 1:30 inside the click gesture (100% preserved)
    startMusic();

    openSurpriseBtn.disabled = true;
    if (envelope) envelope.classList.add("opening");

    const rect = envelope ? envelope.getBoundingClientRect() : { left: vw / 2, top: vh / 2, width: 0, height: 0 };
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setTimeout(() => launchConfetti(cx, cy, 75), 320);
    setTimeout(() => launchFirework(cx, cy - 40), 520);

    // Show Stage 2: Romantic Greeting Card (stays open until Next is clicked!)
    setTimeout(() => {
      openingOverlay.classList.add("dismissed");
      musicPlayerEl.classList.add("visible");
      if (greetingCardStage) {
        greetingCardStage.classList.add("active");
      }
    }, 1500);
  });

  // Greeting Card "Next →" -> Stage 3: Dark Romantic Room
  if (greetingNextBtn && greetingCardStage && darkRoomOverlay) {
    greetingNextBtn.addEventListener("click", () => {
      greetingCardStage.classList.remove("active");
      darkRoomOverlay.classList.add("active");
    });
  }

  // Dark Room "Turn On The Lights" -> Gradually illuminates room, teddy bears, roses & reveals Next button
  if (turnOnLightsBtn && darkRoomOverlay) {
    turnOnLightsBtn.addEventListener("click", () => {
      turnOnLightsBtn.classList.add("hidden");
      darkRoomOverlay.classList.add("lights-on");
      if (roomCandleIcon) roomCandleIcon.textContent = "✨";
      if (darkRoomTitle) darkRoomTitle.textContent = "Happy Birthday Meri Jaan! ❤️";
      if (darkRoomSub) darkRoomSub.textContent = "Look around — everything is decorated just for you ✨";
      launchConfetti(vw / 2, vh * 0.42, 80);
      burstBalloons(8);

      // Reveal Next button once lights are warmly illuminated (no auto-skip!)
      setTimeout(() => {
        if (enterCakeBtn) enterCakeBtn.classList.remove("hidden");
      }, 1250);
    });
  }

  // Lit Room "Next →" -> Stage 4: Birthday Cake & Candle Ceremony
  if (enterCakeBtn && darkRoomOverlay) {
    enterCakeBtn.addEventListener("click", () => {
      darkRoomOverlay.classList.add("dismissed");
      darkRoomOverlay.classList.remove("active");
      document.body.classList.remove("locked");
      if (cakeSection) {
        cakeSection.classList.remove("cake-hidden");
        cakeSection.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }

  // ========================================================================
  // 5. DIRECT TOUCHSCREEN CAKE CUTTING (NO KNIFE / NO BUTTON) + CANDLE BLOWING
  // ========================================================================
  let candlesBlownOut = false;
  let isSlicingCake = false;
  let sliceMinX = Infinity;
  let sliceMaxX = -Infinity;
  let lastSparkTime = 0;

  function checkCeremonyComplete() {
    if (cakeHasBeenCut && candlesBlownOut) {
      setTimeout(() => {
        cakeCelebrationMsg.classList.add("show");
        if (continueAfterCakeBtn) continueAfterCakeBtn.classList.remove("hidden");
        if (relightCakeBtn) relightCakeBtn.classList.remove("hidden");
      }, 420);
    }
  }

  function blowOutCandles() {
    if (candlesBlownOut) return;
    candlesBlownOut = true;
    cakeStage.classList.add("candles-out");

    if (candlesRow) {
      const r = candlesRow.getBoundingClientRect();
      launchConfetti(r.left + r.width / 2, r.top + r.height / 2, 42);
      launchFirework(vw * 0.5, vh * 0.24);
    }

    if (!cakeHasBeenCut) {
      if (cutGuidePill) cutGuidePill.textContent = "Now swipe your finger across the cake ✨";
      if (cakeInstruction) cakeInstruction.textContent = "Candles blown out! Now swipe your finger across the cake to cut it 🎂";
    } else {
      if (cakeInstruction) cakeInstruction.textContent = "Happy Birthday Meri Jaan! Tap below to see all your surprises ❤️";
      checkCeremonyComplete();
    }
  }

  if (candlesRow) {
    candlesRow.addEventListener("click", (e) => {
      e.stopPropagation();
      blowOutCandles();
    });
    candlesRow.addEventListener(
      "touchstart",
      (e) => {
        if (!candlesBlownOut) {
          e.stopPropagation();
          blowOutCandles();
        }
      },
      { passive: true }
    );
  }

  function completeCakeCut() {
    if (cakeHasBeenCut) return;
    cakeHasBeenCut = true;
    isSlicingCake = false;
    cakeStage.classList.remove("dragging");
    cakeStage.classList.add("cut");

    const rect = cakeStage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.44;

    if (sliceTrail) sliceTrail.style.width = "230px";

    // Cake cutting celebration: confetti, pink fireworks, hearts & balloons
    launchConfetti(cx, cy, 125);
    launchFirework(vw * 0.25, vh * 0.26);
    setTimeout(() => launchFirework(vw * 0.75, vh * 0.24), 240);
    burstBalloons(10);

    if (!candlesBlownOut) {
      if (cakeInstruction) cakeInstruction.textContent = "Cake cut! Now tap the glowing candles to blow them out & make a wish 🕯️✨";
    } else {
      if (cakeInstruction) cakeInstruction.textContent = "Happy Birthday Meri Jaan! Tap below to see all your surprises ❤️";
      checkCeremonyComplete();
    }
  }

  function trackFingerSlice(clientX, clientY) {
    const rect = cakeStage.getBoundingClientRect();
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;

    // Cake body touch zone
    const cakeLeft = rect.width * 0.14;
    const cakeRight = rect.width * 0.86;
    const cakeTop = rect.height * 0.22;
    const cakeBottom = rect.height * 0.92;

    if (relX >= cakeLeft && relX <= cakeRight && relY >= cakeTop && relY <= cakeBottom) {
      sliceMinX = Math.min(sliceMinX, relX);
      sliceMaxX = Math.max(sliceMaxX, relX);
      const cutSpan = Math.max(0, sliceMaxX - sliceMinX);
      const requiredSpan = Math.min(130, rect.width * 0.38);

      if (sliceTrail) {
        sliceTrail.style.width = `${Math.min(230, cutSpan * 1.5)}px`;
      }

      const now = Date.now();
      if (now - lastSparkTime > 70 && cutSpan > 10) {
        lastSparkTime = now;
        launchConfetti(clientX, clientY, 6);
      }

      if (cutSpan >= requiredSpan) {
        completeCakeCut();
      }
    }
  }

  function onCakeDown(clientX, clientY) {
    if (cakeHasBeenCut) return;
    isSlicingCake = true;
    sliceMinX = Infinity;
    sliceMaxX = -Infinity;
    cakeStage.classList.add("dragging");
    trackFingerSlice(clientX, clientY);
  }

  function onCakeMove(clientX, clientY) {
    if (!isSlicingCake || cakeHasBeenCut) return;
    trackFingerSlice(clientX, clientY);
  }

  function onCakeEnd() {
    if (!isSlicingCake) return;
    isSlicingCake = false;
    cakeStage.classList.remove("dragging");
    if (!cakeHasBeenCut && sliceTrail) {
      sliceTrail.style.width = "0px";
    }
  }

  cakeStage.addEventListener("pointerdown", (e) => {
    if (cakeHasBeenCut || e.target.closest("#candlesRow")) return;
    e.preventDefault();
    onCakeDown(e.clientX, e.clientY);
  });

  cakeStage.addEventListener("pointermove", (e) => {
    if (!isSlicingCake || cakeHasBeenCut) return;
    e.preventDefault();
    onCakeMove(e.clientX, e.clientY);
  });

  cakeStage.addEventListener("pointerup", onCakeEnd);
  cakeStage.addEventListener("pointercancel", onCakeEnd);

  cakeStage.addEventListener(
    "touchstart",
    (e) => {
      if (cakeHasBeenCut || e.touches.length !== 1 || e.target.closest("#candlesRow")) return;
      e.preventDefault();
      onCakeDown(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: false }
  );

  cakeStage.addEventListener(
    "touchmove",
    (e) => {
      if (!isSlicingCake || cakeHasBeenCut || e.touches.length !== 1) return;
      e.preventDefault();
      onCakeMove(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: false }
  );

  cakeStage.addEventListener("touchend", onCakeEnd, { passive: true });

  if (relightCakeBtn) {
    relightCakeBtn.addEventListener("click", () => {
      cakeHasBeenCut = false;
      candlesBlownOut = false;
      isSlicingCake = false;
      sliceMinX = Infinity;
      sliceMaxX = -Infinity;
      cakeStage.classList.remove("dragging", "cut", "candles-out");
      cakeCelebrationMsg.classList.remove("show");
      relightCakeBtn.classList.add("hidden");
      if (continueAfterCakeBtn) continueAfterCakeBtn.classList.add("hidden");
      if (sliceTrail) sliceTrail.style.width = "0px";
      if (cutGuidePill) cutGuidePill.textContent = "Swipe your finger across the cake ✨";
      if (cakeInstruction) cakeInstruction.textContent = "Swipe your finger across the cake to cut it, then tap the candles to blow them out ✨";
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
  // 8. CAKE -> SPECIAL RED ROSES BOUQUET -> ONE CONTINUOUS SCROLLING WEBSITE
  // ========================================================================
  let surprisesUnlocked = false;

  // After Cake Ceremony, clicking "Next →" opens Stage 5: Red Roses Bouquet ("Meri Amina")
  if (continueAfterCakeBtn) {
    continueAfterCakeBtn.addEventListener("click", () => {
      if (cakeSection) cakeSection.classList.add("cake-hidden");
      if (bouquetStage) {
        bouquetStage.classList.remove("bouquet-hidden");
        bouquetStage.classList.add("bouquet-visible");
        bouquetStage.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
      }
      launchConfetti(vw / 2, vh * 0.36, 55);
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }

  // Clicking "Next Step →" below the Bouquet opens ALL remaining surprises on ONE continuous scrolling page
  if (bouquetNextStepBtn) {
    bouquetNextStepBtn.addEventListener("click", () => {
      surprisesUnlocked = true;
      if (bouquetStage) {
        bouquetStage.classList.add("bouquet-hidden");
        bouquetStage.classList.remove("bouquet-visible");
      }
      if (restOfSurprises) {
        restOfSurprises.classList.remove("hidden-stage");
        restOfSurprises.classList.add("stage-visible");
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  }

  // "Replay From Top ↑" scrolls smoothly back to top of the continuous surprises page
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !photoLightbox.hidden) closeLightbox();
  });

  // Smooth scroll reveal for all sections, wish letter & finale fireworks
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal-up").forEach((el) => revealObserver.observe(el));

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || !surprisesUnlocked) return;
        if (entry.target.id === "wish") animateWishLetter();
        if (entry.target.id === "finale") {
          startFinaleFireworks();
        } else if (finaleInterval) {
          stopFinaleFireworks();
        }
      });
    },
    { threshold: 0.3 }
  );
  sections.forEach((sec) => sectionObserver.observe(sec));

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
