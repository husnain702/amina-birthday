/* ==========================================================================
   AMINA'S LUXURY CINEMATIC 3D ENGINE
   Libraries: Three.js (r160 WebGL) + GSAP (3.12.5) + ScrollTrigger
   Purposeful 3D only where it genuinely elevates the romantic experience:
     1. #threeBgCanvas     - Soft floating 3D hearts, rose petals & golden stardust
     2. #threeFinaleCanvas - Emotional 3D starry sky & spherical fireworks climax
     3. GSAP + ScrollTrigger - Smooth cinematic entrances for Main Birthday Wish,
        Editorial Photo Gallery, Animated Love Story Timeline, 3D Wax-Sealed
        Envelope, Interactive 5 Reasons, and Final Climax.
   Optimized for iPhone 60fps with graceful 2D fallback.
   ========================================================================== */

import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768;
const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let initialized = false;
let webglOK = false;

function checkWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl")));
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
    depth: 0.22 * scale,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.08 * scale,
    bevelThickness: 0.08 * scale
  });
  geo.center();
  return geo;
}

function makeCurvedPetalGeometry() {
  const geo = new THREE.PlaneGeometry(0.5, 0.66, 4, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const curveZ = -0.15 * (x * x * 3.4 + y * y * 1.8);
    const pinch = y < 0 ? 1 - Math.abs(y) * 0.65 : 1 - y * 0.25;
    pos.setX(i, x * Math.max(0.25, pinch));
    pos.setZ(i, curveZ);
  }
  geo.computeVertexNormals();
  return geo;
}

// ==========================================================================
// 1. SUBTLE THREE.JS AMBIENT 3D ATMOSPHERE (#threeBgCanvas)
// ==========================================================================
function initWorldThree() {
  const canvas = document.getElementById("threeBgCanvas");
  if (!canvas || !webglOK) return;

  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 14);

    scene.add(new THREE.AmbientLight(0xfff1f5, 0.95));
    const goldKey = new THREE.DirectionalLight(0xffdfb0, 1.4);
    goldKey.position.set(6, 9, 10);
    scene.add(goldKey);
    const roseRim = new THREE.DirectionalLight(0xff84aa, 0.85);
    roseRim.position.set(-8, -4, 6);
    scene.add(roseRim);

    const heartsGroup = new THREE.Group();
    const heartGeo = makeBeveledHeartGeometry(0.9);
    const heartMats = [
      new THREE.MeshStandardMaterial({ color: 0xe64974, roughness: 0.24, metalness: 0.35, emissive: 0x3a0716, emissiveIntensity: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0xf4a8c0, roughness: 0.26, metalness: 0.25, emissive: 0x3b1220, emissiveIntensity: 0.15 }),
      new THREE.MeshStandardMaterial({ color: 0xe6bc72, roughness: 0.2, metalness: 0.75, emissive: 0x3d2808, emissiveIntensity: 0.2 })
    ];
    const heartCount = isMobile ? 12 : 18;
    for (let i = 0; i < heartCount; i++) {
      const m = new THREE.Mesh(heartGeo, heartMats[i % heartMats.length]);
      const side = i % 2 === 0 ? -1 : 1;
      const xSpread = isMobile ? 3.4 + Math.random() * 4.2 : 4.8 + Math.random() * 6.2;
      m.position.set(side * xSpread, (Math.random() - 0.5) * 18, -11 + Math.random() * 12);
      const sc = 0.4 + Math.random() * 0.45;
      m.scale.set(sc, sc, sc);
      m.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.3);
      m.userData = { speedY: 0.16 + Math.random() * 0.22, rotSpeedY: (Math.random() - 0.5) * 0.65, phase: Math.random() * Math.PI * 2 };
      heartsGroup.add(m);
    }
    scene.add(heartsGroup);

    const petalsGroup = new THREE.Group();
    const petalGeo = makeCurvedPetalGeometry();
    const petalMats = [
      new THREE.MeshStandardMaterial({ color: 0xd61e44, roughness: 0.45, metalness: 0.1, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0xf285a4, roughness: 0.48, metalness: 0.08, side: THREE.DoubleSide })
    ];
    const petalCount = isMobile ? 14 : 22;
    for (let i = 0; i < petalCount; i++) {
      const p = new THREE.Mesh(petalGeo, petalMats[i % petalMats.length]);
      p.position.set((Math.random() - 0.5) * (isMobile ? 14 : 22), (Math.random() - 0.5) * 18, -9 + Math.random() * 11);
      const sc = 0.62 + Math.random() * 0.55;
      p.scale.set(sc, sc, sc);
      p.userData = { fallSpeed: 0.24 + Math.random() * 0.32, swayAmp: 0.38 + Math.random() * 0.48, rotX: 0.35 + Math.random() * 0.65, rotZ: (Math.random() - 0.5) * 0.7, phase: Math.random() * Math.PI * 2 };
      petalsGroup.add(p);
    }
    scene.add(petalsGroup);

    const dustCount = isMobile ? 160 : 260;
    const dustGeo = new THREE.BufferGeometry();
    const posArr = new Float32Array(dustCount * 3);
    const colArr = new Float32Array(dustCount * 3);
    const cols = [new THREE.Color(0xffe6a8), new THREE.Color(0xf7b2c7), new THREE.Color(0xffffff), new THREE.Color(0xe5ba6f)];
    for (let i = 0; i < dustCount; i++) {
      posArr[i * 3] = (Math.random() - 0.5) * 26;
      posArr[i * 3 + 1] = (Math.random() - 0.5) * 22;
      posArr[i * 3 + 2] = -13 + Math.random() * 16;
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
        map: makeGlowTexture("rgba(255,252,235,1)", "rgba(255,212,148,0.46)"),
        vertexColors: true,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(dustPoints);

    let scrollProg = 0;
    const clock = new THREE.Clock();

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

    canvas.classList.add("active-3d");

    function tick() {
      requestAnimationFrame(tick);
      if (document.visibilityState !== "visible") return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      camera.position.x = Math.sin(t * 0.22) * 0.55;
      camera.position.y = Math.cos(t * 0.18) * 0.35 - scrollProg * 2.8;
      camera.position.z = 14 - Math.sin(scrollProg * Math.PI) * 1.4;
      camera.lookAt(0, -scrollProg * 2.2, -2);

      for (const h of heartsGroup.children) {
        const d = h.userData;
        h.position.y += d.speedY * dt;
        h.rotation.y += d.rotSpeedY * dt;
        h.rotation.z = Math.sin(t * 0.7 + d.phase) * 0.2;
        if (h.position.y > 10.5) h.position.y = -10.5;
      }

      for (const p of petalsGroup.children) {
        const d = p.userData;
        p.position.y -= d.fallSpeed * dt;
        p.position.x += Math.sin(t * 0.8 + d.phase) * d.swayAmp * dt;
        p.rotation.x += d.rotX * dt;
        p.rotation.z += d.rotZ * dt;
        if (p.position.y < -10.5) p.position.y = 10.5;
      }

      dustPoints.rotation.y = t * 0.025;
      renderer.render(scene, camera);
    }
    tick();
  } catch (_) {}
}

// ==========================================================================
// 2. THREE.JS 3D FINALE STARRY SKY & SPHERICAL FIREWORKS (#threeFinaleCanvas)
// ==========================================================================
function initFinaleThree() {
  const canvas = document.getElementById("threeFinaleCanvas");
  const finaleSec = document.getElementById("finale");
  if (!canvas || !finaleSec || !webglOK) return;

  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    function resizeFinale() {
      const w = finaleSec.clientWidth || window.innerWidth;
      const h = finaleSec.clientHeight || window.innerHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    }
    resizeFinale();
    window.addEventListener("resize", resizeFinale, { passive: true });

    const sparkTex = makeGlowTexture("rgba(255,255,255,1)", "rgba(255,210,130,0.72)");
    const starCount = isMobile ? 150 : 240;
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
        size: 0.3,
        map: sparkTex,
        color: 0xffe6b3,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(stars);

    const bursts = [];
    const fwPalette = [0xffe08a, 0xff6b9d, 0xffffff, 0xffa8c8, 0xf2c166, 0xff4d79];

    function spawn3DBurst(x = (Math.random() - 0.5) * 11, y = -0.8 + Math.random() * 5.2, z = -4 + Math.random() * 6) {
      const count = isMobile ? 68 : 100;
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
        const speed = 2.8 + Math.random() * 5.5;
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
      const pts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({
          size: isMobile ? 0.54 : 0.6,
          map: sparkTex,
          vertexColors: true,
          transparent: true,
          opacity: 1,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      scene.add(pts);
      bursts.push({ mesh: pts, vels, life: 1.0 });
    }

    const triggerVolley = () => {
      spawn3DBurst(-3.6, 2.2, 1.5);
      setTimeout(() => spawn3DBurst(3.6, 3.0, 0.5), 180);
      setTimeout(() => spawn3DBurst(0, 3.8, 2.8), 360);
    };

    let finaleAutoTimer = null;
    window.addEventListener("amina:finaleFireworksSalvo", () => {
      for (let k = 0; k < 7; k++) {
        setTimeout(() => spawn3DBurst(), k * 320);
      }
      if (!finaleAutoTimer) {
        finaleAutoTimer = setInterval(() => {
          const rect = section.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            spawn3DBurst();
          }
        }, 2600);
      }
    });
    section.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const rect = section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 12;
      const ny = (0.5 - (e.clientY - rect.top) / Math.max(rect.height, 1)) * 6 + 1.2;
      spawn3DBurst(nx, ny, -1.5);
    });

    const fwBtn = document.getElementById("moreFireworksBtn");
    if (fwBtn) fwBtn.addEventListener("click", triggerVolley);

    let inView = false;
    let autoTimer = null;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        if (inView) {
          resizeFinale();
          if (!autoTimer) {
            triggerVolley();
            autoTimer = setInterval(() => {
              if (document.visibilityState === "visible") spawn3DBurst();
            }, 1450);
          }
        } else if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      }, { threshold: 0.12 }).observe(finaleSec);
    }

    const clock = new THREE.Clock();
    function tickFinale() {
      requestAnimationFrame(tickFinale);
      if (!inView || document.visibilityState !== "visible") return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      camera.position.x = Math.sin(t * 0.35) * 0.9;
      camera.position.y = Math.cos(t * 0.28) * 0.45;
      camera.lookAt(0, 0.5, 0);
      stars.rotation.y = t * 0.04;

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life -= dt * 0.6;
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
    tickFinale();
  } catch (_) {}
}

// ==========================================================================
// 3. GSAP + SCROLLTRIGGER CINEMATIC CHOREOGRAPHY (ALL SECTIONS)
// ==========================================================================
function attachSubtle3DTilt(el, maxDeg = 5) {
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
  document.querySelectorAll(".gallery-card").forEach((c) => attachSubtle3DTilt(c, 5));
  document.querySelectorAll(".scrapbook-card").forEach((c) => attachSubtle3DTilt(c, 5));
  document.querySelectorAll(".lifetime-card").forEach((c) => attachSubtle3DTilt(c, 5));
  document.querySelectorAll(".reason-card").forEach((c) => attachSubtle3DTilt(c, 4));

  if (prefersReducedMotion) return;

  // 1. Short & Beautiful Birthday Wish — Compact Cinematic Entrance Timeline
  const shortWishCard = document.querySelector(".short-wish-card");
  if (shortWishCard) attachSubtle3DTilt(shortWishCard, 4);
  const wishTl = gsap.timeline();
  wishTl
    .fromTo(".short-wish-card", { opacity: 0, y: 28, rotateX: 8, scale: 0.96 }, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.85, ease: "power3.out" })
    .fromTo(".short-wish-heading", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" }, "-=0.45")
    .fromTo(".short-wish-body, .short-wish-sign, #heroScrollCue", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.14, ease: "power2.out" }, "-=0.35");

  // 2. Romantic Photo Gallery Cards — Smooth Depth Reveal While Scrolling
  document.querySelectorAll(".gallery-card").forEach((card, i) => {
    gsap.fromTo(
      card,
      { opacity: 0, y: 48, rotateX: 10, scale: 0.94 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        scale: 1,
        duration: 0.85,
        delay: (i % 2) * 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: card, start: "top 88%", once: true }
      }
    );
  });

  // 3. Our Little Love Story — Scrubbed Golden Timeline Spine + 3D Depth Cards
  const timelineLine = document.getElementById("timelineProgressLine");
  if (timelineLine) {
    gsap.fromTo(
      timelineLine,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".love-timeline-wrap",
          start: "top 78%",
          end: "bottom 72%",
          scrub: 0.6
        }
      }
    );
  }

  const lsHead = document.querySelectorAll("#loveStory .section-tag, #loveStory .section-heading, #loveStory .scrapbook-intro");
  if (lsHead.length) {
    gsap.fromTo(
      lsHead,
      { opacity: 0, y: 26 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: { trigger: "#loveStory", start: "top 82%", once: true }
      }
    );
  }

  document.querySelectorAll(".scrapbook-card").forEach((card, i) => {
    const fromX = i % 2 === 0 ? -24 : 24;
    const fromRotY = i % 2 === 0 ? -8 : 8;
    gsap.fromTo(
      card,
      { opacity: 0, x: fromX, y: 48, rotateY: fromRotY, scale: 0.94 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.95,
        ease: "power3.out",
        scrollTrigger: { trigger: card, start: "top 86%", once: true }
      }
    );
  });

  // 3. Us, In Every Lifetime — Luxury Editorial 3-Photo Couple Reveal
  const ltHead = document.querySelectorAll("#usInEveryLifetime .section-tag, #usInEveryLifetime .lifetime-heading, #usInEveryLifetime .lifetime-subtitle");
  if (ltHead.length) {
    gsap.fromTo(
      ltHead,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: "#usInEveryLifetime", start: "top 84%", once: true }
      }
    );
  }
  document.querySelectorAll(".lifetime-card").forEach((card, i) => {
    gsap.fromTo(
      card,
      { opacity: 0, y: 46, rotateX: 8, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        scale: 1,
        duration: 0.9,
        delay: i * 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: card, start: "top 88%", once: true }
      }
    );
  });

  // 4. Birthday Letter — 3D Wax-Sealed Envelope Entrance & Emotional Text Reveal
  const envStage = document.getElementById("loveEnvelopeStage");
  if (envStage) {
    gsap.fromTo(
      envStage,
      { opacity: 0, y: 44, rotateX: 18, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        scale: 1,
        duration: 0.9,
        ease: "back.out(1.25)",
        scrollTrigger: { trigger: envStage, start: "top 86%", once: true }
      }
    );
  }

  const loveEnv = document.getElementById("loveLetterEnvelope");
  if (loveEnv) {
    loveEnv.addEventListener("click", () => {
      const tl = gsap.timeline();
      tl.to(loveEnv, { rotateX: 12, scale: 1.03, duration: 0.25, ease: "power2.out" })
        .to(".love-wax-seal", { scale: 1.45, opacity: 0, duration: 0.35, ease: "back.in(2)" }, "<")
        .to(".love-env-flap", { rotateX: -180, duration: 0.65, ease: "power2.inOut" }, "-=0.15")
        .to(".love-env-sheet-peek", { y: -64, scale: 1.05, duration: 0.55, ease: "power3.out" }, "-=0.25")
        .fromTo("#wishCard .wish-para, #wishSignature", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.14, ease: "power2.out" }, "+=0.15");
    }, { once: true });
  }

  // 5. Five Reasons — Staggered Interactive Reveal
  gsap.fromTo(
    ".reason-card",
    { opacity: 0, y: 40, rotateX: 12 },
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

  // 6. Outstanding Final Surprise — Dark Cinematic Emotional Climax
  const finaleInner = document.querySelector(".finale-inner");
  if (finaleInner) {
    const climaxTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#finale",
        start: "top 72%",
        once: true,
        onEnter: () => {
          window.dispatchEvent(new CustomEvent("amina:finaleFireworksSalvo"));
        }
      }
    });
    climaxTl
      .fromTo(".finale-crown", { opacity: 0, scale: 0.4, y: 24 }, { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "back.out(1.7)" })
      .fromTo(".finale-tag", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, "-=0.35")
      .fromTo(".finale-cinematic-headline", { opacity: 0, y: 30, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 1.0, ease: "power3.out" }, "-=0.2")
      .fromTo(".finale-divider", { opacity: 0, scaleX: 0.5 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: "power2.out" }, "-=0.35")
      .fromTo(".finale-personal-card", { opacity: 0, y: 28, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out" }, "-=0.25")
      .fromTo(".finale-emblem-visual", { opacity: 0, scale: 0.8, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.9, ease: "back.out(1.3)" }, "-=0.3")
      .fromTo(".finale-actions", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" }, "-=0.3");
  }
}

// ==========================================================================
// BOOT IN SYNC WITH THE "A Little World Made Just For You, Amina ❤️" CURTAIN
// ==========================================================================
function boot3DExperience() {
  if (initialized) return;
  initialized = true;
  webglOK = checkWebGL() && !prefersReducedMotion;

  document.body.classList.add("world-3d-active");
  initWorldThree();
  initFinaleThree();

  setTimeout(() => {
    initGsapChoreography();
    ScrollTrigger.refresh();
  }, 460);
}

window.addEventListener("amina:enterCelebration3D", boot3DExperience, { once: true });
