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

      if (p.type === "fw-rocket") {
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;

        // Subtle golden ascent trail
        fCtx.save();
        fCtx.strokeStyle = "rgba(255, 232, 168, 0.72)";
        fCtx.lineWidth = 2;
        fCtx.lineCap = "round";
        fCtx.shadowColor = "#ffd97d";
        fCtx.shadowBlur = 10;
        fCtx.beginPath();
        fCtx.moveTo(p.prevX, p.prevY);
        fCtx.lineTo(p.x, p.y);
        fCtx.stroke();
        fCtx.restore();

        if (p.y <= p.targetY || p.vy >= -0.4) {
          const burstX = p.x;
          const burstY = p.y;
          const palette = p.palette;
          const shape = p.shape || "circle";
          const withSound = !!p.withSound;
          fxParticles.splice(i, 1);
          if (shape === "heart") {
            spawnHeartFireworkBurst(burstX, burstY, palette, withSound);
          } else {
            spawnRealisticFireworkBurst(burstX, burstY, palette, withSound);
          }
        }
        continue;
      }

      if (p.type === "fw-streak") {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.maxTrail) p.trail.shift();

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
          fxParticles.splice(i, 1);
          continue;
        }

        const twinkle = p.twinkle ? (0.65 + 0.35 * Math.sin(p.life * 28 + p.phase)) : 1;
        const alpha = Math.max(0, Math.min(1, p.life * twinkle));

        if (p.trail.length >= 2) {
          fCtx.save();
          fCtx.globalAlpha = alpha * 0.88;
          fCtx.strokeStyle = p.color;
          fCtx.lineWidth = p.size;
          fCtx.lineCap = "round";
          fCtx.shadowColor = p.color;
          fCtx.shadowBlur = 12;
          fCtx.beginPath();
          fCtx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            fCtx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          fCtx.lineTo(p.x, p.y);
          fCtx.stroke();

          // Luminous warm-white tip core
          fCtx.globalAlpha = alpha;
          fCtx.fillStyle = "#fffaf0";
          fCtx.beginPath();
          fCtx.arc(p.x, p.y, Math.max(1.1, p.size * 0.55), 0, Math.PI * 2);
          fCtx.fill();
          fCtx.restore();
        }
        continue;
      }

      if (p.type === "fw-flash") {
        p.radius += (p.maxRadius - p.radius) * 0.22;
        p.life -= p.decay;
        if (p.life <= 0) {
          fxParticles.splice(i, 1);
          continue;
        }
        const grad = fCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        grad.addColorStop(0, `rgba(255, 250, 232, ${(p.life * 0.65).toFixed(3)})`);
        grad.addColorStop(0.45, p.glowColor.replace("ALPHA", (p.life * 0.26).toFixed(3)));
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        fCtx.save();
        fCtx.fillStyle = grad;
        fCtx.beginPath();
        fCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        fCtx.fill();
        fCtx.restore();
        continue;
      }

      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      if (p.swayAmp) {
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
      } else {
        p.x += p.vx;
      }
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > vh + 40) {
        fxParticles.splice(i, 1);
        continue;
      }

      if (p.type === "heart") {
        drawHeart(fCtx, p.x, p.y, p.size * 1.35, p.color, p.life);
      } else if (p.type === "confetti") {
        p.rot += p.vRot;
        fCtx.save();
        fCtx.globalAlpha = Math.min(1, p.life * 1.15);
        fCtx.translate(p.x, p.y);
        fCtx.rotate(p.rot);
        fCtx.scale(1, Math.cos(p.rot * 1.4));
        fCtx.fillStyle = p.color;
        fCtx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.62);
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

        // Keep the closed card visible briefly (~1.15s) before smoothly opening, or open smoothly on tap
        let cardOpened = false;
        let autoOpenTimer = null;
        const triggerSurpriseCardOpen = () => {
          if (cardOpened) return;
          cardOpened = true;
          if (autoOpenTimer) clearTimeout(autoOpenTimer);
          surpriseCardBook.classList.add("card-opened");
          setTimeout(() => launchConfetti(vw / 2, vh * 0.44, 55), 650);
          setTimeout(() => {
            if (cardToCakeBtn) cardToCakeBtn.classList.remove("hidden");
          }, 2100);
        };
        surpriseCardBook.addEventListener("click", triggerSurpriseCardOpen, { once: true });
        autoOpenTimer = setTimeout(triggerSurpriseCardOpen, 1150);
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
    // Keep page completely stable — no automatic scroll when text & buttons appear
  }

  let cakeAutoNextTimer = null;
  let cakeCelebrationTimers = [];
  const cakeCardEl = document.getElementById("cakeCard");
  const cakeKnifeCursor = document.getElementById("cakeKnifeCursor");

  function clearCakeCelebrationTimers() {
    if (cakeAutoNextTimer) {
      clearTimeout(cakeAutoNextTimer);
      cakeAutoNextTimer = null;
    }
    cakeCelebrationTimers.forEach((t) => clearTimeout(t));
    cakeCelebrationTimers = [];
  }

  function emitGoldenCakeSparkles(cx, cy, count = 16) {
    const goldPalette = ["#ffe8a6", "#f7c96e", "#fff6d8", "#f3b384"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 14 + Math.random() * 58;
      const speed = 0.35 + Math.random() * 1.1;
      fxParticles.push({
        type: "spark",
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius * 0.72,
        vx: Math.cos(angle) * speed * 0.5,
        vy: Math.sin(angle) * speed * 0.4,
        gravity: 0.008,
        drag: 0.97,
        size: 1.8 + Math.random() * 2.1,
        color: goldPalette[Math.floor(Math.random() * goldPalette.length)],
        life: 0.95,
        decay: 0.018 + Math.random() * 0.012
      });
    }
  }

  // Luxury Pink, Rose-Gold, Champagne-Gold & Soft White Celebration Palette
  const CAKE_LUX_PALETTE = ["#ff98be", "#e7a4a8", "#f5d38c", "#fff8f4", "#ffb9d3", "#e6bd74", "#d98ca0"];

  // Preloaded Cute Female Birthday Voice ("Happy Birthday, Amina! Yayyy!") + Subtle Firework SFX
  let cakeVoiceAudio = null;
  let cakeVoiceUnlocked = false;
  let cakeSfxCtx = null;
  let cakeMusicDuckTimer = null;

  function ensureCakeCelebrationAudio() {
    if (!cakeVoiceAudio) {
      cakeVoiceAudio = new Audio("cake-birthday-voice.mp3?v=20261229j");
      cakeVoiceAudio.preload = "auto";
      cakeVoiceAudio.playsInline = true;
      cakeVoiceAudio.volume = 0.94;
    }
    if (!cakeSfxCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try { cakeSfxCtx = new AudioCtx(); } catch (_) {}
      }
    }
  }

  function unlockCakeCelebrationAudio() {
    ensureCakeCelebrationAudio();
    if (cakeSfxCtx && cakeSfxCtx.state === "suspended") {
      cakeSfxCtx.resume().catch(() => {});
    }
    if (cakeVoiceAudio && !cakeVoiceUnlocked) {
      cakeVoiceUnlocked = true;
      try {
        const prevVol = cakeVoiceAudio.volume;
        cakeVoiceAudio.volume = 0;
        const p = cakeVoiceAudio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            cakeVoiceAudio.pause();
            cakeVoiceAudio.currentTime = 0;
            cakeVoiceAudio.volume = prevVol;
          }).catch(() => {
            cakeVoiceUnlocked = false;
            cakeVoiceAudio.volume = prevVol;
          });
        } else {
          cakeVoiceAudio.pause();
          cakeVoiceAudio.currentTime = 0;
          cakeVoiceAudio.volume = prevVol;
        }
      } catch (_) {
        cakeVoiceUnlocked = false;
      }
    }
  }

  function playCakeBirthdayVoice() {
    ensureCakeCelebrationAudio();
    if (!cakeVoiceAudio) return;

    // Gently duck background music while the birthday voice speaks, then restore smoothly
    let prevYtVol = null;
    if (ytPlayer && ytReady && !isMuted && typeof ytPlayer.getVolume === "function" && typeof ytPlayer.setVolume === "function") {
      try {
        prevYtVol = ytPlayer.getVolume();
        if (prevYtVol > 26) ytPlayer.setVolume(22);
      } catch (_) {}
    }

    clearTimeout(cakeMusicDuckTimer);
    const restoreBgMusic = () => {
      if (prevYtVol !== null && ytPlayer && ytReady && !isMuted && typeof ytPlayer.setVolume === "function") {
        try { ytPlayer.setVolume(prevYtVol); } catch (_) {}
      }
    };

    try {
      cakeVoiceAudio.pause();
      cakeVoiceAudio.currentTime = 0;
      cakeVoiceAudio.volume = 0.94;
      cakeVoiceAudio.onended = restoreBgMusic;
      const playPromise = cakeVoiceAudio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => restoreBgMusic());
      }
      cakeMusicDuckTimer = setTimeout(restoreBgMusic, 3800);
    } catch (_) {
      restoreBgMusic();
    }
  }

  function playSubtleFireworkSfx(isHeart = false) {
    if (isMuted) return;
    ensureCakeCelebrationAudio();
    if (!cakeSfxCtx) return;
    if (cakeSfxCtx.state === "suspended") {
      cakeSfxCtx.resume().catch(() => {});
    }

    try {
      const now = cakeSfxCtx.currentTime;

      // 1. Soft, warm distant firework bloom (low-pass filtered airy pop)
      const dur = isHeart ? 0.38 : 0.30;
      const bufferSize = Math.floor(cakeSfxCtx.sampleRate * dur);
      const noiseBuf = cakeSfxCtx.createBuffer(1, bufferSize, cakeSfxCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.pow(1 - i / bufferSize, 2.6);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const noiseSrc = cakeSfxCtx.createBufferSource();
      noiseSrc.buffer = noiseBuf;

      const filter = cakeSfxCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(isHeart ? 1150 : 920, now);
      filter.Q.setValueAtTime(0.85, now);

      const noiseGain = cakeSfxCtx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.exponentialRampToValueAtTime(isHeart ? 0.085 : 0.068, now + 0.025);
      noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      noiseSrc.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(cakeSfxCtx.destination);
      noiseSrc.start(now);

      // 2. Delicate champagne-gold sparkle chime synchronized with burst
      const notes = isHeart ? [1046.5, 1318.5, 1568.0, 2093.0] : [1174.7, 1568.0];
      notes.forEach((freq, idx) => {
        const osc = cakeSfxCtx.createOscillator();
        const gain = cakeSfxCtx.createGain();
        osc.type = "sine";
        const t0 = now + idx * 0.045;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0008, t0);
        gain.gain.exponentialRampToValueAtTime(isHeart ? 0.036 : 0.026, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0005, t0 + (isHeart ? 0.65 : 0.42));
        osc.connect(gain);
        gain.connect(cakeSfxCtx.destination);
        osc.start(t0);
        osc.stop(t0 + (isHeart ? 0.68 : 0.45));
      });
    } catch (_) {}
  }

  function launchSoftFallingConfetti(count = 42) {
    const mobileScale = vw < 520 ? 0.72 : 1;
    const total = Math.max(14, Math.round(count * mobileScale));
    for (let i = 0; i < total; i++) {
      const isHeart = i % 3 === 0;
      fxParticles.push({
        type: isHeart ? "heart" : "confetti",
        x: vw * (0.04 + Math.random() * 0.92),
        y: -14 - Math.random() * 110,
        vx: (Math.random() - 0.5) * 0.55,
        vy: 0.78 + Math.random() * 1.25,
        gravity: 0.017,
        drag: 0.994,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.038 + Math.random() * 0.035,
        swayAmp: 0.48 + Math.random() * 0.62,
        size: isHeart ? (5.2 + Math.random() * 3.8) : (4.2 + Math.random() * 3.8),
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.11,
        color: CAKE_LUX_PALETTE[Math.floor(Math.random() * CAKE_LUX_PALETTE.length)],
        life: 1.32,
        decay: 0.0038 + Math.random() * 0.0026
      });
    }
  }

  function launchFloatingHeartConfetti(count = 24) {
    const mobileScale = vw < 520 ? 0.75 : 1;
    const total = Math.max(10, Math.round(count * mobileScale));
    const heartColors = ["#ff98be", "#ffb8d2", "#e8a5aa", "#f5d38c", "#fff8f4"];
    for (let i = 0; i < total; i++) {
      fxParticles.push({
        type: "heart",
        x: vw * (0.08 + Math.random() * 0.84),
        y: vh * (0.58 + Math.random() * 0.34),
        vx: (Math.random() - 0.5) * 0.5,
        vy: -(0.75 + Math.random() * 1.25),
        gravity: -0.004,
        drag: 0.995,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.035 + Math.random() * 0.03,
        swayAmp: 0.55 + Math.random() * 0.6,
        size: 5.5 + Math.random() * 4.5,
        color: heartColors[i % heartColors.length],
        life: 1.18,
        decay: 0.0046 + Math.random() * 0.0032
      });
    }
  }

  function spawnHeartFireworkBurst(x, y, palette, withSound = false) {
    if (withSound) playSubtleFireworkSfx(true);

    // Warm rose-gold & champagne bloom flash
    fxParticles.push({
      type: "fw-flash",
      x,
      y,
      radius: 10,
      maxRadius: vw < 520 ? 84 : 108,
      glowColor: "rgba(255, 194, 216, ALPHA)",
      life: 0.96,
      decay: 0.042
    });

    // Parametric romantic heart silhouette
    const heartPoints = vw < 520 ? 34 : 44;
    const scale = vw < 520 ? 0.24 : 0.30;
    for (let i = 0; i < heartPoints; i++) {
      const t = (Math.PI * 2 * i) / heartPoints;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      fxParticles.push({
        type: "fw-streak",
        x,
        y,
        vx: hx * scale + (Math.random() - 0.5) * 0.16,
        vy: hy * scale + (Math.random() - 0.5) * 0.16,
        gravity: 0.022,
        drag: 0.964,
        size: 1.9 + Math.random() * 1.1,
        color: palette[i % palette.length],
        trail: [],
        maxTrail: 8,
        twinkle: true,
        phase: Math.random() * Math.PI * 2,
        life: 1.05,
        decay: 0.0092 + Math.random() * 0.0042
      });
    }

    // Inner sparkling champagne-gold & white stardust
    const sparkCount = vw < 520 ? 12 : 18;
    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.7 + Math.random() * 2.1;
      fxParticles.push({
        type: "spark",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.018,
        drag: 0.968,
        size: 1.6 + Math.random() * 1.8,
        color: i % 2 === 0 ? "#ffe7b0" : "#fffaf6",
        life: 0.98,
        decay: 0.012 + Math.random() * 0.008
      });
    }
  }

  function spawnRealisticFireworkBurst(x, y, palette, withSound = false) {
    if (withSound) playSubtleFireworkSfx(false);

    // Soft luminous bloom flash at burst center
    fxParticles.push({
      type: "fw-flash",
      x,
      y,
      radius: 8,
      maxRadius: vw < 520 ? 78 : 96,
      glowColor: "rgba(255, 224, 168, ALPHA)",
      life: 0.95,
      decay: 0.045
    });

    // Outer chrysanthemum luminous streaks
    const outerCount = vw < 520 ? 34 : 46;
    for (let i = 0; i < outerCount; i++) {
      const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.09;
      const speed = 2.4 + Math.random() * 3.1;
      fxParticles.push({
        type: "fw-streak",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.030,
        drag: 0.966,
        size: 1.75 + Math.random() * 1.15,
        color: palette[i % palette.length],
        trail: [],
        maxTrail: 8,
        twinkle: true,
        phase: Math.random() * Math.PI * 2,
        life: 1,
        decay: 0.0092 + Math.random() * 0.0046
      });
    }

    // Inner delicate champagne-gold & white shimmer ring
    const innerCount = vw < 520 ? 14 : 20;
    for (let i = 0; i < innerCount; i++) {
      const angle = (Math.PI * 2 * i) / innerCount + Math.random() * 0.12;
      const speed = 1.1 + Math.random() * 1.65;
      fxParticles.push({
        type: "fw-streak",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.028,
        drag: 0.958,
        size: 1.35,
        color: i % 2 === 0 ? "#ffe7b0" : "#fffaf6",
        trail: [],
        maxTrail: 5,
        twinkle: true,
        phase: Math.random() * Math.PI * 2,
        life: 0.95,
        decay: 0.011 + Math.random() * 0.0055
      });
    }
  }

  function launchRealisticSkyFirework(targetX, targetY, palette, shape = "circle", withSound = false) {
    const startX = targetX + (Math.random() - 0.5) * 38;
    const startY = Math.min(vh * 0.72, targetY + 175);
    fxParticles.push({
      type: "fw-rocket",
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      targetY,
      vx: (targetX - startX) / 22,
      vy: -10.4,
      gravity: 0.24,
      palette,
      shape,
      withSound
    });
  }

  function launchRomanticFireworkBurst(x, y, palette) {
    spawnRealisticFireworkBurst(x, y, palette, false);
  }

  function triggerCakeCelebrationShow() {
    clearCakeCelebrationTimers();
    if (cakeCardEl) cakeCardEl.classList.add("cake-celebrating");

    // 1. Play cute, joyful female birthday voice ("Happy Birthday, Amina! Yayyy!")
    playCakeBirthdayVoice();

    // 2. Immediate floating heart confetti + soft blush/champagne confetti
    launchFloatingHeartConfetti(22);
    launchSoftFallingConfetti(38);

    // 3. Cinematic ~4.5–5.5s pink, rose-gold, champagne-gold & soft white fireworks (with 3 heart fireworks)
    const skyBursts = [
      { delay: 40,   x: vw * 0.22, y: vh * 0.20, shape: "circle", colors: ["#f5d38c", "#ff98be", "#fff8f4"] },
      { delay: 520,  x: vw * 0.78, y: vh * 0.18, shape: "circle", colors: ["#e7a4a8", "#fff9f5", "#ffe4a8"] },
      { delay: 1050, x: vw * 0.50, y: vh * 0.17, shape: "heart",  colors: ["#ff94ba", "#f5d38c", "#fff8f4", "#e7a4a8"] },
      { delay: 1680, x: vw * 0.27, y: vh * 0.25, shape: "heart",  colors: ["#ffb3cf", "#fff8f4", "#e8a5aa"] },
      { delay: 2320, x: vw * 0.74, y: vh * 0.23, shape: "circle", colors: ["#f5d38c", "#e7a4a8", "#fff9f5"] },
      { delay: 3020, x: vw * 0.62, y: vh * 0.18, shape: "heart",  colors: ["#ff98be", "#ffe4a8", "#fff8f4"] },
      { delay: 3680, x: vw * 0.38, y: vh * 0.19, shape: "circle", colors: ["#ffe4a8", "#ffb8d0", "#fff9f5"] }
    ];

    skyBursts.forEach((fw) => {
      cakeCelebrationTimers.push(setTimeout(() => {
        launchRealisticSkyFirework(fw.x, fw.y, fw.colors, fw.shape, true);
      }, fw.delay));
    });

    // Mid-celebration floating heart confetti & sparkling shower
    cakeCelebrationTimers.push(setTimeout(() => {
      launchFloatingHeartConfetti(18);
      launchSoftFallingConfetti(26);
    }, 1850));

    cakeCelebrationTimers.push(setTimeout(() => {
      launchFloatingHeartConfetti(14);
    }, 3300));
  }

  function checkCeremonyComplete() {
    updateCakeStatusUI();
    if (cakeHasBeenCut && candlesBlownOut) {
      stopMicBlow();
      if (cakeInstruction) {
        cakeInstruction.textContent = "Happy Birthday Meri Jaan Amina! Tap Next whenever you're ready ❤️";
      }
      if (cakeCelebrationMsg) cakeCelebrationMsg.classList.add("show");
      triggerCakeCelebrationShow();

      // Smoothly reveal existing Next & Replay controls as the 4–5.5s celebration finishes (zero auto-scroll!)
      cakeCelebrationTimers.push(setTimeout(() => {
        showCakeNextControls();
      }, 4200));
    }
  }

  function extinguishSingleCandle(idx) {
    if (blownSet.has(idx) || !candleBtns[idx]) return;
    unlockCakeCelebrationAudio();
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
      const stageRect = cakeStage.getBoundingClientRect();
      emitGoldenCakeSparkles(stageRect.left + stageRect.width / 2, stageRect.top + stageRect.height * 0.42, 36);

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

  function updateKnifePosition(clientX, clientY, progressRatio) {
    if (!cakeKnifeCursor) return;
    const rect = cakeStage.getBoundingClientRect();
    const localX = Math.max(18, Math.min(rect.width - 18, clientX - rect.left));
    const localY = Math.max(24, Math.min(rect.height - 16, clientY - rect.top));
    const tilt = -22 + progressRatio * 14;
    cakeKnifeCursor.style.left = `${localX}px`;
    cakeKnifeCursor.style.top = `${localY}px`;
    cakeKnifeCursor.style.transform = `translate(-16%, -52%) rotate(${tilt.toFixed(1)}deg) scale(1)`;
  }

  function completeCakeCut() {
    if (cakeHasBeenCut) return;
    cakeHasBeenCut = true;
    isSlicingCake = false;
    cakeStage.style.setProperty("--cut-progress", "1");
    cakeStage.classList.remove("dragging");
    cakeStage.classList.add("cut");

    const rect = cakeStage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.52;

    if (sliceTrail) sliceTrail.style.width = "240px";
    emitGoldenCakeSparkles(cx, cy, 30);

    if (typeof playRomanticGiftChime === "function") {
      try { playRomanticGiftChime(); } catch (_) {}
    }

    if (!candlesBlownOut) {
      launchSoftFallingConfetti(40);
      spawnHeartFireworkBurst(vw * 0.32, vh * 0.23, ["#ff98be", "#f5d38c", "#fff8f4"], true);
      setTimeout(() => spawnRealisticFireworkBurst(vw * 0.70, vh * 0.22, ["#e7a4a8", "#ffe4a8", "#fff9f5"], true), 280);
      if (cakeInstruction) cakeInstruction.textContent = "Cake cut! Now blow or tap the glowing candles to make your wish 🕯️✨";
      updateCakeStatusUI();
    } else {
      checkCeremonyComplete();
    }
  }

  function beginSlice(clientX, clientY) {
    if (cakeHasBeenCut) return;
    unlockCakeCelebrationAudio();
    isSlicingCake = true;
    sliceStartX = clientX;
    sliceStartY = clientY;
    sliceMinX = clientX;
    sliceMaxX = clientX;
    cakeStage.style.setProperty("--cut-progress", "0");
    cakeStage.classList.add("dragging");
    updateKnifePosition(clientX, clientY, 0);
  }

  function moveSlice(clientX, clientY) {
    if (!isSlicingCake || cakeHasBeenCut) return;
    sliceMinX = Math.min(sliceMinX, clientX);
    sliceMaxX = Math.max(sliceMaxX, clientX);

    const horizSpan = sliceMaxX - sliceMinX;
    const totalDist = Math.hypot(clientX - sliceStartX, clientY - sliceStartY);
    const progressSpan = Math.max(horizSpan, totalDist * 0.88);
    const progressRatio = Math.max(0, Math.min(1, progressSpan / 62));

    cakeStage.style.setProperty("--cut-progress", progressRatio.toFixed(3));
    updateKnifePosition(clientX, clientY, progressRatio);

    if (sliceTrail) {
      sliceTrail.style.width = `${Math.min(240, progressSpan * 2.8)}px`;
    }

    const now = Date.now();
    if (now - lastSparkTime > 48 && progressSpan > 6) {
      lastSparkTime = now;
      emitGoldenCakeSparkles(clientX, clientY, 4);
    }

    // Smooth 62px finger swipe threshold for realistic, effortless iPhone cutting
    if (progressSpan >= 62) {
      completeCakeCut();
    }
  }

  function endSlice() {
    if (!isSlicingCake) return;
    isSlicingCake = false;
    cakeStage.classList.remove("dragging");
    if (!cakeHasBeenCut) {
      cakeStage.style.setProperty("--cut-progress", "0");
      if (sliceTrail) sliceTrail.style.width = "0px";
      if (cakeKnifeCursor) {
        cakeKnifeCursor.style.left = "";
        cakeKnifeCursor.style.top = "";
        cakeKnifeCursor.style.transform = "";
      }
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
      clearCakeCelebrationTimers();
      cakeStage.style.setProperty("--cut-progress", "0");
      cakeStage.classList.remove("dragging", "cut", "candles-out");
      if (cakeCardEl) cakeCardEl.classList.remove("cake-celebrating");
      if (cakeSection) cakeSection.classList.remove("cake-exiting");
      if (cakeKnifeCursor) {
        cakeKnifeCursor.style.left = "";
        cakeKnifeCursor.style.top = "";
        cakeKnifeCursor.style.transform = "";
      }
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
  // 6. A LITTLE ROSE DELIVERY — 3D THREE.JS + GSAP BOUQUET PRESENTATION
  // ========================================================================
  const bouquetInteractive = document.getElementById("bouquetInteractive");
  const bouquetRevealCard = document.getElementById("bouquetRevealCard");
  const giftInitialPrompt = document.getElementById("giftInitialPrompt");
  const petalShowerLayer = document.getElementById("petalShowerLayer");

  let roseDeliveryOpened = false;

  function spawnRosePetals(count = 18) {
    if (!petalShowerLayer) return;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const petal = document.createElement("span");
        petal.className = "falling-petal";
        petal.style.left = `${Math.random() * 100}%`;
        petal.style.setProperty("--drift", `${(Math.random() - 0.5) * 120}px`);
        petal.style.setProperty("--dur", `${3.8 + Math.random() * 2.8}s`);
        petal.style.setProperty("--rot", `${Math.random() * 360}deg`);
        petal.style.width = `${13 + Math.random() * 11}px`;
        petal.style.height = `${16 + Math.random() * 13}px`;
        petalShowerLayer.appendChild(petal);
        setTimeout(() => petal.remove(), 6800);
      }, i * 90);
    }
  }

  function playRomanticGiftChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const notes = [523.25, 659.25, 783.99, 987.77, 1318.51];
      const now = ctx.currentTime + 0.04;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.0001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.14 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 2.0);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 2.1);
      });
      setTimeout(() => { try { ctx.close(); } catch (e) {} }, 3400);
    } catch (e) {}
  }

  function stopKittenPerformance() {}

  function triggerRoseDelivery() {
    if (roseDeliveryOpened) return;
    roseDeliveryOpened = true;

    if (giftInitialPrompt) giftInitialPrompt.classList.add("hidden");
    if (bouquetInteractive) bouquetInteractive.classList.add("tapped");

    playRomanticGiftChime();

    if (typeof window.openRoseDelivery3D === "function") {
      window.openRoseDelivery3D(() => {
        spawnRosePetals(6);
        if (bouquetRevealCard) bouquetRevealCard.classList.add("revealed");
      });
    } else {
      spawnRosePetals(6);
      if (bouquetRevealCard) bouquetRevealCard.classList.add("revealed");
    }
  }

  if (bouquetInteractive) {
    bouquetInteractive.addEventListener("click", triggerRoseDelivery);
    bouquetInteractive.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerRoseDelivery();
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
    const showNav = activeLightboxList.length > 1;
    if (lightboxCounter) {
      lightboxCounter.textContent = showNav ? `${activeLightboxIndex + 1} / ${activeLightboxList.length}` : "";
      lightboxCounter.style.display = showNav ? "" : "none";
    }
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

  // Bind Holding Hands photo as its own standalone single-image lightbox (never mixed with other galleries)
  const promisePhotoCard = document.getElementById("promiseInteractive");
  if (promisePhotoCard) {
    const openPromiseOnly = () => {
      const src = promisePhotoCard.dataset.promiseSrc || "forever-promise.jpg";
      const caption = promisePhotoCard.dataset.promiseCaption || "No matter where life takes us, I’ll always hold your hand. ❤️";
      openGalleryLightbox([{ src, caption }], 0);
    };
    promisePhotoCard.addEventListener("click", openPromiseOnly);
    promisePhotoCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPromiseOnly();
      }
    });
  }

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

  // After Cake & Candles, smoothly transition to Red Rose Bouquet (after ~2.7s fireworks or on "Next →" tap)
  if (continueAfterCakeBtn) {
    let cakeNextLock = false;
    const goToRedRoses = () => {
      if (cakeNextLock) return;
      cakeNextLock = true;
      clearCakeCelebrationTimers();
      stopMicBlow();

      if (cakeSection) cakeSection.classList.add("cake-exiting");
      setTimeout(() => {
        if (cakeSection) {
          cakeSection.classList.add("cake-hidden");
          cakeSection.classList.remove("cake-exiting");
        }
        if (bouquetStage) {
          bouquetStage.classList.remove("bouquet-hidden");
          bouquetStage.classList.add("bouquet-visible");
          requestAnimationFrame(() => { if (typeof window.initRoseDelivery3D === "function") window.initRoseDelivery3D(); });
          bouquetStage.querySelectorAll(".reveal-up").forEach((el) => el.classList.add("in-view"));
        }
        launchConfetti(vw / 2, vh * 0.36, 45);
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => { cakeNextLock = false; }, 500);
      }, 520);
    };
    window.aminaGoToBouquetStage = goToRedRoses;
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


  // ========================================================================
  // HOLD MY HAND / FOREVER PROMISE INTERACTIVE SANCTUARY
  // ========================================================================
  (function initForeverPromiseSection() {
    const sanctuary = document.getElementById("promiseSanctuary");
    const vowBtn = document.getElementById("promiseVowBtn");
    const subnote = document.getElementById("promiseSubnote");
    if (!sanctuary || !vowBtn) return;

    const triggerPromiseGlow = () => {
      sanctuary.classList.remove("promised");
      void sanctuary.offsetWidth;
      sanctuary.classList.add("promised");

      vowBtn.classList.add("vow-sealed");
      vowBtn.setAttribute("aria-pressed", "true");
      const labelEl = vowBtn.querySelector(".promise-vow-label");
      const iconEl = vowBtn.querySelector(".promise-vow-icon");
      if (labelEl) labelEl.textContent = "Hand Held Forever";
      if (iconEl) iconEl.textContent = "❤️";
      if (subnote) subnote.textContent = "Always & forever — my heart is yours ❤️";

      if (typeof playRomanticGiftChime === "function") {
        try { playRomanticGiftChime(); } catch (_) {}
      }
    };

    vowBtn.addEventListener("click", triggerPromiseGlow);
  })();


  // ========================================================================
  // iPHONE SAFARI DYNAMIC THEME-COLOR & FULL-BLEED BAR SYNC
  // ========================================================================
  (function initSafariEdgeToEdgeSync() {
    const themeMeta = document.getElementById("safariThemeColor") || document.querySelector('meta[name="theme-color"]');
    const setSafariBarColor = (hex) => {
      if (themeMeta && themeMeta.getAttribute("content") !== hex) {
        themeMeta.setAttribute("content", hex);
      }
      if (document.documentElement.style.backgroundColor !== hex) {
        document.documentElement.style.backgroundColor = hex;
      }
    };

    const syncBarToActiveStage = () => {
      const envIntro = document.getElementById("cinematicEnvelopeIntro");
      const darkRoom = document.getElementById("darkRoomOverlay");
      const cardOverlay = document.getElementById("surpriseCardOverlay");

      if (envIntro && !envIntro.hidden && !envIntro.classList.contains("dismissed")) {
        setSafariBarColor("#1b050f");
      } else if (darkRoom && !darkRoom.hidden && !darkRoom.classList.contains("dismissed")) {
        setSafariBarColor(darkRoom.classList.contains("lights-on") ? "#2b0816" : "#090308");
      } else if (cardOverlay && !cardOverlay.hidden && !cardOverlay.classList.contains("dismissed")) {
        setSafariBarColor("#260713");
      } else {
        setSafariBarColor("#fdf1f5");
      }
    };

    syncBarToActiveStage();
    const obs = new MutationObserver(syncBarToActiveStage);
    ["cinematicEnvelopeIntro", "darkRoomOverlay", "surpriseCardOverlay", "cake", "bouquetStage", "secretGiftPage"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el, { attributes: true, attributeFilter: ["class", "hidden"] });
    });
  })();


  // ========================================================================
  // FULL-SCREEN INTERACTIVE SECRET GIFT SURPRISE EXPERIENCE
  // ========================================================================
  (function initSecretGiftExperience() {
    const entryBtn = document.getElementById("openSecretGiftBtn");
    const page = document.getElementById("secretGiftPage");
    if (!entryBtn || !page) return;

    // Easy-to-customize photo list for the Secret Gift romantic frame:
    // Replace or add your own photo filenames here anytime.
    const SECRET_GIFT_PHOTOS = [
      { src: "couple-1.jpg", caption: "Every moment with you is my favourite memory ❤️" },
      { src: "couple-2.jpg", caption: "My heart chose you — today, tomorrow & forever ✨" },
      { src: "couple-3.jpg", caption: "Together is my favourite place to be ❤️" },
      { src: "couple-4.jpg", caption: "Always my Queen, my peace, my home 👑❤️" }
    ];

    const scrollContainer = document.getElementById("secretGiftScroll");
    const backTopBtn = document.getElementById("secretGiftBackTopBtn");
    const returnBtn = document.getElementById("secretGiftReturnBtn");
    const replayBtn = document.getElementById("secretGiftReplayBtn");
    const giftBoxBtn = document.getElementById("secretGiftBoxBtn");
    const gift3d = document.getElementById("secretGift3d");
    const revealPanel = document.getElementById("secretGiftReveal");
    const ambientCanvas = document.getElementById("secretGiftAmbientCanvas");

    const photoViewport = document.getElementById("secretGiftPhotoViewport");
    const photoImg = document.getElementById("secretGiftPhotoImg");
    const photoCaption = document.getElementById("sgPhotoCaption");
    const photoDots = document.getElementById("sgPhotoDots");
    const photoPrevBtn = document.getElementById("sgPhotoPrev");
    const photoNextBtn = document.getElementById("sgPhotoNext");

    let isOpen = false;
    let isBoxOpened = false;
    let openRevealTimer = null;
    let closeHideTimer = null;
    let currentPhotoIdx = 0;
    let touchStartX = 0;

    // ----------------------------------------------------------------------
    // Dedicated Lightweight Ambient Canvas (Petals, Hearts & Golden Sparkles)
    // ----------------------------------------------------------------------
    const ctx = ambientCanvas ? ambientCanvas.getContext("2d") : null;
    let animId = null;
    let cw = 0;
    let ch = 0;
    let dpr = 1;
    let particles = [];
    let burstParticles = [];
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resizeAmbient() {
      if (!ambientCanvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      ambientCanvas.width = Math.floor(cw * dpr);
      ambientCanvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeAmbientParticle(randomY) {
      const r = Math.random();
      const type = r < 0.42 ? "petal" : r < 0.72 ? "sparkle" : "heart";
      return {
        type,
        x: Math.random() * (cw || window.innerWidth),
        y: randomY ? Math.random() * (ch || window.innerHeight) : (type === "petal" ? -24 : (ch || window.innerHeight) + 20),
        vx: (Math.random() - 0.5) * 0.42,
        vy: type === "petal" ? 0.38 + Math.random() * 0.55 : -(0.28 + Math.random() * 0.48),
        size: type === "petal" ? 6 + Math.random() * 6 : type === "heart" ? 7 + Math.random() * 6 : 2 + Math.random() * 2.8,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.018,
        swayAmp: 0.35 + Math.random() * 0.55,
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        alpha: type === "sparkle" ? 0.32 + Math.random() * 0.48 : 0.28 + Math.random() * 0.38
      };
    }

    function seedAmbient() {
      const count = cw < 520 ? 28 : 42;
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push(makeAmbientParticle(true));
      }
    }

    function triggerGiftOpenBurst() {
      if (!ctx || reduceMotion) return;
      const boxRect = giftBoxBtn ? giftBoxBtn.getBoundingClientRect() : null;
      const originX = boxRect ? boxRect.left + boxRect.width / 2 : cw * 0.5;
      const originY = boxRect ? boxRect.top + boxRect.height * 0.38 : ch * 0.44;

      for (let i = 0; i < 44; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.25;
        const speed = 1.6 + Math.random() * 4.2;
        const r = Math.random();
        burstParticles.push({
          type: r < 0.5 ? "sparkle" : r < 0.8 ? "petal" : "heart",
          x: originX + (Math.random() - 0.5) * 34,
          y: originY + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          gravity: 0.032 + Math.random() * 0.02,
          size: r < 0.5 ? 2.4 + Math.random() * 3.4 : 6.5 + Math.random() * 5.5,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.09,
          alpha: 0.95,
          decay: 0.009 + Math.random() * 0.008
        });
      }
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      const grad = ctx.createRadialGradient(-p.size * 0.2, -p.size * 0.2, 1, 0, 0, p.size * 1.1);
      grad.addColorStop(0, "#ffe4ec");
      grad.addColorStop(0.55, "#f3a8c0");
      grad.addColorStop(1, "#d97797");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.55, p.size * 0.72, p.size * 0.65, 0, p.size);
      ctx.bezierCurveTo(-p.size * 0.72, p.size * 0.65, -p.size * 0.85, -p.size * 0.55, 0, -p.size);
      ctx.fill();
      ctx.restore();
    }

    function drawHeart(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.sin(p.angle) * 0.25);
      ctx.globalAlpha = p.alpha;
      const s = p.size * 0.58;
      ctx.fillStyle = "#e688a8";
      ctx.beginPath();
      ctx.moveTo(0, s * 0.7);
      ctx.bezierCurveTo(-s * 1.4, -s * 0.25, -s * 0.7, -s * 1.4, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.7, -s * 1.4, s * 1.4, -s * 0.25, 0, s * 0.7);
      ctx.fill();
      ctx.restore();
    }

    function drawSparkle(p, tick) {
      ctx.save();
      ctx.translate(p.x, p.y);
      const twinkle = 0.6 + 0.4 * Math.sin(tick * 0.04 + (p.phase || 0));
      ctx.globalAlpha = Math.max(0, p.alpha * twinkle);
      const s = p.size;
      ctx.fillStyle = "#e8c27a";
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.7);
      ctx.quadraticCurveTo(s * 0.22, -s * 0.22, s * 1.7, 0);
      ctx.quadraticCurveTo(s * 0.22, s * 0.22, 0, s * 1.7);
      ctx.quadraticCurveTo(-s * 0.22, s * 0.22, -s * 1.7, 0);
      ctx.quadraticCurveTo(-s * 0.22, -s * 0.22, 0, -s * 1.7);
      ctx.fill();
      ctx.restore();
    }

    let tickCount = 0;
    function renderAmbient() {
      if (!isOpen || !ctx) {
        animId = null;
        return;
      }
      tickCount += 1;
      ctx.clearRect(0, 0, cw, ch);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(tickCount * p.swayFreq + p.phase) * p.swayAmp;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.type === "petal" && p.y > ch + 28) {
          particles[i] = makeAmbientParticle(false);
        } else if (p.type !== "petal" && p.y < -28) {
          particles[i] = makeAmbientParticle(false);
        } else if (p.x < -30) {
          p.x = cw + 24;
        } else if (p.x > cw + 30) {
          p.x = -24;
        }

        if (p.type === "petal") drawPetal(p);
        else if (p.type === "heart") drawHeart(p);
        else drawSparkle(p, tickCount);
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += b.gravity;
        b.vx *= 0.992;
        b.angle += b.spin;
        b.alpha -= b.decay;

        if (b.alpha <= 0.01) {
          burstParticles.splice(i, 1);
          continue;
        }
        if (b.type === "petal") drawPetal(b);
        else if (b.type === "heart") drawHeart(b);
        else drawSparkle(b, tickCount);
      }

      animId = requestAnimationFrame(renderAmbient);
    }

    function startAmbient() {
      if (!ctx || reduceMotion) return;
      resizeAmbient();
      if (!particles.length) seedAmbient();
      if (!animId) animId = requestAnimationFrame(renderAmbient);
    }

    function stopAmbient() {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    }

    window.addEventListener("resize", () => {
      if (isOpen) resizeAmbient();
    });

    // ----------------------------------------------------------------------
    // Romantic Photo Frame Gallery (Prev/Next, Dots, Swipe)
    // ----------------------------------------------------------------------
    function buildPhotoDots() {
      if (!photoDots) return;
      photoDots.innerHTML = "";
      SECRET_GIFT_PHOTOS.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "sg-photo-dot" + (idx === currentPhotoIdx ? " is-active" : "");
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-label", `Photo ${idx + 1}`);
        dot.setAttribute("aria-selected", idx === currentPhotoIdx ? "true" : "false");
        dot.addEventListener("click", () => showGiftPhoto(idx));
        photoDots.appendChild(dot);
      });
    }

    function showGiftPhoto(index, immediate = false) {
      if (!photoImg || !SECRET_GIFT_PHOTOS.length) return;
      currentPhotoIdx = (index + SECRET_GIFT_PHOTOS.length) % SECRET_GIFT_PHOTOS.length;
      const item = SECRET_GIFT_PHOTOS[currentPhotoIdx];

      const applyPhoto = () => {
        photoImg.src = item.src;
        photoImg.alt = item.caption || "Our cherished memory together";
        if (photoCaption) photoCaption.textContent = item.caption || "";
        photoImg.classList.remove("sg-photo-fading");
      };

      if (immediate) {
        applyPhoto();
      } else {
        photoImg.classList.add("sg-photo-fading");
        setTimeout(applyPhoto, 180);
      }

      if (photoDots) {
        Array.from(photoDots.children).forEach((dot, idx) => {
          const active = idx === currentPhotoIdx;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-selected", active ? "true" : "false");
        });
      }
    }

    if (photoPrevBtn) {
      photoPrevBtn.addEventListener("click", () => showGiftPhoto(currentPhotoIdx - 1));
    }
    if (photoNextBtn) {
      photoNextBtn.addEventListener("click", () => showGiftPhoto(currentPhotoIdx + 1));
    }
    if (photoViewport) {
      photoViewport.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      photoViewport.addEventListener("touchend", (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 40) {
          showGiftPhoto(dx < 0 ? currentPhotoIdx + 1 : currentPhotoIdx - 1);
        }
      }, { passive: true });
    }

    buildPhotoDots();
    showGiftPhoto(0, true);

    // ----------------------------------------------------------------------
    // Subtle Interactive 3D Pointer Tilt on Desktop
    // ----------------------------------------------------------------------
    if (giftBoxBtn && gift3d && !reduceMotion) {
      giftBoxBtn.addEventListener("pointermove", (e) => {
        if (isBoxOpened || e.pointerType === "touch") return;
        const rect = giftBoxBtn.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        gift3d.style.setProperty("--sg-tilt-x", `${(-16 - ny * 14).toFixed(1)}deg`);
        gift3d.style.setProperty("--sg-tilt-y", `${(-26 + nx * 24).toFixed(1)}deg`);
      });

      giftBoxBtn.addEventListener("pointerleave", () => {
        if (isBoxOpened) return;
        gift3d.style.setProperty("--sg-tilt-x", "-16deg");
        gift3d.style.setProperty("--sg-tilt-y", "-26deg");
      });
    }

    // ----------------------------------------------------------------------
    // Open / Replay Gift Box Sequence
    // ----------------------------------------------------------------------
    function openGiftBox() {
      if (isBoxOpened) return;
      isBoxOpened = true;
      page.classList.add("sg-opening");
      triggerGiftOpenBurst();

      if (giftBoxBtn) {
        giftBoxBtn.setAttribute("aria-label", "Your secret birthday gift is open");
      }

      clearTimeout(openRevealTimer);
      openRevealTimer = setTimeout(() => {
        page.classList.add("sg-opened");
        if (revealPanel) revealPanel.setAttribute("aria-hidden", "false");
        triggerGiftOpenBurst();
      }, 620);
    }

    function resetGiftBox() {
      clearTimeout(openRevealTimer);
      isBoxOpened = false;
      page.classList.remove("sg-opening", "sg-opened");
      if (revealPanel) revealPanel.setAttribute("aria-hidden", "true");
      if (giftBoxBtn) {
        giftBoxBtn.setAttribute("aria-label", "Tap to open your secret birthday gift");
      }
      if (scrollContainer) {
        scrollContainer.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    if (giftBoxBtn) {
      giftBoxBtn.addEventListener("click", openGiftBox);
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", resetGiftBox);
    }

    // ----------------------------------------------------------------------
    // Open & Close Full-Screen Secret Gift Page
    // ----------------------------------------------------------------------
    function openSecretGiftPage() {
      clearTimeout(closeHideTimer);
      isOpen = true;
      page.hidden = false;
      document.body.classList.add("secret-gift-open");
      entryBtn.setAttribute("aria-expanded", "true");

      if (scrollContainer) scrollContainer.scrollTop = 0;

      requestAnimationFrame(() => {
        page.classList.add("sg-visible");
        startAmbient();
      });
    }

    function closeSecretGiftPage() {
      if (!isOpen) return;
      isOpen = false;
      page.classList.remove("sg-visible");
      document.body.classList.remove("secret-gift-open");
      entryBtn.setAttribute("aria-expanded", "false");
      stopAmbient();

      clearTimeout(closeHideTimer);
      closeHideTimer = setTimeout(() => {
        page.hidden = true;
      }, 600);
    }

    entryBtn.addEventListener("click", openSecretGiftPage);
    if (backTopBtn) backTopBtn.addEventListener("click", closeSecretGiftPage);
    if (returnBtn) returnBtn.addEventListener("click", closeSecretGiftPage);

    document.addEventListener("keydown", (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") {
        closeSecretGiftPage();
      } else if (isBoxOpened && e.key === "ArrowLeft") {
        showGiftPhoto(currentPhotoIdx - 1);
      } else if (isBoxOpened && e.key === "ArrowRight") {
        showGiftPhoto(currentPhotoIdx + 1);
      }
    });
  })();

  initFairyLights();
})();
