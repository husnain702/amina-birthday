/* ==========================================================================
   AMINA'S 3D ROMANTIC BIRTHDAY WORLD — THREE.JS (WebGL) + GSAP + CSS 3D
   Activates smoothly right after the Red Roses Bouquet so the Opening Page,
   Turn On The Lights, Cake & Candles, Bouquet, and Ishqa Music stay untouched.
   Mobile-optimized (60fps iPhone/Android), passive touch, graceful 2D fallback.
   ========================================================================== */

(() => {
  "use strict";

  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let threeActive = false;
  let threeReady = false;
  let renderer = null;
  let scene = null;
  let camera = null;
  let heartsGroup = null;
  let petalsGroup = null;
  let dustPoints = null;
  let orbitLight = null;
  let rafId = null;

  // 3D Firework Bursts inside WebGL
  const fireworks3D = [];

  // Smooth camera & parallax targets
  const camTarget = { x: 0, y: 0 };
  const camCurrent = { x: 0, y: 0 };
  let scrollProgress = 0;
  let clock = null;

  // ------------------------------------------------------------------------
  // 1. HELPER: Check WebGL Availability Gracefully
  // ------------------------------------------------------------------------
  function hasWebGL() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (_) {
      return false;
    }
  }

  // Soft radial glow sprite texture for 3D stardust & 3D fireworks
  function createGlowTexture(innerColor, outerColor) {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.42, outerColor);
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  // Sculpted 3D Beveled Heart Geometry
  function createHeartGeometry() {
    const s = new THREE.Shape();
    s.moveTo(0, 0.35);
    s.bezierCurveTo(0, 0.72, -0.58, 0.78, -0.62, 0.25);
    s.bezierCurveTo(-0.66, -0.22, -0.15, -0.45, 0, -0.78);
    s.bezierCurveTo(0.15, -0.45, 0.66, -0.22, 0.62, 0.25);
    s.bezierCurveTo(0.58, 0.78, 0, 0.72, 0, 0.35);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.2,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08
    });
    geo.center();
    return geo;
  }

  // Organic Curved 3D Rose Petal Geometry
  function createPetalGeometry() {
    const geo = new THREE.PlaneGeometry(0.48, 0.64, 4, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const curveZ = -0.14 * (x * x * 3.5 + y * y * 1.8);
      const pinch = y < 0 ? 1 - Math.abs(y) * 0.65 : 1 - y * 0.25;
      pos.setX(i, x * Math.max(0.25, pinch));
      pos.setZ(i, curveZ);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // ------------------------------------------------------------------------
  // 2. INITIALIZE THREE.JS 3D ROMANTIC WORLD
  // ------------------------------------------------------------------------
  function initThreeWorld() {
    if (threeReady || typeof THREE === "undefined" || !hasWebGL() || prefersReducedMotion) return;
    const canvas = document.getElementById("threeBgCanvas");
    if (!canvas) return;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: "high-performance"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(0, 0, 14);

      clock = new THREE.Clock();

      // Soft Romantic Pink & Champagne-Gold Studio Lighting
      const ambient = new THREE.AmbientLight(0xfff1f5, 0.92);
      scene.add(ambient);

      const goldDir = new THREE.DirectionalLight(0xffdfb0, 1.35);
      goldDir.position.set(6, 9, 10);
      scene.add(goldDir);

      const roseRim = new THREE.DirectionalLight(0xff84aa, 0.85);
      roseRim.position.set(-7, -4, 6);
      scene.add(roseRim);

      orbitLight = new THREE.PointLight(0xffcf77, 1.4, 34);
      orbitLight.position.set(0, 4, 8);
      scene.add(orbitLight);

      // 3D Sculpted Floating Hearts
      heartsGroup = new THREE.Group();
      const heartGeo = createHeartGeometry();
      const heartMats = [
        new THREE.MeshStandardMaterial({ color: 0xe64974, roughness: 0.24, metalness: 0.35, emissive: 0x3a0716, emissiveIntensity: 0.22 }),
        new THREE.MeshStandardMaterial({ color: 0xf4a8c0, roughness: 0.26, metalness: 0.28, emissive: 0x3b1220, emissiveIntensity: 0.18 }),
        new THREE.MeshStandardMaterial({ color: 0xe6bc72, roughness: 0.2, metalness: 0.72, emissive: 0x3d2808, emissiveIntensity: 0.22 }),
        new THREE.MeshStandardMaterial({ color: 0xc91e46, roughness: 0.22, metalness: 0.4, emissive: 0x2e0410, emissiveIntensity: 0.25 })
      ];

      const heartCount = isMobile ? 16 : 24;
      for (let i = 0; i < heartCount; i++) {
        const mesh = new THREE.Mesh(heartGeo, heartMats[i % heartMats.length]);
        const spreadX = isMobile ? 13 : 20;
        mesh.position.set(
          (Math.random() - 0.5) * spreadX,
          (Math.random() - 0.5) * 18,
          -12 + Math.random() * 14
        );
        const sc = 0.42 + Math.random() * 0.52;
        mesh.scale.set(sc, sc, sc);
        mesh.rotation.set(
          (Math.random() - 0.5) * 0.5,
          Math.random() * Math.PI * 2,
          (Math.random() - 0.5) * 0.4
        );
        mesh.userData = {
          baseY: mesh.position.y,
          speedY: 0.14 + Math.random() * 0.24,
          rotSpeedY: (Math.random() - 0.5) * 0.75,
          bobAmp: 0.35 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2
        };
        heartsGroup.add(mesh);
      }
      scene.add(heartsGroup);

      // 3D Curved Floating Rose Petals
      petalsGroup = new THREE.Group();
      const petalGeo = createPetalGeometry();
      const petalMats = [
        new THREE.MeshStandardMaterial({ color: 0xd61e44, roughness: 0.45, metalness: 0.1, side: THREE.DoubleSide }),
        new THREE.MeshStandardMaterial({ color: 0xf27b9d, roughness: 0.48, metalness: 0.08, side: THREE.DoubleSide })
      ];
      const petalCount = isMobile ? 18 : 28;
      for (let i = 0; i < petalCount; i++) {
        const p = new THREE.Mesh(petalGeo, petalMats[i % petalMats.length]);
        p.position.set(
          (Math.random() - 0.5) * (isMobile ? 14 : 22),
          (Math.random() - 0.5) * 18,
          -10 + Math.random() * 13
        );
        const sc = 0.65 + Math.random() * 0.65;
        p.scale.set(sc, sc, sc);
        p.userData = {
          fallSpeed: 0.28 + Math.random() * 0.36,
          swayAmp: 0.4 + Math.random() * 0.6,
          rotX: 0.4 + Math.random() * 0.8,
          rotZ: (Math.random() - 0.5) * 0.9,
          phase: Math.random() * Math.PI * 2
        };
        petalsGroup.add(p);
      }
      scene.add(petalsGroup);

      // 3D Golden Stardust Particle Cloud
      const dustCount = isMobile ? 190 : 320;
      const dustGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(dustCount * 3);
      const colors = new Float32Array(dustCount * 3);
      const palette = [
        new THREE.Color(0xffe6a8),
        new THREE.Color(0xf7b2c7),
        new THREE.Color(0xffffff),
        new THREE.Color(0xe5ba6f)
      ];

      for (let i = 0; i < dustCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 26;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
        positions[i * 3 + 2] = -14 + Math.random() * 18;
        const c = palette[i % palette.length];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      dustGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const dustMat = new THREE.PointsMaterial({
        size: isMobile ? 0.32 : 0.36,
        map: createGlowTexture("rgba(255,252,235,1)", "rgba(255,212,148,0.45)"),
        vertexColors: true,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);

      window.addEventListener("resize", onResizeThree, { passive: true });
      window.addEventListener("scroll", onScrollThree, { passive: true });
      window.addEventListener("mousemove", onPointerMoveThree, { passive: true });
      window.addEventListener("touchmove", onTouchMoveThree, { passive: true });

      threeReady = true;
    } catch (_) {
      // Graceful 2D fallback if WebGL context creation fails
      threeReady = false;
    }
  }

  function onResizeThree() {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }

  function onScrollThree() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }

  function onPointerMoveThree(e) {
    camTarget.x = ((e.clientX / window.innerWidth) - 0.5) * 1.4;
    camTarget.y = -((e.clientY / window.innerHeight) - 0.5) * 0.9;
  }

  function onTouchMoveThree(e) {
    if (e.touches.length !== 1) return;
    camTarget.x = ((e.touches[0].clientX / window.innerWidth) - 0.5) * 1.1;
    camTarget.y = -((e.touches[0].clientY / window.innerHeight) - 0.5) * 0.7;
  }

  // ------------------------------------------------------------------------
  // 3. REAL 3D SPHERICAL WEBGL FIREWORK BURSTS (FOR FINALE & SEAL TAPS)
  // ------------------------------------------------------------------------
  let fwTexture = null;

  function launch3DFirework(x = (Math.random() - 0.5) * 9, y = 1 + Math.random() * 4.5, z = -3 + Math.random() * 5) {
    if (!threeReady || !scene || !threeActive) return;
    if (!fwTexture) {
      fwTexture = createGlowTexture("rgba(255,255,255,1)", "rgba(255,205,130,0.65)");
    }

    const count = isMobile ? 48 : 76;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const vels = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);

    const burstPalette = [
      new THREE.Color(0xffe194),
      new THREE.Color(0xff7ca8),
      new THREE.Color(0xffffff),
      new THREE.Color(0xffb8d0),
      new THREE.Color(0xe8b45c)
    ];
    const mainCol = burstPalette[Math.floor(Math.random() * burstPalette.length)];

    for (let i = 0; i < count; i++) {
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // Uniform 3D spherical explosion
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2.6 + Math.random() * 4.4;
      vels[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vels[i * 3 + 1] = Math.cos(phi) * speed;
      vels[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

      const c = Math.random() < 0.65 ? mainCol : new THREE.Color(0xfff5db);
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));

    const mat = new THREE.PointsMaterial({
      size: isMobile ? 0.42 : 0.48,
      map: fwTexture,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    fireworks3D.push({ mesh: pts, vels, life: 1.0 });
  }

  function renderThreeLoop() {
    if (!threeActive || !threeReady) return;
    rafId = requestAnimationFrame(renderThreeLoop);
    if (document.visibilityState !== "visible") return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Gentle cinematic camera drift + scroll depth parallax
    camCurrent.x += (camTarget.x - camCurrent.x) * 0.04;
    camCurrent.y += (camTarget.y - camCurrent.y) * 0.04;

    camera.position.x = camCurrent.x + Math.sin(t * 0.25) * 0.55;
    camera.position.y = camCurrent.y + Math.cos(t * 0.2) * 0.35 - scrollProgress * 2.4;
    camera.position.z = 14 - Math.sin(scrollProgress * Math.PI) * 1.4;
    camera.lookAt(0, -scrollProgress * 1.9, -2);

    // Orbit golden studio light
    if (orbitLight) {
      orbitLight.position.x = Math.sin(t * 0.5) * 8;
      orbitLight.position.y = 3 + Math.cos(t * 0.35) * 3;
    }

    // Animate 3D sculpted hearts
    if (heartsGroup) {
      for (const h of heartsGroup.children) {
        const d = h.userData;
        h.position.y += d.speedY * dt;
        h.position.x += Math.sin(t * 0.7 + d.phase) * 0.004;
        h.rotation.y += d.rotSpeedY * dt;
        h.rotation.z = Math.sin(t * 0.8 + d.phase) * 0.22;
        if (h.position.y > 10.5) h.position.y = -10.5;
      }
    }

    // Animate 3D curved rose petals
    if (petalsGroup) {
      for (const p of petalsGroup.children) {
        const d = p.userData;
        p.position.y -= d.fallSpeed * dt;
        p.position.x += Math.sin(t * 0.9 + d.phase) * d.swayAmp * dt;
        p.rotation.x += d.rotX * dt;
        p.rotation.z += d.rotZ * dt;
        if (p.position.y < -10.5) p.position.y = 10.5;
      }
    }

    // Gentle stardust rotation
    if (dustPoints) {
      dustPoints.rotation.y = t * 0.03;
      dustPoints.rotation.x = Math.sin(t * 0.06) * 0.06;
    }

    // Update 3D WebGL Fireworks
    for (let i = fireworks3D.length - 1; i >= 0; i--) {
      const fw = fireworks3D[i];
      fw.life -= dt * 0.68;
      if (fw.life <= 0) {
        scene.remove(fw.mesh);
        fw.mesh.geometry.dispose();
        fw.mesh.material.dispose();
        fireworks3D.splice(i, 1);
        continue;
      }
      const posAttr = fw.mesh.geometry.attributes.position;
      const arr = posAttr.array;
      for (let j = 0; j < fw.vels.length; j += 3) {
        fw.vels[j] *= 0.965;
        fw.vels[j + 1] = fw.vels[j + 1] * 0.965 - 1.9 * dt;
        fw.vels[j + 2] *= 0.965;
        arr[j] += fw.vels[j] * dt;
        arr[j + 1] += fw.vels[j + 1] * dt;
        arr[j + 2] += fw.vels[j + 2] * dt;
      }
      posAttr.needsUpdate = true;
      fw.mesh.material.opacity = Math.max(0, fw.life);
    }

    renderer.render(scene, camera);
  }

  function startThreeWorld() {
    initThreeWorld();
    const canvas = document.getElementById("threeBgCanvas");
    if (canvas && threeReady) {
      canvas.classList.add("active-3d");
    }
    if (threeReady && !threeActive) {
      threeActive = true;
      renderThreeLoop();
    }
  }

  // ------------------------------------------------------------------------
  // 4. INTERACTIVE CSS 3D TILT (PASSIVE TOUCH + MOUSE — NEVER BLOCKS SCROLL!)
  // ------------------------------------------------------------------------
  function attach3DTilt(el, maxDeg = 8) {
    if (!el || prefersReducedMotion) return;
    el.classList.add("tilt-3d-surface");

    function applyTilt(clientX, clientY) {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((clientX - rect.left) / rect.width) - 0.5;
      const ny = ((clientY - rect.top) / rect.height) - 0.5;
      const rotY = nx * maxDeg * 2;
      const rotX = -ny * maxDeg * 2;
      el.style.setProperty("--rx", `${rotX.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${rotY.toFixed(2)}deg`);
      el.style.setProperty("--glare-x", `${((nx + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${((ny + 0.5) * 100).toFixed(1)}%`);
    }

    function resetTilt() {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    }

    el.addEventListener("mousemove", (e) => applyTilt(e.clientX, e.clientY), { passive: true });
    el.addEventListener("mouseleave", resetTilt, { passive: true });
    el.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    el.addEventListener("touchend", resetTilt, { passive: true });
  }

  // ------------------------------------------------------------------------
  // 5. GSAP CINEMATIC 3D ANIMATIONS & SCROLL-LINKED REVEALS
  // ------------------------------------------------------------------------
  let gsapInitialized = false;

  function initGsap3DExperience() {
    if (gsapInitialized) return;
    gsapInitialized = true;

    // Interactive 3D tilt on Hero Cover, Memory Album Frame, Scrapbook Cards & Love Cards
    attach3DTilt(document.querySelector(".hero-cover-card"), 5);
    attach3DTilt(document.getElementById("portraitFrame"), 7);
    document.querySelectorAll(".scrapbook-card").forEach((c) => attach3DTilt(c, 7));
    document.querySelectorAll(".reason-card").forEach((c) => attach3DTilt(c, 5));

    // Tap golden heart seal -> also trigger a golden 3D WebGL burst!
    const heroSeal = document.getElementById("heroHeartSeal");
    if (heroSeal) {
      heroSeal.addEventListener("click", () => {
        launch3DFirework(0, 1.5, 2);
      });
    }

    // More Fireworks button -> launch layered 3D WebGL spherical fireworks!
    const fwBtn = document.getElementById("moreFireworksBtn");
    if (fwBtn) {
      fwBtn.addEventListener("click", () => {
        launch3DFirework(-3.2, 2.2, 1);
        setTimeout(() => launch3DFirework(3.2, 2.8, 0), 220);
        setTimeout(() => launch3DFirework(0, 3.6, 2.5), 440);
      });
    }

    // Subtle 3D fireworks when scrolling into #finale
    const finaleSec = document.getElementById("finale");
    let finale3DTimer = null;
    if (finaleSec && "IntersectionObserver" in window) {
      const fObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!finale3DTimer) {
                launch3DFirework(-2.5, 2.5, 1);
                setTimeout(() => launch3DFirework(2.5, 3, 0), 350);
                finale3DTimer = setInterval(() => {
                  if (document.visibilityState === "visible") launch3DFirework();
                }, 2200);
              }
            } else if (finale3DTimer) {
              clearInterval(finale3DTimer);
              finale3DTimer = null;
            }
          });
        },
        { threshold: 0.25 }
      );
      fObs.observe(finaleSec);
    }

    // GSAP Cinematic Reveals (gracefully skipped if CDN offline)
    if (typeof gsap === "undefined" || prefersReducedMotion) return;
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Cinematic 3D Hero Entrance
    gsap.fromTo(
      ".hero-cover-card",
      { opacity: 0, y: 36, rotateX: 12, scale: 0.94 },
      { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 1.05, ease: "power3.out" }
    );
    gsap.fromTo(
      ".hero-ornamental-frame",
      { opacity: 0, scale: 0.9, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: 0.95, delay: 0.22, ease: "back.out(1.4)" }
    );

    // 3D Photo Album Entrance + Smooth 3D Flip Crossfade on Thumbnail Switch
    const albumFrame = document.getElementById("portraitFrame");
    if (albumFrame && typeof ScrollTrigger !== "undefined") {
      gsap.fromTo(
        albumFrame,
        { opacity: 0, y: 48, rotateX: 14, scale: 0.93 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: { trigger: albumFrame, start: "top 85%", once: true }
        }
      );
    }

    document.querySelectorAll(".photo-thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const img = document.getElementById("featuredPhoto");
        if (!img) return;
        gsap.fromTo(
          img,
          { rotateY: -18, scale: 0.94 },
          { rotateY: 0, scale: 1, duration: 0.55, ease: "power2.out" }
        );
      });
    });

    // Smooth 3D Zoom Forward when Lightbox Opens
    const lightboxImg = document.getElementById("lightboxImg");
    const zoomTriggers = [
      document.getElementById("zoomPhotoBtn"),
      document.getElementById("featuredPhoto"),
      ...Array.from(document.querySelectorAll("[data-lightbox-src]"))
    ].filter(Boolean);

    zoomTriggers.forEach((el) => {
      el.addEventListener("click", () => {
        if (!lightboxImg) return;
        gsap.fromTo(
          lightboxImg,
          { opacity: 0, scale: 0.78, rotateX: 14 },
          { opacity: 1, scale: 1, rotateX: 0, duration: 0.52, ease: "back.out(1.35)" }
        );
      });
    });

    // 3D Floating Scrapbook Memory Cards Scroll Reveal
    if (typeof ScrollTrigger !== "undefined") {
      document.querySelectorAll(".scrapbook-card").forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 54, rotateX: 16, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.85,
            delay: (i % 2) * 0.12,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 86%", once: true }
          }
        );
      });

      // 3D Love Envelope Stage Entrance
      const envStage = document.getElementById("loveEnvelopeStage");
      if (envStage) {
        gsap.fromTo(
          envStage,
          { opacity: 0, y: 42, rotateX: 18, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: envStage, start: "top 86%", once: true }
          }
        );
      }

      // 3D Love Cards Staggered Depth Entrance
      document.querySelectorAll(".reason-card").forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 40, rotateX: 12 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.75,
            delay: (i % 2) * 0.1,
            ease: "power2.out",
            scrollTrigger: { trigger: card, start: "top 88%", once: true }
          }
        );
      });
    }

    // Trigger 3D WebGL heart burst when Love Envelope opens
    const loveEnv = document.getElementById("loveLetterEnvelope");
    if (loveEnv) {
      loveEnv.addEventListener("click", () => {
        launch3DFirework(0, 0.8, 2.5);
      }, { once: true });
    }
  }

  // ------------------------------------------------------------------------
  // 6. ACTIVATE 3D WORLD RIGHT WHEN USER CLICKS "Next →" AFTER RED ROSES
  // ------------------------------------------------------------------------
  const bouquetNextBtn = document.getElementById("bouquetNextStepBtn");
  if (bouquetNextBtn) {
    bouquetNextBtn.addEventListener("click", () => {
      document.body.classList.add("world-3d-active");
      startThreeWorld();
      setTimeout(() => {
        initGsap3DExperience();
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
      }, 120);
    });
  }
})();
