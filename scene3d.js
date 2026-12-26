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
// ==========================================================================
// 2. REALISTIC CINEMATIC NIGHT-SKY FIREWORKS ENGINE (#threeFinaleCanvas)
//    Launches glowing rockets from the bottom, bursts into Chrysanthemum,
//    Golden Willow Cascade, Dual-Ring Peony, Multicolour Glitter & Palm
//    shells with real sky flash, falling sparks, twinkle & soft smoke.
// ==========================================================================
function initFinaleThree() {
  const canvas = document.getElementById("threeFinaleCanvas");
  const finaleSec = document.getElementById("finale");
  if (!canvas || !finaleSec || prefersReducedMotion) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let W = 0;
  let H = 0;
  let dpr = 1;

  // Subtle background starfield
  const bgStars = [];
  function seedStars() {
    bgStars.length = 0;
    const count = isMobile ? 75 : 130;
    for (let i = 0; i < count; i++) {
      bgStars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.78,
        r: 0.5 + Math.random() * 1.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8
      });
    }
  }

  function resizeFinale() {
    const w = finaleSec.clientWidth || window.innerWidth;
    const h = finaleSec.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    W = w;
    H = h;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedStars();
  }
  resizeFinale();
  window.addEventListener("resize", resizeFinale, { passive: true });

  // Authentic real-life pyrotechnic palettes (red, golden, pink, blue, purple, multicolour)
  const PALETTES = [
    { name: "gold", colors: [[255, 226, 138], [255, 194, 82], [255, 246, 208]] },
    { name: "ruby-gold", colors: [[255, 58, 88], [255, 118, 138], [255, 218, 132]] },
    { name: "rose-pink", colors: [[255, 92, 162], [255, 162, 204], [255, 232, 242]] },
    { name: "sapphire-silver", colors: [[72, 168, 255], [148, 214, 255], [238, 248, 255]] },
    { name: "violet-pink", colors: [[188, 102, 255], [255, 112, 192], [236, 204, 255]] },
    { name: "multicolour", colors: [[255, 68, 96], [255, 214, 92], [86, 182, 255], [255, 110, 188], [186, 116, 255]] }
  ];

  const rockets = [];
  const sparks = [];
  const smokes = [];
  const flashes = [];

  const MAX_SPARKS = isMobile ? 520 : 950;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rgbStr = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

  function launchRocket(targetX, targetY, forcedType) {
    if (W <= 0 || H <= 0) resizeFinale();
    const startX = W * (0.14 + Math.random() * 0.72);
    const startY = H + 8;
    const tx = typeof targetX === "number" ? targetX : W * (0.12 + Math.random() * 0.76);
    const ty = typeof targetY === "number" ? targetY : H * (0.13 + Math.random() * 0.34);

    const flightTime = 0.72 + Math.random() * 0.36;
    const gravity = 320;
    const vx = (tx - startX) / flightTime;
    const vy = (ty - startY - 0.5 * gravity * flightTime * flightTime) / flightTime;

    const palette = pick(PALETTES);
    const shellTypes = ["chrysanthemum", "willow", "peonyRing", "multicolourGlitter", "palm"];
    const shellType = forcedType || pick(shellTypes);

    rockets.push({
      x: startX,
      y: startY,
      vx,
      vy,
      gravity,
      age: 0,
      flightTime,
      palette,
      shellType,
      wobblePhase: Math.random() * Math.PI * 2,
      trail: [{ x: startX, y: startY }]
    });
  }

  function addSpark(opts) {
    if (sparks.length >= MAX_SPARKS) return;
    sparks.push({
      x: opts.x,
      y: opts.y,
      vx: opts.vx,
      vy: opts.vy,
      drag: opts.drag ?? 0.962,
      gravity: opts.gravity ?? 92,
      life: 1.0,
      decay: opts.decay ?? (0.55 + Math.random() * 0.32),
      color: opts.color,
      size: opts.size ?? (1.6 + Math.random() * 1.4),
      strobe: !!opts.strobe,
      crackle: !!opts.crackle,
      trailLen: opts.trailLen ?? 8,
      trail: [{ x: opts.x, y: opts.y }]
    });
  }

  function explodeRocket(r) {
    const cx = r.x;
    const cy = r.y;
    const basePalette = r.shellType === "willow" ? PALETTES[0] : (r.shellType === "multicolourGlitter" ? PALETTES[5] : r.palette);
    const mainCol = basePalette.colors[0];

    // 1. Brief sky flash bloom
    flashes.push({
      x: cx,
      y: cy,
      r: (isMobile ? 110 : 165) + Math.random() * 65,
      color: mainCol,
      life: 1.0
    });

    // 2. Soft drifting translucent smoke puffs illuminated by explosion
    const puffCount = isMobile ? 3 : 5;
    for (let s = 0; s < puffCount; s++) {
      smokes.push({
        x: cx + (Math.random() - 0.5) * 34,
        y: cy + (Math.random() - 0.5) * 28,
        vx: (Math.random() - 0.5) * 10,
        vy: -8 - Math.random() * 12,
        r: 22 + Math.random() * 24,
        grow: 22 + Math.random() * 18,
        color: mainCol,
        life: 1.0,
        decay: 0.24 + Math.random() * 0.14
      });
    }

    const scale = isMobile ? 0.72 : 1.0;

    if (r.shellType === "willow") {
      // Cascading golden willow — long graceful weeping golden arcs with glitter
      const count = Math.round(92 * scale);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = (105 + Math.random() * 165) * scale;
        addSpark({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          drag: 0.968,
          gravity: 138,
          decay: 0.34 + Math.random() * 0.18,
          color: pick(PALETTES[0].colors),
          size: 1.5 + Math.random() * 1.2,
          strobe: Math.random() < 0.45,
          trailLen: 14
        });
      }
    } else if (r.shellType === "peonyRing") {
      // Crisp large circular outer ring + contrasting inner glowing core
      const outerCount = Math.round(68 * scale);
      const innerCount = Math.round(34 * scale);
      const outerCol = basePalette.colors[0];
      const innerCol = basePalette.colors[1] || [255, 232, 160];
      const outerSpeed = (185 + Math.random() * 45) * scale;
      const innerSpeed = outerSpeed * 0.48;
      for (let i = 0; i < outerCount; i++) {
        const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.04;
        const sp = outerSpeed * (0.94 + Math.random() * 0.12);
        addSpark({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * sp,
          vy: Math.sin(angle) * sp,
          drag: 0.956,
          gravity: 84,
          decay: 0.52 + Math.random() * 0.22,
          color: outerCol,
          size: 2.0 + Math.random() * 1.0,
          strobe: Math.random() < 0.2,
          trailLen: 10
        });
      }
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        addSpark({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * innerSpeed,
          vy: Math.sin(angle) * innerSpeed,
          drag: 0.952,
          gravity: 78,
          decay: 0.62 + Math.random() * 0.24,
          color: innerCol,
          size: 1.7 + Math.random() * 0.9,
          strobe: true,
          trailLen: 7
        });
      }
    } else if (r.shellType === "multicolourGlitter") {
      // Vivid multicolour starburst with twinkling falling glitter
      const count = Math.round(100 * scale);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (60 + Math.random() * 210) * scale;
        addSpark({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.958,
          gravity: 96,
          decay: 0.46 + Math.random() * 0.28,
          color: pick(PALETTES[5].colors),
          size: 1.8 + Math.random() * 1.3,
          strobe: Math.random() < 0.65,
          trailLen: 9
        });
      }
    } else if (r.shellType === "palm") {
      // Bold thick palm streaks that crackle into secondary micro-sparks
      const arms = Math.round(28 * scale);
      for (let i = 0; i < arms; i++) {
        const angle = (Math.PI * 2 * i) / arms + (Math.random() - 0.5) * 0.14;
        const speed = (155 + Math.random() * 85) * scale;
        addSpark({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.96,
          gravity: 108,
          decay: 0.52 + Math.random() * 0.18,
          color: pick(basePalette.colors),
          size: 2.4 + Math.random() * 1.1,
          crackle: true,
          trailLen: 12
        });
      }
    } else {
      // Classic full spherical Chrysanthemum burst
      const count = Math.round(96 * scale);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (80 + Math.pow(Math.random(), 0.55) * 185) * scale;
        addSpark({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.958,
          gravity: 90,
          decay: 0.48 + Math.random() * 0.28,
          color: pick(basePalette.colors),
          size: 1.7 + Math.random() * 1.2,
          strobe: Math.random() < 0.25,
          trailLen: 11
        });
      }
    }
  }

  function launchSalvo(count = 5) {
    const types = ["willow", "peonyRing", "multicolourGlitter", "chrysanthemum", "palm"];
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const tx = W * (0.14 + (i / Math.max(count - 1, 1)) * 0.72 + (Math.random() - 0.5) * 0.08);
        const ty = H * (0.14 + Math.random() * 0.26);
        launchRocket(tx, ty, types[i % types.length]);
      }, i * (240 + Math.random() * 180));
    }
  }

  window.addEventListener("amina:finaleFireworksSalvo", () => {
    launchSalvo(isMobile ? 5 : 7);
  });

  const fwBtn = document.getElementById("moreFireworksBtn");
  if (fwBtn) {
    fwBtn.addEventListener("click", () => launchSalvo(isMobile ? 5 : 6));
  }

  finaleSec.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    const rect = finaleSec.getBoundingClientRect();
    const tx = e.clientX - rect.left;
    const ty = Math.min(Math.max(e.clientY - rect.top, H * 0.12), H * 0.58);
    launchRocket(tx, ty);
  });

  let inView = false;
  let nextLaunchAt = 0;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) {
        resizeFinale();
        launchSalvo(isMobile ? 4 : 5);
        nextLaunchAt = performance.now() + 1800;
      }
    }, { threshold: 0.1 }).observe(finaleSec);
  }

  let lastTime = performance.now();
  function tickFinale(now) {
    requestAnimationFrame(tickFinale);
    const dt = Math.min((now - lastTime) / 1000, 0.045);
    lastTime = now;
    if (!inView || document.visibilityState !== "visible") return;

    // Organic, non-repetitive celebration rhythm
    if (now >= nextLaunchAt) {
      launchRocket();
      if (Math.random() < 0.34) {
        setTimeout(() => {
          if (inView && document.visibilityState === "visible") launchRocket();
        }, 220 + Math.random() * 280);
      }
      nextLaunchAt = now + (850 + Math.random() * 1150);
    }

    ctx.clearRect(0, 0, W, H);

    // 1. Twinkling night stars
    const tSec = now * 0.001;
    for (let i = 0; i < bgStars.length; i++) {
      const st = bgStars[i];
      const a = 0.22 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * st.speed + st.phase));
      ctx.fillStyle = `rgba(255,242,216,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Soft drifting smoke puffs behind sparks
    ctx.globalCompositeOperation = "source-over";
    for (let i = smokes.length - 1; i >= 0; i--) {
      const sm = smokes[i];
      sm.life -= dt * sm.decay;
      if (sm.life <= 0) {
        smokes.splice(i, 1);
        continue;
      }
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.r += sm.grow * dt;
      const g = ctx.createRadialGradient(sm.x, sm.y, 0, sm.x, sm.y, sm.r);
      g.addColorStop(0, rgbStr(sm.color, sm.life * 0.075));
      g.addColorStop(0.55, `rgba(185,175,195,${(sm.life * 0.045).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Additive lighting for real-life luminous sky glow, rockets & sparks
    ctx.globalCompositeOperation = "lighter";

    // 3. Sky flash illumination on explosion
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.life -= dt * 3.1;
      if (f.life <= 0) {
        flashes.splice(i, 1);
        continue;
      }
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      grad.addColorStop(0, `rgba(255,255,248,${(f.life * 0.42).toFixed(3)})`);
      grad.addColorStop(0.32, rgbStr(f.color, f.life * 0.28));
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Ascending rockets with glowing comet tails & ember shed
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.age += dt;
      r.vy += r.gravity * dt;
      r.x += (r.vx + Math.sin(r.age * 16 + r.wobblePhase) * 14) * dt;
      r.y += r.vy * dt;

      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 14) r.trail.shift();

      // Draw luminous ascending streak
      if (r.trail.length > 1) {
        for (let k = 1; k < r.trail.length; k++) {
          const frac = k / r.trail.length;
          ctx.strokeStyle = `rgba(255, 214, 136, ${(frac * 0.85).toFixed(3)})`;
          ctx.lineWidth = 1.2 + frac * 2.2;
          ctx.beginPath();
          ctx.moveTo(r.trail[k - 1].x, r.trail[k - 1].y);
          ctx.lineTo(r.trail[k].x, r.trail[k].y);
          ctx.stroke();
        }
      }

      // Bright incandescent rocket head
      const headGlow = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, 12);
      headGlow.addColorStop(0, "rgba(255,255,255,1)");
      headGlow.addColorStop(0.35, rgbStr(r.palette.colors[0], 0.85));
      headGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = headGlow;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 12, 0, Math.PI * 2);
      ctx.fill();

      // Shed tiny trailing orange-gold embers
      if (Math.random() < 0.55) {
        addSpark({
          x: r.x,
          y: r.y,
          vx: (Math.random() - 0.5) * 24,
          vy: 25 + Math.random() * 35,
          drag: 0.94,
          gravity: 110,
          decay: 2.2 + Math.random() * 1.2,
          color: [255, 206, 122],
          size: 1.1,
          trailLen: 3
        });
      }

      if (r.age >= r.flightTime) {
        explodeRocket(r);
        rockets.splice(i, 1);
      }
    }

    // 5. Explosion sparks with tapered glowing streaks, glitter strobe & crackle
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt * p.decay;
      if (p.life <= 0) {
        if (p.crackle && Math.random() < 0.65) {
          for (let c = 0; c < 4; c++) {
            const ang = Math.random() * Math.PI * 2;
            const sp = 28 + Math.random() * 48;
            addSpark({
              x: p.x,
              y: p.y,
              vx: Math.cos(ang) * sp,
              vy: Math.sin(ang) * sp,
              drag: 0.92,
              gravity: 85,
              decay: 2.1 + Math.random() * 0.9,
              color: [255, 248, 224],
              size: 1.1,
              strobe: true,
              trailLen: 4
            });
          }
        }
        sparks.splice(i, 1);
        continue;
      }

      const dragPow = Math.pow(p.drag, dt * 60);
      p.vx *= dragPow;
      p.vy = p.vy * dragPow + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > p.trailLen) p.trail.shift();

      const twinkle = p.strobe && p.life < 0.65 ? (Math.sin(now * 0.045 + i * 7) > 0.1 ? 1.0 : 0.18) : 1.0;
      const alpha = Math.max(0, Math.min(1, p.life * twinkle));

      // Tapered luminous trail
      if (p.trail.length > 1) {
        ctx.lineCap = "round";
        for (let k = 1; k < p.trail.length; k++) {
          const frac = k / p.trail.length;
          ctx.strokeStyle = rgbStr(p.color, alpha * frac * 0.78);
          ctx.lineWidth = Math.max(0.6, p.size * frac);
          ctx.beginPath();
          ctx.moveTo(p.trail[k - 1].x, p.trail[k - 1].y);
          ctx.lineTo(p.trail[k].x, p.trail[k].y);
          ctx.stroke();
        }
      }

      // Hot glowing head + white-hot core
      const glowR = p.size * 3.1;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
      g.addColorStop(0, `rgba(255,255,255,${(alpha * 0.95).toFixed(3)})`);
      g.addColorStop(0.35, rgbStr(p.color, alpha * 0.85));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "source-over";
  }
  requestAnimationFrame(tickFinale);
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
  // 5 Reason cards use native 3D flip (.reason-flip-inner) for crisp iOS Safari rendering

  if (prefersReducedMotion) return;

  // 1. Short & Beautiful Birthday Wish — Compact Cinematic Entrance Timeline
  const shortWishCard = document.querySelector(".short-wish-card");
  if (shortWishCard) attachSubtle3DTilt(shortWishCard, 4);
  const wishTl = gsap.timeline();
  wishTl
    .fromTo(".short-wish-card", { opacity: 0, y: 30, rotateX: 7, scale: 0.96 }, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.9, ease: "power3.out" })
    .fromTo(".wifey-dedication-heading", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.75, ease: "power3.out" }, "-=0.45")
    .fromTo(".wifey-portrait-frame", { opacity: 0, scale: 0.9, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.85, ease: "back.out(1.25)" }, "-=0.4")
    .fromTo(".wifey-wish-sub, .short-wish-body, .short-wish-sign, #heroScrollCue", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.13, ease: "power2.out" }, "-=0.35");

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

  // 5. Five Reasons Single Interactive Card — Smooth Entrance Reveal
  const srCard = document.getElementById("singleReasonCard");
  if (srCard) {
    gsap.fromTo(
      srCard,
      { opacity: 0, y: 36, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: srCard, start: "top 86%", once: true }
      }
    );
  }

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


// ==========================================================================
// LUXURY ROMANTIC ROOM 3D ENGINE (Three.js + GSAP)
// Luxury birthday gala lighting rig:
//   1. Main warm golden chandelier glow & descending golden volumetric beams
//   2. Soft animated colored ceiling spotlights (yellow, blue, red, pink)
//      slowly transitioning & blending naturally
//   3. Gentle slow-moving spotlight sweeping smoothly across ceiling & room
//   4. Subtle blue & pink ambient wall / floral wash (luxury, never disco!)
//   5. Floating dust particles inside the beams + delicate falling petals
// ==========================================================================
(function initLuxuryRomanticRoom3D() {
  const roomOverlay = document.getElementById("darkRoomOverlay");
  const roomCanvas = document.getElementById("roomThreeCanvas");
  if (!roomOverlay || !roomCanvas) return;

  let roomRenderer = null;
  let roomScene = null;
  let roomCamera = null;
  let roomRaf = null;
  let roomMounted = false;
  let roomActive = false;
  let lightsTriggered = false;

  let roomUniforms = null;
  let dustMat = null;
  let petalMats = [];
  let lightRevealFactor = { value: 0 };

  function makeVelvetPetalTexture(innerHex, midHex, edgeHex) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);

    ctx.beginPath();
    ctx.moveTo(0, -size * 0.42);
    ctx.bezierCurveTo(size * 0.36, -size * 0.44, size * 0.44, size * 0.06, 0, size * 0.44);
    ctx.bezierCurveTo(-size * 0.44, size * 0.06, -size * 0.36, -size * 0.44, 0, -size * 0.42);
    ctx.closePath();

    const grad = ctx.createRadialGradient(-size * 0.08, -size * 0.14, size * 0.04, 0, 0, size * 0.48);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.58, midHex);
    grad.addColorStop(1, edgeHex);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createCuppedPetalPlane() {
    const geom = new THREE.PlaneGeometry(0.16, 0.16, 5, 5);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = (x * x * 2.0) + (y * y * 1.0) - 0.012;
      pos.setZ(i, z);
    }
    geom.computeVertexNormals();
    return geom;
  }

  function stopRoom3D() {
    roomActive = false;
    if (roomRaf) {
      cancelAnimationFrame(roomRaf);
      roomRaf = null;
    }
  }

  function mountDarkRoom3D() {
    if (roomMounted || prefersReducedMotion) return;
    if (!checkWebGL()) return;

    roomMounted = true;
    roomActive = true;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / Math.max(height, 1);

    roomScene = new THREE.Scene();
    roomCamera = new THREE.PerspectiveCamera(42, aspect, 0.1, 40);
    roomCamera.position.set(0, 0, 7.6);

    roomRenderer = new THREE.WebGLRenderer({
      canvas: roomCanvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "high-performance"
    });
    roomRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    roomRenderer.setSize(width, height, false);

    let loadedCount = 0;
    function onTexLoaded(t) {
      loadedCount += 1;
      if (roomUniforms && t.image) {
        roomUniforms.uTexSize.value.set(t.image.width || 756, t.image.height || 1344);
      }
      if (loadedCount >= 2) {
        roomOverlay.classList.add("room-webgl-ready");
      }
    }

    const texLoader = new THREE.TextureLoader();
    const darkTex = texLoader.load("room-bg-dark.jpg", onTexLoaded);
    const litTex = texLoader.load("room-bg.jpg", onTexLoaded);
    darkTex.minFilter = THREE.LinearFilter;
    darkTex.magFilter = THREE.LinearFilter;
    litTex.minFilter = THREE.LinearFilter;
    litTex.magFilter = THREE.LinearFilter;

    roomUniforms = {
      uTexDark: { value: darkTex },
      uTexLit: { value: litTex },
      uResolution: { value: new THREE.Vector2(width, height) },
      uTexSize: { value: new THREE.Vector2(756, 1344) },
      uTime: { value: 0.0 },
      uChandelier: { value: 0.0 },
      uRayLength: { value: 0.0 },
      uRayIntensity: { value: 0.0 },
      uPartyLights: { value: 0.0 },
      uSpread: { value: 0.0 },
      uFullLight: { value: 0.0 }
    };

    const roomVertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.999, 1.0);
      }
    `;

    const roomFragmentShader = `
      precision highp float;
      uniform sampler2D uTexDark;
      uniform sampler2D uTexLit;
      uniform vec2 uResolution;
      uniform vec2 uTexSize;
      uniform float uTime;
      uniform float uChandelier;
      uniform float uRayLength;
      uniform float uRayIntensity;
      uniform float uPartyLights;
      uniform float uSpread;
      uniform float uFullLight;
      varying vec2 vUv;

      // Smooth Gaussian volumetric ceiling light shaft
      float volumetricBeam(vec2 uv, vec2 origin, float targetAngle, float angularWidth, float maxReach, float swaySpeed, float swayAmp, float phase) {
        vec2 d = uv - origin;
        float dist = length(d);
        float downMask = smoothstep(0.02, -0.08, d.y);
        float ang = atan(d.x, -d.y);
        float liveAngle = targetAngle + sin(uTime * swaySpeed + phase) * swayAmp;
        float angDiff = ang - liveAngle;
        float cone = exp(-pow(angDiff / angularWidth, 2.0));
        float reach = max(0.001, maxReach);
        float lenFade = smoothstep(reach, reach * 0.14, dist) * smoothstep(0.0, 0.06, dist);
        float breath = 0.86 + 0.14 * sin(uTime * (swaySpeed * 1.25) + phase + dist * 2.8);
        return cone * lenFade * downMask * breath;
      }

      void main() {
        float viewAspect = uResolution.x / max(uResolution.y, 1.0);
        float texAspect = uTexSize.x / max(uTexSize.y, 1.0);

        vec2 uv = vUv - 0.5;
        if (viewAspect < texAspect) {
          float ratio = mix(viewAspect / texAspect, 1.0, 0.35);
          uv.x *= ratio;
        } else {
          uv.y *= texAspect / viewAspect;
        }
        vec2 clampedUv = clamp(uv + 0.5, 0.001, 0.999);

        // 1. Genuine dark night-time room before Turn On The Lights
        vec3 darkRoom = texture2D(uTexDark, clampedUv).rgb * vec3(0.30, 0.29, 0.36);

        // 2. Crisp, 100% natural full-bright lit room
        vec3 litRoom = clamp(texture2D(uTexLit, clampedUv).rgb * 1.03 + vec3(0.01, 0.008, 0.002), 0.0, 1.0);

        // 3. Main Warm Golden Volumetric Beams Descending From Ceiling
        float reach = mix(0.02, 1.18, uRayLength);
        float g1 = volumetricBeam(clampedUv, vec2(0.50, 1.04), -0.16, 0.17, reach * 1.04, 0.36, 0.030, 0.8) * 0.85;
        float g2 = volumetricBeam(clampedUv, vec2(0.50, 1.04),  0.00, 0.21, reach * 1.08, 0.28, 0.025, 2.1) * 1.00;
        float g3 = volumetricBeam(clampedUv, vec2(0.50, 1.04),  0.16, 0.17, reach * 1.04, 0.34, 0.030, 3.6) * 0.85;
        float mainGoldBeams = clamp((g1 + g2 + g3) * 0.52, 0.0, 1.25) * uRayIntensity;

        // 4. Warm Golden Chandelier Glow & Gradual Natural Illumination Spread
        float dChand = length((clampedUv - vec2(0.50, 0.80)) * vec2(0.92, 1.12));
        float chandHalo = smoothstep(0.42, 0.02, dChand) * uChandelier;
        float spreadRadius = mix(-0.08, 1.58, uSpread);
        float radialSpread = smoothstep(spreadRadius + 0.34, spreadRadius - 0.24, dChand) * smoothstep(0.0, 0.12, uSpread);

        float revealMix = clamp(max(max(chandHalo, radialSpread), max(mainGoldBeams * 0.9, uFullLight)), 0.0, 1.0);
        vec3 color = mix(darkRoom, litRoom, revealMix);

        // Add main warm golden volumetric rays & warm chandelier glow
        vec3 warmGold   = vec3(1.00, 0.89, 0.60);
        vec3 softYellow = vec3(1.00, 0.91, 0.56);
        vec3 softBlue   = vec3(0.42, 0.68, 1.00);
        vec3 softRed    = vec3(1.00, 0.38, 0.48);
        vec3 softPink   = vec3(1.00, 0.58, 0.82);

        color += warmGold * mainGoldBeams * 0.20;
        color += warmGold * chandHalo * 0.14;

        // 5. Luxury Colored Ceiling Spotlights (Soft Yellow, Blue, Red, Pink)
        //    Slowly transitioning & blending naturally — elegant, never disco!
        float blendA = 0.5 + 0.5 * sin(uTime * 0.26);
        float blendB = 0.5 + 0.5 * sin(uTime * 0.22 + 2.1);
        float blendC = 0.5 + 0.5 * sin(uTime * 0.24 + 4.2);

        vec3 tintLeftOuter  = mix(softBlue, softPink, blendA * 0.55);
        vec3 tintLeftInner  = mix(softPink, softYellow, blendB * 0.5);
        vec3 tintRightInner = mix(softRed, softPink, blendC * 0.6);
        vec3 tintRightOuter = mix(softBlue, softYellow, (1.0 - blendA) * 0.45);

        float cBeam1 = volumetricBeam(clampedUv, vec2(0.16, 1.04),  0.22, 0.16, reach * 0.98, 0.30, 0.06, 0.4);
        float cBeam2 = volumetricBeam(clampedUv, vec2(0.36, 1.04),  0.08, 0.15, reach * 0.94, 0.34, 0.05, 1.7);
        float cBeam3 = volumetricBeam(clampedUv, vec2(0.64, 1.04), -0.08, 0.15, reach * 0.94, 0.32, 0.05, 3.1);
        float cBeam4 = volumetricBeam(clampedUv, vec2(0.84, 1.04), -0.22, 0.16, reach * 0.98, 0.29, 0.06, 4.5);

        vec3 coloredBeams =
          tintLeftOuter  * cBeam1 * 0.15 +
          tintLeftInner  * cBeam2 * 0.13 +
          tintRightInner * cBeam3 * 0.13 +
          tintRightOuter * cBeam4 * 0.15;

        // 6. Gentle Moving Luxury Spotlight Sweeping Across Ceiling & Room
        float sweepAngle = sin(uTime * 0.34) * 0.42;
        float movingSpot = volumetricBeam(clampedUv, vec2(0.50, 1.05), sweepAngle, 0.15, reach * 1.02, 0.0, 0.0, 0.0);
        vec3 movingTint = mix(mix(softYellow, softPink, blendB), softBlue, 0.28 * blendA);
        coloredBeams += movingTint * movingSpot * 0.14;

        color += coloredBeams * uPartyLights;

        // 7. Subtle Blue & Pink Ambient Lighting Around Walls & Floral Arch
        float leftWall  = smoothstep(0.46, 0.02, clampedUv.x) * smoothstep(0.14, 0.72, clampedUv.y);
        float rightWall = smoothstep(0.54, 0.98, clampedUv.x) * smoothstep(0.14, 0.72, clampedUv.y);
        float floralArchZone = exp(-pow((clampedUv.y - 0.62) / 0.18, 2.0)) * smoothstep(0.95, 0.15, abs(clampedUv.x - 0.5) * 2.0);

        vec3 wallAmbient =
          mix(softBlue, softPink, blendA) * leftWall * 0.09 +
          mix(softPink, softBlue, blendB) * rightWall * 0.09 +
          mix(softPink, softRed, blendC * 0.5) * floralArchZone * 0.055;

        color += wallAmbient * uPartyLights;

        // Pixel-locked subtle live twinkle on actual fairy lights & chandelier bulbs
        float litLuma = dot(litRoom, vec3(0.299, 0.587, 0.114));
        float fairyMask = smoothstep(0.78, 0.98, litLuma);
        float twinkle = 0.86 + 0.14 * sin(uTime * 2.8 + clampedUv.x * 30.0 + clampedUv.y * 22.0);
        color += vec3(1.0, 0.90, 0.68) * fairyMask * revealMix * twinkle * 0.06;

        // Pixel-locked gentle warm flicker on actual lower floor candle flames
        float lowerZone = smoothstep(0.40, 0.18, clampedUv.y) * smoothstep(0.08, 0.16, clampedUv.y);
        float candleMask = lowerZone * smoothstep(0.72, 0.96, litLuma);
        float flicker = 0.78 + 0.14 * sin(uTime * 7.2 + clampedUv.x * 18.0) + 0.08 * cos(uTime * 11.4 + clampedUv.y * 21.0);
        color += vec3(1.0, 0.84, 0.48) * candleMask * revealMix * flicker * 0.12;

        gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
      }
    `;

    const bgQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: roomUniforms,
        vertexShader: roomVertexShader,
        fragmentShader: roomFragmentShader,
        depthWrite: false,
        depthTest: false
      })
    );
    bgQuad.frustumCulled = false;
    bgQuad.renderOrder = -10;
    roomScene.add(bgQuad);

    // Subtle warm 3D light for the delicate falling rose petals
    roomScene.add(new THREE.AmbientLight(0xfff4e2, 1.1));
    const topLight = new THREE.DirectionalLight(0xffe6b2, 1.2);
    topLight.position.set(0, 5, 4);
    roomScene.add(topLight);

    const visHalfH = Math.tan(THREE.MathUtils.degToRad(21)) * 7.6;
    const visHalfW = visHalfH * aspect;

    // A few delicate small falling rose petals
    const petalGeom = createCuppedPetalPlane();
    const petalTextures = [
      makeVelvetPetalTexture("#ffd2dc", "#d6284c", "rgba(148, 16, 42, 0.85)"),
      makeVelvetPetalTexture("#fff0f3", "#f0a6ba", "rgba(210, 120, 145, 0.82)")
    ];
    petalMats = petalTextures.map((tex) => new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.55,
      metalness: 0.04,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.05,
      opacity: 0.0
    }));

    const petalCount = isMobile ? 7 : 11;
    const petals = [];
    for (let i = 0; i < petalCount; i++) {
      const mesh = new THREE.Mesh(petalGeom, petalMats[i % petalMats.length]);
      const sc = 0.62 + Math.random() * 0.35;
      mesh.scale.set(sc, sc, sc);
      mesh.position.set(
        (Math.random() - 0.5) * Math.max(visHalfW * 2.0, 3.0),
        -2.6 + Math.random() * 5.6,
        -0.4 + Math.random() * 1.4
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      roomScene.add(mesh);
      petals.push({
        mesh,
        vy: 0.0038 + Math.random() * 0.0038,
        swayAmp: 0.0032 + Math.random() * 0.0032,
        swaySpeed: 0.5 + Math.random() * 0.5,
        rx: (Math.random() - 0.5) * 0.012,
        ry: (Math.random() - 0.5) * 0.015,
        rz: (Math.random() - 0.5) * 0.01,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Subtle floating dust particles catching the overhead golden & colored light beams
    const dustCount = isMobile ? 34 : 54;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustPhases = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      dustPositions[i3] = (Math.random() - 0.5) * Math.max(visHalfW * 1.85, 3.2);
      dustPositions[i3 + 1] = -1.4 + Math.random() * 4.4;
      dustPositions[i3 + 2] = -1.0 + Math.random() * 2.2;
      dustPhases[i] = Math.random() * Math.PI * 2;
    }

    const dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustTex = makeGlowTexture("rgba(255,250,226,0.96)", "rgba(255,216,138,0.42)");
    dustMat = new THREE.PointsMaterial({
      size: isMobile ? 0.13 : 0.16,
      map: dustTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    roomScene.add(new THREE.Points(dustGeom, dustMat));

    function onRoomResize() {
      if (!roomRenderer || !roomCamera || !roomUniforms) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      roomCamera.aspect = w / h;
      roomCamera.updateProjectionMatrix();
      roomRenderer.setSize(w, h, false);
      roomUniforms.uResolution.value.set(w, h);
    }
    window.addEventListener("resize", onRoomResize, { passive: true });

    const clock = new THREE.Clock();

    function animateRoom() {
      if (!roomActive || roomOverlay.classList.contains("dismissed")) {
        stopRoom3D();
        return;
      }

      const t = clock.getElapsedTime();
      roomUniforms.uTime.value = t;

      if (lightRevealFactor.value > 0.05) {
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.mesh.position.y -= p.vy;
          p.mesh.position.x += Math.sin(t * p.swaySpeed + p.phase) * p.swayAmp;
          p.mesh.rotation.x += p.rx;
          p.mesh.rotation.y += p.ry;
          p.mesh.rotation.z += p.rz;

          if (p.mesh.position.y < -2.9) {
            p.mesh.position.y = 3.0 + Math.random() * 0.5;
            p.mesh.position.x = (Math.random() - 0.5) * Math.max(visHalfW * 2.0, 3.0);
          }
        }
      }

      if (dustMat && dustMat.opacity > 0.01) {
        const posAttr = dustGeom.attributes.position;
        for (let i = 0; i < dustCount; i++) {
          const i3 = i * 3;
          const ph = dustPhases[i];
          let y = posAttr.array[i3 + 1] + 0.0017;
          if (y > 3.0) y = -1.6;
          posAttr.array[i3 + 1] = y;
          posAttr.array[i3] += Math.sin(t * 0.45 + ph) * 0.0012;
        }
        posAttr.needsUpdate = true;
      }

      roomRenderer.render(roomScene, roomCamera);
      roomRaf = requestAnimationFrame(animateRoom);
    }

    roomRaf = requestAnimationFrame(animateRoom);
  }

  function triggerDynamicLightsSequence() {
    if (lightsTriggered) return;
    lightsTriggered = true;

    if (!roomMounted) {
      mountDarkRoom3D();
    }

    const enterBtn = document.getElementById("enterCakeBtn");
    const tl = gsap.timeline();

    if (roomUniforms && !prefersReducedMotion) {
      // 1. Warm golden chandelier glow ignites first
      tl.to(roomUniforms.uChandelier, { value: 1.0, duration: 0.55, ease: "power2.out" }, 0.0)
        // 2. Main warm golden volumetric beams descend from ceiling
        .to(roomUniforms.uRayIntensity, { value: 1.0, duration: 0.9, ease: "power2.out" }, 0.10)
        .to(roomUniforms.uRayLength, { value: 1.0, duration: 1.35, ease: "power2.out" }, 0.12)
        // 3. Gradual natural full-room illumination
        .to(roomUniforms.uSpread, { value: 1.0, duration: 1.35, ease: "power2.out" }, 0.24)
        .to(roomUniforms.uFullLight, { value: 1.0, duration: 0.95, ease: "power2.out" }, 0.72)
        // 4. Soft luxury colored ceiling spotlights (yellow, blue, red, pink),
        //    gentle moving spotlight & subtle blue/pink wall/floral wash fade in
        .to(roomUniforms.uPartyLights, { value: 1.0, duration: 1.35, ease: "power2.out" }, 0.55)
        // 5. Floating dust particles inside the beams + delicate falling petals
        .to(lightRevealFactor, { value: 1.0, duration: 0.95, ease: "power2.out" }, 0.45)
        .to(dustMat, { opacity: 0.72, duration: 1.15, ease: "power2.out" }, 0.50)
        .to(petalMats, { opacity: 0.85, duration: 1.0, stagger: 0.1, ease: "power2.out" }, 0.65);
    }

    if (enterBtn) {
      tl.fromTo(
        enterBtn,
        { opacity: 0, y: 16, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out" },
        1.65
      );
    }
  }

  window.addEventListener("amina:roomEntered", mountDarkRoom3D, { once: true });
  window.addEventListener("amina:roomLightsOn", triggerDynamicLightsSequence, { once: true });
  window.addEventListener("amina:roomDismissed", stopRoom3D);
})();
