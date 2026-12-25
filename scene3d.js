/* ==========================================================================
   AMINA'S REAL 3D ROMANTIC BIRTHDAY WORLD
   Libraries: Three.js (r128 WebGL) + GSAP (3.12.5) + ScrollTrigger + CSS 3D
   Scenes:
     1. #threeBgCanvas      - Full-viewport 3D hearts, curved petals & golden stardust
     2. #heroThreeCanvas    - Interactive 3D ruby-rose heart + rotating gold rings (touch-spin!)
     3. #album3DStage       - GSAP-powered 3D Coverflow Memory Album for Amina's 5 real photos
     4. #loveStory          - GSAP ScrollTrigger 3D floating scrapbook cards (4 couple photos)
     5. #loveLetterEnvelope - GSAP 3D timeline envelope flap opening & letter slide-out
     6. #threeFinaleCanvas  - Dedicated Three.js 3D spherical fireworks & starry depth sky
   Optimized for iPhone/Android (visibility-paused WebGL loops, passive touch, 2D fallback).
   ========================================================================== */

(() => {
  "use strict";

  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768;
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let initialized = false;
  let webglAvailable = false;

  // Shared 3D helpers
  function checkWebGL() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (_) {
      return false;
    }
  }

  function makeGlowTexture(inner, outer) {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    g.addColorStop(0, inner);
    g.addColorStop(0.4, outer);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeBeveledHeartGeometry(scale = 1) {
    const s = new THREE.Shape();
    s.moveTo(0, 0.35 * scale);
    s.bezierCurveTo(0, 0.72 * scale, -0.58 * scale, 0.78 * scale, -0.62 * scale, 0.25 * scale);
    s.bezierCurveTo(-0.66 * scale, -0.22 * scale, -0.15 * scale, -0.45 * scale, 0, -0.78 * scale);
    s.bezierCurveTo(0.15 * scale, -0.45 * scale, 0.66 * scale, -0.22 * scale, 0.62 * scale, 0.25 * scale);
    s.bezierCurveTo(0.58 * scale, 0.78 * scale, 0, 0.72 * scale, 0, 0.35 * scale);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.24 * scale,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.09 * scale,
      bevelThickness: 0.09 * scale
    });
    geo.center();
    return geo;
  }

  function makeCurvedPetalGeometry() {
    const geo = new THREE.PlaneGeometry(0.52, 0.68, 4, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const curveZ = -0.16 * (x * x * 3.4 + y * y * 1.8);
      const pinch = y < 0 ? 1 - Math.abs(y) * 0.65 : 1 - y * 0.25;
      pos.setX(i, x * Math.max(0.25, pinch));
      pos.setZ(i, curveZ);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // ========================================================================
  // SCENE 1: FULL-VIEWPORT 3D ROMANTIC WORLD (#threeBgCanvas)
  // ========================================================================
  function initWorldThree() {
    const canvas = document.getElementById("threeBgCanvas");
    if (!canvas || !webglAvailable) return;

    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: "high-performance"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(window.innerWidth, window.innerHeight, false);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(0, 0, 14);

      const clock = new THREE.Clock();

      // Studio Pink & Champagne-Gold Lighting
      scene.add(new THREE.AmbientLight(0xfff1f5, 0.95));
      const goldKey = new THREE.DirectionalLight(0xffdfb0, 1.45);
      goldKey.position.set(6, 9, 10);
      scene.add(goldKey);
      const roseRim = new THREE.DirectionalLight(0xff7ca6, 0.9);
      roseRim.position.set(-8, -4, 6);
      scene.add(roseRim);
      const orbitLight = new THREE.PointLight(0xffd27a, 1.5, 36);
      orbitLight.position.set(0, 4, 8);
      scene.add(orbitLight);

      // Floating 3D Extruded Beveled Hearts
      const heartsGroup = new THREE.Group();
      const heartGeo = makeBeveledHeartGeometry(1);
      const heartMats = [
        new THREE.MeshStandardMaterial({ color: 0xe63963, roughness: 0.22, metalness: 0.38, emissive: 0x3a0716, emissiveIntensity: 0.25 }),
        new THREE.MeshStandardMaterial({ color: 0xf4a2bc, roughness: 0.24, metalness: 0.3, emissive: 0x3b1220, emissiveIntensity: 0.18 }),
        new THREE.MeshStandardMaterial({ color: 0xe6bc72, roughness: 0.18, metalness: 0.78, emissive: 0x3d2808, emissiveIntensity: 0.24 })
      ];
      const heartCount = isMobile ? 16 : 24;
      for (let i = 0; i < heartCount; i++) {
        const m = new THREE.Mesh(heartGeo, heartMats[i % heartMats.length]);
        const side = i % 2 === 0 ? -1 : 1;
        const xSpread = isMobile ? 3.5 + Math.random() * 4.5 : 4.5 + Math.random() * 6.5;
        m.position.set(side * xSpread, (Math.random() - 0.5) * 18, -10 + Math.random() * 13);
        const sc = 0.45 + Math.random() * 0.55;
        m.scale.set(sc, sc, sc);
        m.rotation.set((Math.random() - 0.5) * 0.4, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.4);
        m.userData = {
          speedY: 0.18 + Math.random() * 0.28,
          rotSpeedY: (Math.random() - 0.5) * 0.85,
          phase: Math.random() * Math.PI * 2
        };
        heartsGroup.add(m);
      }
      scene.add(heartsGroup);

      // Floating 3D Curved Rose Petals
      const petalsGroup = new THREE.Group();
      const petalGeo = makeCurvedPetalGeometry();
      const petalMats = [
        new THREE.MeshStandardMaterial({ color: 0xd61e44, roughness: 0.42, metalness: 0.12, side: THREE.DoubleSide }),
        new THREE.MeshStandardMaterial({ color: 0xf27b9d, roughness: 0.45, metalness: 0.1, side: THREE.DoubleSide })
      ];
      const petalCount = isMobile ? 18 : 28;
      for (let i = 0; i < petalCount; i++) {
        const p = new THREE.Mesh(petalGeo, petalMats[i % petalMats.length]);
        p.position.set((Math.random() - 0.5) * (isMobile ? 14 : 22), (Math.random() - 0.5) * 18, -9 + Math.random() * 12);
        const sc = 0.7 + Math.random() * 0.65;
        p.scale.set(sc, sc, sc);
        p.userData = {
          fallSpeed: 0.3 + Math.random() * 0.4,
          swayAmp: 0.45 + Math.random() * 0.55,
          rotX: 0.45 + Math.random() * 0.85,
          rotZ: (Math.random() - 0.5) * 0.9,
          phase: Math.random() * Math.PI * 2
        };
        petalsGroup.add(p);
      }
      scene.add(petalsGroup);

      // 3D Golden Stardust Field
      const dustCount = isMobile ? 180 : 300;
      const dustGeo = new THREE.BufferGeometry();
      const posArr = new Float32Array(dustCount * 3);
      const colArr = new Float32Array(dustCount * 3);
      const cols = [new THREE.Color(0xffe6a8), new THREE.Color(0xf7b2c7), new THREE.Color(0xffffff), new THREE.Color(0xe5ba6f)];
      for (let i = 0; i < dustCount; i++) {
        posArr[i * 3] = (Math.random() - 0.5) * 26;
        posArr[i * 3 + 1] = (Math.random() - 0.5) * 22;
        posArr[i * 3 + 2] = -13 + Math.random() * 17;
        const c = cols[i % cols.length];
        colArr[i * 3] = c.r;
        colArr[i * 3 + 1] = c.g;
        colArr[i * 3 + 2] = c.b;
      }
      dustGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
      dustGeo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
      const dustPoints = new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({
          size: isMobile ? 0.34 : 0.38,
          map: makeGlowTexture("rgba(255,252,235,1)", "rgba(255,212,148,0.48)"),
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      scene.add(dustPoints);

      const camTarget = { x: 0, y: 0 };
      const camCur = { x: 0, y: 0 };
      let scrollProg = 0;

      window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        renderer.setSize(window.innerWidth, window.innerHeight, false);
      }, { passive: true });

      window.addEventListener("scroll", () => {
        const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollProg = Math.min(1, Math.max(0, window.scrollY / maxS));
      }, { passive: true });

      window.addEventListener("mousemove", (e) => {
        camTarget.x = ((e.clientX / window.innerWidth) - 0.5) * 1.6;
        camTarget.y = -((e.clientY / window.innerHeight) - 0.5) * 1.0;
      }, { passive: true });

      canvas.classList.add("active-3d");

      function tick() {
        requestAnimationFrame(tick);
        if (document.visibilityState !== "visible") return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        camCur.x += (camTarget.x - camCur.x) * 0.045;
        camCur.y += (camTarget.y - camCur.y) * 0.045;

        camera.position.x = camCur.x + Math.sin(t * 0.28) * 0.65;
        camera.position.y = camCur.y + Math.cos(t * 0.22) * 0.4 - scrollProg * 3.0;
        camera.position.z = 14 - Math.sin(scrollProg * Math.PI) * 1.8;
        camera.lookAt(0, -scrollProg * 2.4, -2);

        orbitLight.position.x = Math.sin(t * 0.55) * 9;
        orbitLight.position.y = 3 + Math.cos(t * 0.38) * 3.5;

        for (const h of heartsGroup.children) {
          const d = h.userData;
          h.position.y += d.speedY * dt;
          h.rotation.y += d.rotSpeedY * dt;
          h.rotation.z = Math.sin(t * 0.8 + d.phase) * 0.24;
          if (h.position.y > 10.5) h.position.y = -10.5;
        }

        for (const p of petalsGroup.children) {
          const d = p.userData;
          p.position.y -= d.fallSpeed * dt;
          p.position.x += Math.sin(t * 0.9 + d.phase) * d.swayAmp * dt;
          p.rotation.x += d.rotX * dt;
          p.rotation.z += d.rotZ * dt;
          if (p.position.y < -10.5) p.position.y = 10.5;
        }

        dustPoints.rotation.y = t * 0.035;
        renderer.render(scene, camera);
      }
      tick();
    } catch (_) {}
  }

  // ========================================================================
  // SCENE 2: INTERACTIVE 3D HERO CENTERPIECE (#heroThreeCanvas)
  // Sculpted Ruby-Rose 3D Heart + Counter-Rotating Gold Rings + Orbiting Gems
  // Drag / Touch to spin 360 degrees in real time!
  // ========================================================================
  function initHeroCenterpieceThree() {
    const canvas = document.getElementById("heroThreeCanvas");
    if (!canvas || !webglAvailable) return;

    try {
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
      camera.position.set(0, 0.1, 5.4);

      function sizeHeroCanvas() {
        const w = canvas.clientWidth || 260;
        const h = canvas.clientHeight || 190;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
      sizeHeroCanvas();
      window.addEventListener("resize", sizeHeroCanvas, { passive: true });

      // Rich Romantic Lighting
      scene.add(new THREE.AmbientLight(0xfff2f6, 0.85));
      const keyLight = new THREE.DirectionalLight(0xffe6b8, 1.8);
      keyLight.position.set(4, 5, 6);
      scene.add(keyLight);
      const pinkFill = new THREE.PointLight(0xff5c8a, 1.6, 16);
      pinkFill.position.set(-4, -2, 4);
      scene.add(pinkFill);
      const goldBack = new THREE.PointLight(0xffd27a, 1.5, 16);
      goldBack.position.set(3, -3, -3);
      scene.add(goldBack);

      const pivot = new THREE.Group();
      scene.add(pivot);

      // Center Sculpted 3D Crystal Ruby-Rose Heart
      const heartGeo = makeBeveledHeartGeometry(1.18);
      const heartMat = new THREE.MeshStandardMaterial({
        color: 0xd91c48,
        roughness: 0.16,
        metalness: 0.42,
        emissive: 0x4d0618,
        emissiveIntensity: 0.38
      });
      const heroHeart = new THREE.Mesh(heartGeo, heartMat);
      pivot.add(heroHeart);

      // Two Counter-Rotating Metallic Champagne-Gold Halo Rings
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf2c97d,
        roughness: 0.18,
        metalness: 0.88,
        emissive: 0x452c08,
        emissiveIntensity: 0.25
      });
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.042, 16, 64), goldMat);
      ring1.rotation.x = 1.15;
      ring1.rotation.y = 0.35;
      pivot.add(ring1);

      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.028, 14, 64), goldMat);
      ring2.rotation.x = -0.95;
      ring2.rotation.y = -0.45;
      pivot.add(ring2);

      // Orbiting 3D Golden Crystal Sparkles
      const gemGroup = new THREE.Group();
      const gemGeo = new THREE.OctahedronGeometry(0.11, 0);
      const gemMat = new THREE.MeshStandardMaterial({
        color: 0xfff0c4,
        roughness: 0.12,
        metalness: 0.85,
        emissive: 0xc98a2e,
        emissiveIntensity: 0.55
      });
      for (let i = 0; i < 10; i++) {
        const g = new THREE.Mesh(gemGeo, gemMat);
        const a = (Math.PI * 2 * i) / 10;
        const r = 1.6 + (i % 2) * 0.35;
        g.position.set(Math.cos(a) * r, Math.sin(a * 2) * 0.65, Math.sin(a) * r);
        gemGroup.add(g);
      }
      pivot.add(gemGroup);

      // Interactive Touch & Mouse 360-Degree Spin
      let dragging = false;
      let prevX = 0;
      let velY = 0.012;
      let rotX = 0;
      let inView = true;

      canvas.addEventListener("mousedown", (e) => { dragging = true; prevX = e.clientX; });
      window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - prevX;
        prevX = e.clientX;
        velY = dx * 0.012;
        pivot.rotation.y += dx * 0.014;
      }, { passive: true });
      window.addEventListener("mouseup", () => { dragging = false; });

      canvas.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) { dragging = true; prevX = e.touches[0].clientX; }
      }, { passive: true });
      canvas.addEventListener("touchmove", (e) => {
        if (!dragging || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - prevX;
        prevX = e.touches[0].clientX;
        velY = dx * 0.014;
        pivot.rotation.y += dx * 0.016;
      }, { passive: true });
      canvas.addEventListener("touchend", () => { dragging = false; }, { passive: true });

      // Tapping golden heart seal spins centerpiece with celebratory boost!
      const heroSeal = document.getElementById("heroHeartSeal");
      if (heroSeal) {
        heroSeal.addEventListener("click", () => { velY = 0.22; });
      }

      // Pause rendering when hero scrolled off screen (iPhone battery optimization)
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          inView = entries[0].isIntersecting;
        }, { threshold: 0.05 }).observe(canvas);
      }

      const clock = new THREE.Clock();
      function animateHero() {
        requestAnimationFrame(animateHero);
        if (!inView || document.visibilityState !== "visible") return;
        const t = clock.elapsedTime;

        if (!dragging) {
          velY += (0.011 - velY) * 0.04;
          pivot.rotation.y += velY;
        }
        rotX = Math.sin(t * 0.9) * 0.14;
        pivot.rotation.x = rotX;
        heroHeart.scale.setScalar(1 + Math.sin(t * 2.4) * 0.045);
        ring1.rotation.z = t * 0.48;
        ring2.rotation.z = -t * 0.36;
        gemGroup.rotation.y = -t * 0.52;

        renderer.render(scene, camera);
      }
      animateHero();
    } catch (_) {}
  }

  // ========================================================================
  // SCENE 3: DEDICATED 3D WEBGL FINALE FIREWORKS SKY (#threeFinaleCanvas)
  // Sits directly INSIDE #finale above the dark gradient background!
  // ========================================================================
  let triggerFinale3DBurst = null;

  function initFinaleThree() {
    const canvas = document.getElementById("threeFinaleCanvas");
    const finaleSec = document.getElementById("finale");
    if (!canvas || !finaleSec || !webglAvailable) return;

    try {
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 100);
      camera.position.set(0, 0, 14);

      function sizeFinale() {
        const w = finaleSec.clientWidth || window.innerWidth;
        const h = finaleSec.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
      sizeFinale();
      window.addEventListener("resize", sizeFinale, { passive: true });

      const sparkTex = makeGlowTexture("rgba(255,255,255,1)", "rgba(255,210,130,0.68)");

      // 3D Starfield Background inside Finale
      const starCount = isMobile ? 140 : 240;
      const starGeo = new THREE.BufferGeometry();
      const sPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        sPos[i * 3] = (Math.random() - 0.5) * 28;
        sPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
        sPos[i * 3 + 2] = -14 + Math.random() * 14;
      }
      starGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
      const stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          size: 0.28,
          map: sparkTex,
          color: 0xffe6b3,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      scene.add(stars);

      // 3D Spherical Fireworks Manager
      const bursts = [];
      const fwPalette = [0xffe08a, 0xff6b9d, 0xffffff, 0xffa8c8, 0xf2c166, 0xff4d79];

      function spawn3DBurst(x = (Math.random() - 0.5) * 11, y = -1 + Math.random() * 5.5, z = -4 + Math.random() * 6) {
        const count = isMobile ? 64 : 96;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const vels = new Float32Array(count * 3);
        const cols = new Float32Array(count * 3);

        const c1 = new THREE.Color(fwPalette[Math.floor(Math.random() * fwPalette.length)]);
        const c2 = new THREE.Color(0xfff5db);

        for (let i = 0; i < count; i++) {
          pos[i * 3] = x;
          pos[i * 3 + 1] = y;
          pos[i * 3 + 2] = z;

          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 2.8 + Math.random() * 5.4;
          vels[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
          vels[i * 3 + 1] = Math.cos(phi) * speed;
          vels[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

          const chosen = Math.random() < 0.7 ? c1 : c2;
          cols[i * 3] = chosen.r;
          cols[i * 3 + 1] = chosen.g;
          cols[i * 3 + 2] = chosen.b;
        }

        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));

        const mat = new THREE.PointsMaterial({
          size: isMobile ? 0.5 : 0.56,
          map: sparkTex,
          vertexColors: true,
          transparent: true,
          opacity: 1,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        });

        const pts = new THREE.Points(geo, mat);
        scene.add(pts);
        bursts.push({ mesh: pts, vels, life: 1.0 });
      }

      triggerFinale3DBurst = () => {
        spawn3DBurst(-3.6, 2.2, 1.5);
        setTimeout(() => spawn3DBurst(3.6, 3.0, 0.5), 180);
        setTimeout(() => spawn3DBurst(0, 3.8, 2.8), 360);
      };

      const fwBtn = document.getElementById("moreFireworksBtn");
      if (fwBtn) {
        fwBtn.addEventListener("click", triggerFinale3DBurst);
      }

      let finaleInView = false;
      let autoTimer = null;

      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          finaleInView = entries[0].isIntersecting;
          if (finaleInView) {
            sizeFinale();
            if (!autoTimer) {
              triggerFinale3DBurst();
              autoTimer = setInterval(() => {
                if (document.visibilityState === "visible") spawn3DBurst();
              }, 1450);
            }
          } else if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
          }
        }, { threshold: 0.15 }).observe(finaleSec);
      }

      const clock = new THREE.Clock();
      function animateFinale() {
        requestAnimationFrame(animateFinale);
        if (!finaleInView || document.visibilityState !== "visible") return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        camera.position.x = Math.sin(t * 0.35) * 0.9;
        camera.position.y = Math.cos(t * 0.28) * 0.45;
        camera.lookAt(0, 0.5, 0);
        stars.rotation.y = t * 0.04;

        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.life -= dt * 0.62;
          if (b.life <= 0) {
            scene.remove(b.mesh);
            b.mesh.geometry.dispose();
            b.mesh.material.dispose();
            bursts.splice(i, 1);
            continue;
          }
          const attr = b.mesh.geometry.attributes.position;
          const a = attr.array;
          for (let j = 0; j < b.vels.length; j += 3) {
            b.vels[j] *= 0.962;
            b.vels[j + 1] = b.vels[j + 1] * 0.962 - 2.1 * dt;
            b.vels[j + 2] *= 0.962;
            a[j] += b.vels[j] * dt;
            a[j + 1] += b.vels[j + 1] * dt;
            a[j + 2] += b.vels[j + 2] * dt;
          }
          attr.needsUpdate = true;
          b.mesh.material.opacity = Math.max(0, b.life);
        }

        renderer.render(scene, camera);
      }
      animateFinale();
    } catch (_) {}
  }

  // ========================================================================
  // SCENE 4: REAL 3D COVERFLOW MEMORY ALBUM FOR AMINA'S 5 PHOTOS (#album3DStage)
  // Powered by GSAP 3D transforms (rotateY, z, xPercent, scale) + touch swipe!
  // ========================================================================
  function init3DPhotoAlbum() {
    const stage = document.getElementById("album3DStage");
    if (!stage) return;

    const cards = Array.from(stage.querySelectorAll(".album3d-card"));
    const prevBtn = document.getElementById("album3DPrev");
    const nextBtn = document.getElementById("album3DNext");
    const counterPill = document.getElementById("albumCounterPill");
    const captionMain = document.getElementById("photoCaptionMain");
    const thumbs = Array.from(document.querySelectorAll(".photo-thumb"));
    const lightbox = document.getElementById("photoLightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxCaption = document.getElementById("lightboxCaption");

    if (!cards.length) return;
    let activeIdx = 0;

    function layout3DAlbum(idx, animate = true) {
      activeIdx = (idx + cards.length) % cards.length;
      const total = cards.length;

      cards.forEach((card, i) => {
        // Shortest circular signed offset (-2, -1, 0, +1, +2)
        let diff = i - activeIdx;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;

        const absD = Math.abs(diff);
        const xPct = diff * (isMobile ? 54 : 62);
        const zPos = absD === 0 ? 95 : absD === 1 ? -65 : -170;
        const rotY = diff * -36;
        const sc = absD === 0 ? 1 : absD === 1 ? 0.82 : 0.66;
        const op = absD === 0 ? 1 : absD === 1 ? 0.8 : 0.35;
        const zIndex = 10 - absD;

        card.classList.toggle("is-center", absD === 0);
        card.style.zIndex = String(zIndex);

        if (typeof gsap !== "undefined" && animate && !prefersReducedMotion) {
          gsap.to(card, {
            xPercent: xPct,
            z: zPos,
            rotateY: rotY,
            scale: sc,
            opacity: op,
            duration: 0.68,
            ease: "power3.out",
            overwrite: true
          });
        } else {
          card.style.transform = `translate3d(${xPct}%, 0, ${zPos}px) rotateY(${rotY}deg) scale(${sc})`;
          card.style.opacity = String(op);
        }
      });

      thumbs.forEach((t, i) => t.classList.toggle("active", i === activeIdx));
      if (counterPill) counterPill.textContent = `${activeIdx + 1} / ${total}`;
      if (captionMain && cards[activeIdx].dataset.caption) {
        captionMain.textContent = cards[activeIdx].dataset.caption;
      }
    }

    cards.forEach((card, i) => {
      card.addEventListener("click", () => {
        if (i !== activeIdx) {
          layout3DAlbum(i, true);
        } else if (lightbox && lightboxImg) {
          lightboxImg.src = card.dataset.src;
          if (lightboxCaption) lightboxCaption.textContent = card.dataset.caption || "";
          lightbox.hidden = false;
          if (typeof gsap !== "undefined" && !prefersReducedMotion) {
            gsap.fromTo(
              lightboxImg,
              { opacity: 0, scale: 0.72, rotateX: 16 },
              { opacity: 1, scale: 1, rotateX: 0, duration: 0.55, ease: "back.out(1.4)" }
            );
          }
        }
      });
    });

    thumbs.forEach((t, i) => t.addEventListener("click", () => layout3DAlbum(i, true)));
    if (prevBtn) prevBtn.addEventListener("click", () => layout3DAlbum(activeIdx - 1, true));
    if (nextBtn) nextBtn.addEventListener("click", () => layout3DAlbum(activeIdx + 1, true));

    // Passive horizontal touch swipe on 3D Album Stage
    let sx = 0, sy = 0;
    stage.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
    }, { passive: true });
    stage.addEventListener("touchend", (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        layout3DAlbum(dx < 0 ? activeIdx + 1 : activeIdx - 1, true);
      }
    }, { passive: true });

    layout3DAlbum(0, false);
  }

  // ========================================================================
  // SCENE 5: GSAP + SCROLLTRIGGER CINEMATIC 3D ANIMATIONS & ENVELOPE TIMELINE
  // ========================================================================
  function attachPassive3DTilt(el, maxDeg = 7) {
    if (!el || prefersReducedMotion) return;
    el.classList.add("tilt-3d-surface");
    const setTilt = (cx, cy) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((cx - r.left) / r.width) - 0.5;
      const ny = ((cy - r.top) / r.height) - 0.5;
      el.style.setProperty("--rx", `${(-ny * maxDeg * 2).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(nx * maxDeg * 2).toFixed(2)}deg`);
      el.style.setProperty("--glare-x", `${((nx + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${((ny + 0.5) * 100).toFixed(1)}%`);
    };
    const reset = () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    el.addEventListener("mousemove", (e) => setTilt(e.clientX, e.clientY), { passive: true });
    el.addEventListener("mouseleave", reset, { passive: true });
    el.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1) setTilt(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    el.addEventListener("touchend", reset, { passive: true });
  }

  function initGsapChoreography() {
    attachPassive3DTilt(document.querySelector(".hero-cover-card"), 5);
    document.querySelectorAll(".scrapbook-card").forEach((c) => attachPassive3DTilt(c, 7));
    document.querySelectorAll(".reason-card").forEach((c) => attachPassive3DTilt(c, 5));

    if (typeof gsap === "undefined" || prefersReducedMotion) return;
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 1. Cinematic Hero 3D Reveal Timeline
    const heroTl = gsap.timeline();
    heroTl
      .fromTo(".hero-cover-card", { opacity: 0, y: 44, rotateX: 14, scale: 0.92 }, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 1.0, ease: "power3.out" })
      .fromTo(".hero-ornamental-frame", { opacity: 0, scale: 0.88, rotateX: -12 }, { opacity: 1, scale: 1, rotateX: 0, duration: 0.85, ease: "back.out(1.4)" }, "-=0.6")
      .fromTo(".hero-nicknames-handwritten, .hero-calligraphy-sig", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.14, ease: "power2.out" }, "-=0.45");

    if (typeof ScrollTrigger !== "undefined") {
      // 2. Smooth Cinematic 3D Section Transitions on Scroll
      document.querySelectorAll("#restOfSurprises .story-section:not(#hero)").forEach((sec) => {
        const inner = sec.querySelector(".section-inner");
        if (!inner) return;
        gsap.fromTo(
          inner,
          { opacity: 0.25, y: 48, rotateX: 9, transformPerspective: 1200 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sec,
              start: "top 86%",
              once: true
            }
          }
        );
      });

      // 3. Our Little Love Story — 3D Floating Scrapbook Cards with Depth Flip + Parallax
      document.querySelectorAll(".scrapbook-card").forEach((card, i) => {
        const fromRotY = i % 2 === 0 ? -16 : 16;
        gsap.fromTo(
          card,
          { opacity: 0, y: 60, rotateY: fromRotY, rotateX: 14, scale: 0.9 },
          {
            opacity: 1,
            y: 0,
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 88%", once: true }
          }
        );
      });

      // 4. 3D Love Envelope Stage Dramatic Entrance
      const envStage = document.getElementById("loveEnvelopeStage");
      if (envStage) {
        gsap.fromTo(
          envStage,
          { opacity: 0, y: 50, rotateX: 22, scale: 0.88 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.95,
            ease: "back.out(1.25)",
            scrollTrigger: { trigger: envStage, start: "top 86%", once: true }
          }
        );
      }

      // 5. Reasons Love Cards Staggered 3D Rise
      gsap.fromTo(
        ".reason-card",
        { opacity: 0, y: 44, rotateX: 14 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.78,
          stagger: 0.11,
          ease: "power2.out",
          scrollTrigger: { trigger: ".reasons-grid", start: "top 86%", once: true }
        }
      );
    }

    // 6. GSAP 3D Envelope Flap & Wax Seal Timeline Boost
    const loveEnv = document.getElementById("loveLetterEnvelope");
    if (loveEnv) {
      loveEnv.addEventListener("click", () => {
        const tl = gsap.timeline();
        tl.to(loveEnv, { rotateX: 12, scale: 1.03, duration: 0.25, ease: "power2.out" })
          .to(".love-wax-seal", { scale: 1.45, opacity: 0, duration: 0.35, ease: "back.in(2)" }, "<")
          .to(".love-env-flap", { rotateX: -180, duration: 0.65, ease: "power2.inOut" }, "-=0.15")
          .to(".love-env-sheet-peek", { y: -64, scale: 1.05, duration: 0.55, ease: "power3.out" }, "-=0.25");
      }, { once: true });
    }
  }

  // ========================================================================
  // 7. ACTIVATE ENTIRE 3D WORLD RIGHT AFTER RED ROSES BOUQUET
  // ========================================================================
  function boot3DWorld() {
    if (initialized) return;
    initialized = true;
    webglAvailable = typeof THREE !== "undefined" && checkWebGL() && !prefersReducedMotion;

    document.body.classList.add("world-3d-active");
    initWorldThree();
    initHeroCenterpieceThree();
    initFinaleThree();
    init3DPhotoAlbum();

    setTimeout(() => {
      initGsapChoreography();
      if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    }, 100);
  }

  const bouquetNextBtn = document.getElementById("bouquetNextStepBtn");
  if (bouquetNextBtn) {
    bouquetNextBtn.addEventListener("click", boot3DWorld);
  }
})();
