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
    .fromTo(".wifey-polaroid-stage", { opacity: 0, scale: 0.92, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.85, ease: "back.out(1.2)" }, "-=0.4")
    .fromTo(".wifey-wish-box, #countdownCard", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.12, ease: "power2.out" }, "-=0.35");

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
  const ltHead = document.querySelectorAll("#usInEveryLifetime .section-tag, #usInEveryLifetime .membook-heading, #usInEveryLifetime .membook-subtitle, #memoryBookStage");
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
// Single dim base room (room-bg-dark.jpg) illuminated 100% in real time:
//   - No swap to a pre-lit image!
//   - Starts genuinely dim & atmospheric
//   - On "Turn On The Lights":
//       1. Chandelier ignites with warm golden glow
//       2. Clearly visible volumetric light beams (warm gold, yellow, blue,
//          red, pink) travel DOWNWARDS from the ceiling towards the floor
//       3. Beams physically illuminate the chandelier, flowers, balloons,
//          "Happy Birthday Amina", teddy bears & marble floor
//       4. Subtle floating golden dust particles glow inside the beams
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

  let ambientLight = null;
  let hemiLight = null;
  let chandelierLight = null;
  let signWallLight = null;
  let sconceLights = [];
  let sconceGlobeMats = [];
  let sconceHalos = [];
  let candleLights = [];
  let candleFlames = [];
  let beamMats = [];
  let fairyBulbMats = [];
  let fairyHalos = [];
  let chandelierRingMat = null;
  let chandelierBulbMat = null;
  let heartTubeMat = null;
  let heartOuterBloomMat = null;
  let heartGlowMat = null;
  let nameSignMat = null;
  let petals = [];
  let petalMats = [];
  let dustMat = null;
  let dustGeom = null;
  let dustPhases = null;
  let dustCount = 0;

  const camState = { x: 0, y: 0.22, z: 5.25, lookY: 0.45, swayAmp: 0.07 };
  const revealState = { lights: 0, fairy: 0, petals: 0 };

  function makeGlowSpriteTexture(innerColor, midColor, outerColor) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.32, midColor);
    g.addColorStop(0.7, outerColor);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeLuxuryWallTexture(baseTop, baseMid, baseBot, panelCount) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, baseTop);
    grad.addColorStop(0.5, baseMid);
    grad.addColorStop(1, baseBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    for (let x = 0; x < 512; x += 6) {
      ctx.fillStyle = x % 12 === 0 ? "rgba(255, 224, 210, 0.02)" : "rgba(18, 4, 10, 0.03)";
      ctx.fillRect(x, 0, 2, 512);
    }

    for (let i = 0; i < 36; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 512;
      const rr = 28 + Math.random() * 60;
      const rg = ctx.createRadialGradient(rx, ry, 0, rx, ry, rr);
      rg.addColorStop(0, "rgba(255, 215, 195, 0.03)");
      rg.addColorStop(1, "rgba(255, 215, 195, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
    }

    const padX = 26;
    const panelW = (512 - padX * (panelCount + 1)) / panelCount;
    for (let i = 0; i < panelCount; i++) {
      const px = padX + i * (panelW + padX);
      ctx.strokeStyle = "rgba(226, 184, 118, 0.18)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(px, 44, panelW, 276);
      ctx.strokeStyle = "rgba(226, 184, 118, 0.22)";
      ctx.strokeRect(px, 356, panelW, 118);
    }

    ctx.fillStyle = "rgba(220, 178, 112, 0.22)";
    ctx.fillRect(0, 336, 512, 4);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeMarbleFloorTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, 512, 512);
    bg.addColorStop(0, "#1f1018");
    bg.addColorStop(0.45, "#2b1621");
    bg.addColorStop(1, "#180b12");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = "rgba(234, 194, 130, 0.10)";
    ctx.lineWidth = 1;
    for (let k = 0; k <= 512; k += 128) {
      ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, k); ctx.lineTo(512, k); ctx.stroke();
    }

    ctx.lineCap = "round";
    for (let i = 0; i < 28; i++) {
      ctx.beginPath();
      let x = Math.random() * 512;
      let y = Math.random() * 512;
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += (Math.random() - 0.35) * 90;
        y += (Math.random() - 0.35) * 90;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 === 0 ? "rgba(242, 202, 138, 0.16)" : "rgba(250, 218, 228, 0.10)";
      ctx.lineWidth = 0.8 + Math.random() * 1.6;
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Realistic Physical 3D Champagne-Gold LED Neon Lettering:
  // Top line: "HAPPY BIRTHDAY" (small, elegant uppercase)
  // Bottom line: "WIFEY ❤️" (significantly larger, bold, dominant)
  function makeWifeyNeonSignTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    function drawPhysicalLED(text, font, y, cfg) {
      ctx.font = font;

      // 1. Cast shadow onto the acrylic backing plate behind the raised LED letters
      ctx.save();
      ctx.shadowColor = "rgba(8, 1, 5, 0.94)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#3f220a";
      ctx.fillText(text, 512, y + 3);
      ctx.restore();

      // 2. Extruded 3D metallic champagne-gold channel wall
      ctx.save();
      ctx.lineWidth = cfg.channelW;
      ctx.strokeStyle = "#9f6c28";
      ctx.strokeText(text, 512, y + 2);
      ctx.restore();

      // 3. Soft ambient warm champagne-gold LED light reflection
      ctx.save();
      ctx.shadowColor = cfg.outerBloom;
      ctx.shadowBlur = cfg.outerBlur;
      ctx.fillStyle = cfg.midGlow;
      ctx.fillText(text, 512, y);
      ctx.restore();

      // 4. Illuminated champagne-gold LED glass tube
      ctx.save();
      ctx.shadowColor = cfg.midGlow;
      ctx.shadowBlur = cfg.innerBlur;
      ctx.lineWidth = cfg.tubeW;
      ctx.strokeStyle = "#ffd98c";
      ctx.strokeText(text, 512, y);
      ctx.fillStyle = "#fff1cf";
      ctx.fillText(text, 512, y);
      ctx.restore();

      // 5. Crisp white-gold inner LED filament highlight
      ctx.save();
      ctx.shadowColor = "rgba(255, 252, 238, 0.95)";
      ctx.shadowBlur = 4;
      ctx.fillStyle = "#fffef9";
      ctx.fillText(text, 512, y - 1);
      ctx.restore();
    }

    // Small, elegant, centered uppercase top line
    drawPhysicalLED(
      "HAPPY BIRTHDAY",
      '600 46px "Cinzel", "Cormorant Garamond", Georgia, serif',
      176,
      {
        channelW: 4,
        outerBloom: "rgba(255, 198, 120, 0.85)",
        outerBlur: 32,
        midGlow: "rgba(255, 214, 134, 0.95)",
        innerBlur: 12,
        tubeW: 2.2
      }
    );

    // Significantly larger, bold, dominant bottom line
    drawPhysicalLED(
      "WIFEY ❤️",
      '700 138px "Cinzel", "Cormorant Garamond", Georgia, serif',
      316,
      {
        channelW: 7.5,
        outerBloom: "rgba(255, 190, 118, 0.94)",
        outerBlur: 48,
        midGlow: "rgba(255, 216, 132, 1.0)",
        innerBlur: 18,
        tubeW: 3.6
      }
    );

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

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
    ctx.bezierCurveTo(size * 0.36, -size * 0.38, size * 0.42, size * 0.14, 0, size * 0.42);
    ctx.bezierCurveTo(-size * 0.42, size * 0.14, -size * 0.36, -size * 0.38, 0, -size * 0.42);
    ctx.closePath();
    const g = ctx.createRadialGradient(-size * 0.08, -size * 0.12, size * 0.04, 0, 0, size * 0.45);
    g.addColorStop(0, innerHex);
    g.addColorStop(0.55, midHex);
    g.addColorStop(1, edgeHex);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildRoseMesh(scale = 1) {
    const roseGroup = new THREE.Group();
    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xa81234,
      roughness: 0.44,
      metalness: 0.08,
      emissive: 0x380512,
      emissiveIntensity: 0.35
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xd6244c,
      roughness: 0.38,
      metalness: 0.06,
      emissive: 0x480716,
      emissiveIntensity: 0.4
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x204e30,
      roughness: 0.54,
      metalness: 0.05
    });

    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 10, 10), innerMat);
    bud.scale.set(1, 1.15, 1);
    roseGroup.add(bud);

    const petalGeo = new THREE.SphereGeometry(0.085 * scale, 8, 8);
    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? 5 : 7;
      const rad = (ring === 0 ? 0.07 : 0.13) * scale;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + ring * 0.4;
        const p = new THREE.Mesh(petalGeo, ring === 0 ? innerMat : crimsonMat);
        p.scale.set(0.95, 1.15, 0.35);
        p.position.set(Math.cos(ang) * rad, (ring === 0 ? 0.01 : -0.02) * scale, Math.sin(ang) * rad);
        p.lookAt(0, 0.12 * scale, 0);
        roseGroup.add(p);
      }
    }

    const leafGeo = new THREE.ConeGeometry(0.06 * scale, 0.18 * scale, 5);
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + 0.3;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(Math.cos(ang) * 0.16 * scale, -0.08 * scale, Math.sin(ang) * 0.16 * scale);
      leaf.rotation.z = Math.PI * 0.42;
      leaf.rotation.y = -ang;
      roseGroup.add(leaf);
    }

    return roseGroup;
  }

  function stopRoom3D() {
    roomActive = false;
    if (roomRaf) {
      cancelAnimationFrame(roomRaf);
      roomRaf = null;
    }
  }

  function mountDarkRoom3D() {
    if (roomMounted) return;
    roomMounted = true;
    roomActive = true;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const isPortrait = h > w;

    try {
      roomRenderer = new THREE.WebGLRenderer({
        canvas: roomCanvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
      });
    } catch (err) {
      console.warn("3D Room WebGL fallback active:", err);
      roomMounted = false;
      roomActive = false;
      return;
    }
    roomRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    roomRenderer.setSize(w, h, false);
    roomRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    roomRenderer.toneMappingExposure = 1.08;
    roomRenderer.outputColorSpace = THREE.SRGBColorSpace;

    roomScene = new THREE.Scene();
    roomScene.background = new THREE.Color(0x0f040a);
    roomScene.fog = new THREE.FogExp2(0x180710, 0.044);

    roomCamera = new THREE.PerspectiveCamera(isPortrait ? 56 : 45, w / h, 0.1, 40);
    roomCamera.position.set(camState.x, camState.y, camState.z);
    roomCamera.lookAt(0, camState.lookY, -5.2);

    // --- LIGHTING (Rich dark burgundy/maroon atmosphere with warm champagne-gold illumination) ---
    ambientLight = new THREE.AmbientLight(0x341424, 0.34);
    roomScene.add(ambientLight);

    hemiLight = new THREE.HemisphereLight(0xffdfb6, 0x260b18, 0.14);
    roomScene.add(hemiLight);

    chandelierLight = new THREE.PointLight(0xffd592, 0.05, 20, 1.35);
    chandelierLight.position.set(0, 2.35, -1.8);
    roomScene.add(chandelierLight);

    signWallLight = new THREE.PointLight(0xffb4c8, 0.04, 11, 1.45);
    signWallLight.position.set(0, 0.80, -4.15);
    roomScene.add(signWallLight);

    // --- 1. LUXURY DARK BURGUNDY/MAROON ROOM ARCHITECTURE ---
    const backWallTex = makeLuxuryWallTexture("#43162b", "#361022", "#240a16", 3);
    const sideWallTex = makeLuxuryWallTexture("#3a1224", "#2e0d1d", "#1e0812", 4);

    const wallMat = new THREE.MeshStandardMaterial({ map: backWallTex, roughness: 0.70, metalness: 0.09 });
    const sideWallMat = new THREE.MeshStandardMaterial({ map: sideWallTex, roughness: 0.74, metalness: 0.08 });
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x260c18, roughness: 0.82, metalness: 0.07 });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xdcb064,
      roughness: 0.25,
      metalness: 0.84,
      emissive: 0x42280a,
      emissiveIntensity: 0.24
    });

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 7.2), wallMat);
    backWall.position.set(0, 0.85, -5.38);
    roomScene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 7.2), sideWallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-4.35, 0.85, -0.2);
    roomScene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 7.2), sideWallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(4.35, 0.85, -0.2);
    roomScene.add(rightWall);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 11.6), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 3.85, -0.2);
    roomScene.add(ceiling);

    const floorMat = new THREE.MeshStandardMaterial({
      map: makeMarbleFloorTexture(),
      roughness: 0.15,
      metalness: 0.34
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 11.6), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -2.25, -0.2);
    roomScene.add(floor);

    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 0.14), goldTrimMat);
    baseboard.position.set(0, -2.17, -5.30);
    roomScene.add(baseboard);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 0.18), goldTrimMat);
    crown.position.set(0, 3.74, -5.28);
    roomScene.add(crown);

    [-3.15, 3.15].forEach((px) => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.95, 0.18), goldTrimMat);
      pilaster.position.set(px, 0.8, -5.28);
      roomScene.add(pilaster);
    });

    // --- 1B. WARM GOLDEN WALL SCONCES ---
    const warmGlowTex = makeGlowSpriteTexture("rgba(255,250,224,1)", "rgba(255,212,126,0.52)", "rgba(255,178,96,0.10)");
    const sconceConfigs = [
      { x: -2.55, y: 1.15, z: -5.24, addLight: true },
      { x: 2.55, y: 1.15, z: -5.24, addLight: true },
      { x: -4.22, y: 1.35, z: -2.5, addLight: false },
      { x: 4.22, y: 1.35, z: -2.5, addLight: false }
    ];
    sconceConfigs.forEach((sc) => {
      const sconceGroup = new THREE.Group();
      sconceGroup.position.set(sc.x, sc.y, sc.z);

      const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.22, 10), goldTrimMat);
      sconceGroup.add(bracket);

      const globeMat = new THREE.MeshBasicMaterial({ color: 0xffeec4, transparent: true, opacity: 0.18 });
      sconceGlobeMats.push(globeMat);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), globeMat);
      globe.position.y = 0.15;
      sconceGroup.add(globe);

      const haloMat = new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: 0xffd082,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      sconceHalos.push(haloMat);
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(1.35, 1.5, 1);
      halo.position.y = 0.15;
      sconceGroup.add(halo);

      roomScene.add(sconceGroup);

      if (sc.addLight) {
        const sl = new THREE.PointLight(0xffca80, 0.04, 9.0, 1.55);
        sl.position.set(sc.x, sc.y + 0.12, sc.z + 0.45);
        roomScene.add(sl);
        sconceLights.push(sl);
      }
    });

    // --- 2. 3D CRYSTAL & CHAMPAGNE-GOLD CHANDELIER (100% VISIBLE & NATURALLY SUSPENDED ON iPHONE!) ---
    const chandGroup = new THREE.Group();
    const chandY = isPortrait ? 2.52 : 2.68;
    chandGroup.position.set(0, chandY, -1.9);

    chandelierRingMat = new THREE.MeshStandardMaterial({
      color: 0xe6be72,
      roughness: 0.2,
      metalness: 0.88,
      emissive: 0xffc66e,
      emissiveIntensity: 0.08
    });
    chandelierBulbMat = new THREE.MeshBasicMaterial({
      color: 0xfff2cc,
      transparent: true,
      opacity: 0.22
    });

    // Ceiling medallion canopy + slender suspension rod naturally reaching the ceiling
    const rodHeight = Math.max(0.6, 3.85 - chandY);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, rodHeight, 10), chandelierRingMat);
    stem.position.y = rodHeight / 2;
    chandGroup.add(stem);

    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.10, 0.09, 16), chandelierRingMat);
    canopy.position.y = 0.06;
    chandGroup.add(canopy);

    // 2 original concentric gilded rings with sparkling crystal pendants
    const tierRadii = [0.74, 0.44];
    const tierYs = [-0.08, -0.34];
    tierRadii.forEach((rad, ti) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.024, 10, 32), chandelierRingMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = tierYs[ti];
      chandGroup.add(ring);

      // 4 delicate support spokes connecting center stem to upper ring
      if (ti === 0) {
        for (let s = 0; s < 4; s++) {
          const sa = (s / 4) * Math.PI * 2;
          const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, rad, 6), chandelierRingMat);
          spoke.position.set(Math.cos(sa) * rad * 0.5, 0.0, Math.sin(sa) * rad * 0.5);
          spoke.rotation.z = Math.PI / 2;
          spoke.rotation.y = -sa;
          chandGroup.add(spoke);
        }
      }

      const count = ti === 0 ? 12 : 8;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), chandelierBulbMat);
        crystal.scale.set(0.65, 1.55, 0.65);
        crystal.position.set(Math.cos(a) * rad, tierYs[ti] - 0.11, Math.sin(a) * rad);
        chandGroup.add(crystal);
      }
    });

    // Subtle warm golden spotlights descending from the ceiling
    const coneSpecs = [
      { x: 0, z: -1.9, rTop: 0.40, rBot: 2.25, h: 5.4, col: 0xffd796 },
      { x: -2.2, z: -3.2, rTop: 0.24, rBot: 1.45, h: 5.4, col: 0xffcb82 },
      { x: 2.2, z: -3.2, rTop: 0.24, rBot: 1.45, h: 5.4, col: 0xffcb82 }
    ];
    coneSpecs.forEach((cs) => {
      const bMat = new THREE.MeshBasicMaterial({
        color: cs.col,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      beamMats.push(bMat);
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(cs.rTop, cs.rBot, cs.h, 24, 1, true), bMat);
      cone.position.set(cs.x, 0.55, cs.z);
      roomScene.add(cone);
    });

    roomScene.add(chandGroup);

    // --- 3. WARM GOLDEN HANGING FAIRY LIGHTS ALONG BOTH SIDES ---
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x6b4c28, transparent: true, opacity: 0.42 });
    const bulbGeo = new THREE.SphereGeometry(0.036, 8, 8);
    const strandZs = [-4.6, -3.7, -2.8, -1.9, -1.1];

    [-1, 1].forEach((side) => {
      strandZs.forEach((sz, sIdx) => {
        const sx = side * (3.78 - sIdx * 0.11);
        const strandLen = 4.65 - (sIdx % 2) * 0.45;
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, strandLen, 4), wireMat);
        wire.position.set(sx, 3.75 - strandLen / 2, sz);
        roomScene.add(wire);

        const bulbCount = isMobile ? 7 : 9;
        for (let b = 0; b < bulbCount; b++) {
          const frac = (b + 0.5) / bulbCount;
          const by = 3.6 - frac * strandLen;
          const bMat = new THREE.MeshBasicMaterial({ color: 0xffe6a8, transparent: true, opacity: 0.0 });
          fairyBulbMats.push({ mat: bMat, delay: frac * 0.65 + sIdx * 0.06, phase: Math.random() * Math.PI * 2 });
          const bulb = new THREE.Mesh(bulbGeo, bMat);
          bulb.position.set(sx, by, sz);
          roomScene.add(bulb);

          if (b % 2 === 0) {
            const hMat = new THREE.SpriteMaterial({
              map: warmGlowTex,
              color: 0xffd280,
              transparent: true,
              opacity: 0.0,
              depthWrite: false,
              blending: THREE.AdditiveBlending
            });
            fairyHalos.push({ mat: hMat, delay: frac * 0.65 + sIdx * 0.06, phase: Math.random() * Math.PI * 2 });
            const sp = new THREE.Sprite(hMat);
            sp.scale.set(0.36, 0.36, 1);
            sp.position.set(sx, by, sz);
            roomScene.add(sp);
          }
        }
      });
    });

    // --- 4. ONE PROPER WALL-MOUNTED 3D ILLUMINATED LED NEON SIGNBOARD ("HAPPY BIRTHDAY WIFEY ❤️") ---
    // Centered cleanly on the burgundy back wall, realistic physical acrylic/LED glow, zero side borders
    const signCenterY = 0.82;
    const signBoardZ = -4.90;
    const signW = isPortrait ? 3.55 : 4.25;
    const signH = signW * (820 / 960);

    // Subtle physical depth backing plate & 4 brass wall standoffs so the sign sits realistically off the back wall
    const signBackMat = new THREE.MeshStandardMaterial({
      color: 0x240710,
      roughness: 0.45,
      metalness: 0.25,
      transparent: true,
      opacity: 0.0
    });
    const signTex = new THREE.TextureLoader().load("wifey-neon-signboard.png?v=20261228k");
    signTex.colorSpace = THREE.SRGBColorSpace;
    signTex.anisotropy = 4;

    nameSignMat = new THREE.MeshBasicMaterial({
      map: signTex,
      transparent: true,
      opacity: 0.04,
      depthWrite: false
    });
    const nameSignPlane = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), nameSignMat);
    nameSignPlane.position.set(0, signCenterY, signBoardZ + 0.08);
    nameSignPlane.renderOrder = 10;
    roomScene.add(nameSignPlane);

    // Keep references valid for reveal timeline without adding any extra disconnected borders or shapes
    heartTubeMat = signBackMat;
    heartOuterBloomMat = signBackMat;

    // Natural soft warm champagne-gold & blush-pink light halo spilling onto the burgundy wall behind the signboard
    const signHaloTex = makeGlowSpriteTexture(
      "rgba(255,216,184,0.82)",
      "rgba(255,146,182,0.36)",
      "rgba(255,102,148,0.04)"
    );
    heartGlowMat = new THREE.SpriteMaterial({
      map: signHaloTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const heartGlowSprite = new THREE.Sprite(heartGlowMat);
    heartGlowSprite.scale.set(signW * 1.32, signH * 1.32, 1);
    heartGlowSprite.position.set(0, signCenterY, -5.28);
    roomScene.add(heartGlowSprite);

    // --- 5. FLICKERING PILLAR CANDLES & RED ROSE DECORATIONS ---
    const waxMat = new THREE.MeshStandardMaterial({
      color: 0xfff4e6,
      roughness: 0.58,
      metalness: 0.04,
      emissive: 0x5c2e10,
      emissiveIntensity: 0.25
    });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffdf90, transparent: true, opacity: 0.85 });

    const candleSpots = [
      { x: -1.85, z: -4.2, h: 0.56, light: true },
      { x: -1.52, z: -3.95, h: 0.36, light: false },
      { x: -2.25, z: -3.55, h: 0.44, light: false },
      { x: 1.85, z: -4.2, h: 0.56, light: true },
      { x: 1.52, z: -3.95, h: 0.36, light: false },
      { x: 2.25, z: -3.55, h: 0.44, light: false },
      { x: -2.85, z: -2.4, h: 0.42, light: false },
      { x: 2.85, z: -2.4, h: 0.42, light: false },
      { x: -0.95, z: -4.65, h: 0.32, light: false },
      { x: 0.95, z: -4.65, h: 0.32, light: false }
    ];

    candleSpots.forEach((cs) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, cs.h, 12), waxMat);
      body.position.set(cs.x, -2.25 + cs.h / 2, cs.z);
      roomScene.add(body);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 8), flameMat);
      flame.position.set(cs.x, -2.25 + cs.h + 0.07, cs.z);
      roomScene.add(flame);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          color: 0xffb85c,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      halo.scale.set(0.55, 0.55, 1);
      halo.position.set(cs.x, -2.25 + cs.h + 0.08, cs.z);
      roomScene.add(halo);

      candleFlames.push({ flame, halo, baseY: -2.25 + cs.h + 0.07, phase: Math.random() * Math.PI * 2 });

      if (cs.light) {
        const pl = new THREE.PointLight(0xffb45c, 0.22, 6.5, 1.6);
        pl.position.set(cs.x, -2.25 + cs.h + 0.22, cs.z + 0.15);
        roomScene.add(pl);
        candleLights.push({ light: pl, baseIntensity: 1.55, phase: Math.random() * Math.PI * 2 });
      }
    });

    const rosePositions = [
      [-2.85, -2.14, -1.65, 1.25], [-2.62, -2.14, -2.25, 1.15], [-2.95, -2.14, -2.75, 1.2],
      [-2.55, -2.14, -3.25, 1.15], [-2.05, -2.14, -4.05, 1.2], [-1.72, -2.14, -3.72, 1.1],
      [-1.32, -2.14, -4.25, 1.25],
      [2.85, -2.14, -1.65, 1.25], [2.62, -2.14, -2.25, 1.15], [2.95, -2.14, -2.75, 1.2],
      [2.55, -2.14, -3.25, 1.15], [2.05, -2.14, -4.05, 1.2], [1.72, -2.14, -3.72, 1.1],
      [1.32, -2.14, -4.25, 1.25],
      [-0.55, -2.15, -4.75, 1.15], [0.0, -2.14, -4.82, 1.3], [0.55, -2.15, -4.75, 1.15]
    ];
    rosePositions.forEach(([rx, ry, rz, sc]) => {
      const rose = buildRoseMesh(sc);
      rose.position.set(rx, ry, rz);
      rose.rotation.y = Math.random() * Math.PI * 2;
      roomScene.add(rose);
    });

    // --- 6. FLOATING 3D ROSE PETALS STRICTLY BEHIND THE SIGNBOARD (NEVER COVERING TEXT!) ---
    const petalTexs = [
      makeVelvetPetalTexture("#ff7696", "#c81840", "#6c0820"),
      makeVelvetPetalTexture("#ffa4be", "#dc3460", "#841030"),
      makeVelvetPetalTexture("#ff5c7c", "#b00e34", "#5c061a")
    ];
    petalMats = petalTexs.map(
      (tex) =>
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.0,
          side: THREE.DoubleSide,
          depthWrite: false
        })
    );

    const petalGeo = new THREE.PlaneGeometry(0.17, 0.21, 2, 2);
    const pPos = petalGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const px = pPos.getX(i);
      const py = pPos.getY(i);
      pPos.setZ(i, (px * px + py * py) * 1.9);
    }
    petalGeo.computeVertexNormals();

    // Place petals strictly BEHIND the signboard plane (z in [-5.32, -5.04], renderOrder = 2)
    // so they drift naturally across the room behind the neon signboard and NEVER block HAPPY BIRTHDAY or WIFEY ❤️
    const petalCount = isMobile ? 22 : 32;
    for (let i = 0; i < petalCount; i++) {
      const mesh = new THREE.Mesh(petalGeo, petalMats[i % petalMats.length]);
      mesh.position.set(
        (Math.random() - 0.5) * 6.2,
        -1.9 + Math.random() * 5.4,
        -5.30 + Math.random() * 0.26
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const sc = 0.72 + Math.random() * 0.58;
      mesh.scale.set(sc, sc, sc);
      mesh.renderOrder = 2;
      roomScene.add(mesh);
      petals.push({
        mesh,
        vy: 0.0038 + Math.random() * 0.0044,
        swayAmp: 0.0028 + Math.random() * 0.0035,
        swaySpeed: 0.5 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        rx: (Math.random() - 0.5) * 0.013,
        ry: (Math.random() - 0.5) * 0.016,
        rz: (Math.random() - 0.5) * 0.012
      });
    }

    dustCount = isMobile ? 42 : 68;
    const dustPositions = new Float32Array(dustCount * 3);
    dustPhases = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      dustPositions[i3] = (Math.random() - 0.5) * 6.8;
      dustPositions[i3 + 1] = -2.0 + Math.random() * 5.6;
      dustPositions[i3 + 2] = -5.28 + Math.random() * 0.30;
      dustPhases[i] = Math.random() * Math.PI * 2;
    }
    dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    dustMat = new THREE.PointsMaterial({
      size: isMobile ? 0.13 : 0.16,
      map: warmGlowTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const dustPoints = new THREE.Points(dustGeom, dustMat);
    dustPoints.renderOrder = 2;
    roomScene.add(dustPoints);

    function onRoomResize() {
      if (!roomRenderer || !roomCamera) return;
      const rw = window.innerWidth;
      const rh = window.innerHeight;
      roomCamera.fov = rh > rw ? 56 : 45;
      roomCamera.aspect = rw / rh;
      roomCamera.updateProjectionMatrix();
      roomRenderer.setSize(rw, rh, false);
    }
    window.addEventListener("resize", onRoomResize, { passive: true });

    const clock = new THREE.Clock();

    function animateRoom() {
      if (!roomActive || roomOverlay.classList.contains("dismissed")) {
        stopRoom3D();
        return;
      }

      const t = clock.getElapsedTime();

      roomCamera.position.x = camState.x + Math.sin(t * 0.32) * camState.swayAmp;
      roomCamera.position.y = camState.y + Math.sin(t * 0.24) * 0.038;
      roomCamera.position.z = camState.z;
      roomCamera.lookAt(0, camState.lookY, -5.0);

      for (let i = 0; i < candleFlames.length; i++) {
        const cf = candleFlames[i];
        const flick = 0.88 + Math.sin(t * 9.5 + cf.phase) * 0.09 + Math.sin(t * 17.0 + cf.phase * 1.7) * 0.05;
        cf.flame.scale.set(1, flick, 1);
        cf.halo.material.opacity = (0.18 + revealState.lights * 0.40) * flick;
      }
      for (let i = 0; i < candleLights.length; i++) {
        const cl = candleLights[i];
        const flick = 0.92 + Math.sin(t * 8.2 + cl.phase) * 0.08;
        cl.light.intensity = (0.22 + revealState.lights * cl.baseIntensity) * flick;
      }

      if (revealState.fairy > 0.005) {
        for (let i = 0; i < fairyBulbMats.length; i++) {
          const fb = fairyBulbMats[i];
          const prog = Math.max(0, Math.min(1, (revealState.fairy - fb.delay * 0.55) * 2.4));
          const tw = 0.78 + 0.22 * Math.sin(t * 3.1 + fb.phase);
          fb.mat.opacity = prog * tw;
        }
        for (let i = 0; i < fairyHalos.length; i++) {
          const fh = fairyHalos[i];
          const prog = Math.max(0, Math.min(1, (revealState.fairy - fh.delay * 0.55) * 2.4));
          const tw = 0.72 + 0.28 * Math.sin(t * 2.7 + fh.phase);
          fh.mat.opacity = prog * 0.52 * tw;
        }
      }

      if (revealState.lights > 0.1 && heartGlowMat) {
        heartGlowMat.opacity = revealState.lights * (0.34 + 0.06 * Math.sin(t * 2.0));
      }

      if (revealState.petals > 0.02) {
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.mesh.position.y -= p.vy;
          p.mesh.position.x += Math.sin(t * p.swaySpeed + p.phase) * p.swayAmp;
          p.mesh.rotation.x += p.rx;
          p.mesh.rotation.y += p.ry;
          p.mesh.rotation.z += p.rz;
          if (p.mesh.position.y < -2.2) {
            p.mesh.position.y = 3.5 + Math.random() * 0.4;
            p.mesh.position.x = (Math.random() - 0.5) * 6.2;
          }
        }
      }

      if (dustMat && dustMat.opacity > 0.01) {
        const posAttr = dustGeom.attributes.position;
        for (let i = 0; i < dustCount; i++) {
          const i3 = i * 3;
          let y = posAttr.array[i3 + 1] + 0.0020;
          if (y > 3.5) y = -2.0;
          posAttr.array[i3 + 1] = y;
          posAttr.array[i3] += Math.sin(t * 0.5 + dustPhases[i]) * 0.0012;
        }
        posAttr.needsUpdate = true;
      }

      roomRenderer.render(roomScene, roomCamera);
      roomRaf = requestAnimationFrame(animateRoom);
    }

    roomRenderer.render(roomScene, roomCamera);
    roomOverlay.classList.add("room-webgl-ready");
    roomRaf = requestAnimationFrame(animateRoom);
  }

  function triggerDynamicLightsSequence() {
    if (lightsTriggered) return;
    lightsTriggered = true;

    if (!roomMounted) {
      mountDarkRoom3D();
    }

    const litMessage = document.getElementById("roomLitMessage");
    const enterBtn = document.getElementById("enterCakeBtn");
    const tl = gsap.timeline();

    // Balanced dark burgundy/maroon luxury illumination (not overly bright!)
    if (roomMounted && chandelierLight && ambientLight && hemiLight) {
      tl.to(revealState, { lights: 1.0, duration: 1.8, ease: "power2.out" }, 0.0)
        .to(revealState, { fairy: 1.0, duration: 1.9, ease: "power2.out" }, 0.15)
        .to(ambientLight, { intensity: 1.38, duration: 1.65, ease: "power2.out" }, 0.05)
        .to(hemiLight, { intensity: 0.96, duration: 1.65, ease: "power2.out" }, 0.08)
        .to(chandelierLight, { intensity: 6.4, duration: 1.5, ease: "power2.out" }, 0.08)
        .to(signWallLight, { intensity: 2.9, duration: 1.5, ease: "power2.out" }, 0.35)
        .to(sconceLights, { intensity: 2.1, duration: 1.5, stagger: 0.12, ease: "power2.out" }, 0.2)
        .to(sconceGlobeMats, { opacity: 0.94, duration: 1.1, stagger: 0.08, ease: "power2.out" }, 0.18)
        .to(sconceHalos, { opacity: 0.54, duration: 1.3, stagger: 0.08, ease: "power2.out" }, 0.22)
        .to(chandelierRingMat, { emissiveIntensity: 0.72, duration: 1.2, ease: "power2.out" }, 0.08)
        .to(chandelierBulbMat, { opacity: 0.96, duration: 1.0, ease: "power2.out" }, 0.08)
        .to(beamMats, { opacity: 0.05, duration: 1.4, stagger: 0.12, ease: "power2.out" }, 0.25)
        .to(nameSignMat, { opacity: 1.0, duration: 1.15, ease: "power2.out" }, 0.42)
        .to(heartGlowMat, { opacity: 0.36, duration: 1.3, ease: "power2.out" }, 0.45)
        .to(nameSignMat, { opacity: 1.0, duration: 1.2, ease: "power2.out" }, 0.60)
        .to(camState, { z: 4.18, y: 0.22, lookY: 0.52, swayAmp: 0.15, duration: 2.5, ease: "power2.inOut" }, 0.15)
        .to(revealState, { petals: 1.0, duration: 1.0, ease: "power2.out" }, 0.65)
        .to(petalMats, { opacity: 0.88, duration: 1.1, stagger: 0.1, ease: "power2.out" }, 0.7)
        .to(dustMat, { opacity: 0.72, duration: 1.2, ease: "power2.out" }, 0.6);
    }

    if (litMessage) {
      tl.call(() => { litMessage.hidden = false; }, null, 1.3)
        .fromTo(
          litMessage,
          { opacity: 0, y: 18, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: "power3.out" },
          1.32
        );
    }

    if (enterBtn) {
      tl.call(() => { enterBtn.classList.remove("hidden"); }, null, 1.75)
        .fromTo(
          enterBtn,
          { opacity: 0, y: 16, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out" },
          1.78
        );
    }
  }

  window.addEventListener("amina:roomEntered", mountDarkRoom3D, { once: true });
  window.addEventListener("amina:roomLightsOn", triggerDynamicLightsSequence, { once: true });
  window.addEventListener("amina:roomDismissed", stopRoom3D);

  if (roomOverlay.classList.contains("active")) {
    mountDarkRoom3D();
    if (roomOverlay.classList.contains("lights-on")) {
      triggerDynamicLightsSequence();
    }
  }
})();

// === CINEMATIC 3D LUXURY ENVELOPE ENTRANCE (GSAP + PARTICLES) ===
(function initCinematicEnvelopeEntrance() {
  const introEl = document.getElementById("cinematicEnvelopeIntro");
  const canvas = document.getElementById("cinematicEnvCanvas");
  const env3D = document.getElementById("luxEnv3D");
  const envFlap = document.getElementById("luxEnvFlap");
  const envCard = document.getElementById("luxEnvCard");
  const envCardGlow = envCard ? envCard.querySelector(".lux-env-card-glow") : null;
  const envLight = document.getElementById("luxEnvInnerLight");
  const heartSeal = document.getElementById("luxHeartSeal");
  const waxHalfLeft = document.getElementById("waxHalfLeft");
  const waxHalfRight = document.getElementById("waxHalfRight");
  const waxCrackFlash = document.getElementById("waxCrackFlash");
  const headingEl = document.getElementById("cinematicEnvHeading");
  const openBtn = document.getElementById("openCinematicEnvBtn");
  const continueBtn = document.getElementById("continueFromEnvelopeBtn");
  const btnRipple = document.getElementById("cinematicEnvBtnRipple");
  const veilEl = document.getElementById("cinematicEnvVeil");
  const raysEl = document.getElementById("cinematicEnvRays");
  const ambientGlow = document.getElementById("luxEnvAmbientGlow");
  const envShadow = document.getElementById("luxEnvShadow");

  if (!introEl || !env3D || !openBtn) {
    document.body.classList.remove("env-intro-active");
    return;
  }

  let openingStarted = false;
  let transitionCompleted = false;
  let animRunning = true;
  let rafId = null;

  // Smooth 60fps Canvas2D: Golden Floating Dust + Realistic Falling Rose Petals
  const ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
  let W = 0;
  let H = 0;
  const dust = [];
  const petals = [];
  const burstParticles = [];

  function resizeIntroCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedIntroParticles() {
    dust.length = 0;
    petals.length = 0;
    const dustCount = isMobile ? 34 : 56;
    for (let i = 0; i < dustCount; i++) {
      dust.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.8 + Math.random() * 1.9,
        vy: -(0.12 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 0.14,
        phase: Math.random() * Math.PI * 2,
        speed: 0.75 + Math.random() * 1.35,
        gold: Math.random() < 0.82
      });
    }

    const petalCount = isMobile ? 11 : 17;
    const petalPalettes = [
      ["#d43860", "#8e1535"],
      ["#f2b2c6", "#c96886"],
      ["#b51d44", "#6e0a24"]
    ];
    for (let i = 0; i < petalCount; i++) {
      petals.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: 6.5 + Math.random() * 6.0,
        vy: 0.30 + Math.random() * 0.42,
        swayAmp: 0.40 + Math.random() * 0.55,
        swayFreq: 0.42 + Math.random() * 0.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.8 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        palette: petalPalettes[i % petalPalettes.length]
      });
    }
  }

  function spawnEnvelopeMagicBurst() {
    if (!W || !H) return;
    const rect = env3D.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.42;
    const count = isMobile ? 44 : 70;
    for (let i = 0; i < count; i++) {
      const isPetal = i % 6 === 0;
      const ang = -Math.PI * 0.86 + Math.random() * (Math.PI * 0.72);
      const spd = 1.1 + Math.random() * 3.4;
      burstParticles.push({
        kind: isPetal ? "petal" : "gold",
        x: cx + (Math.random() - 0.5) * rect.width * 0.45,
        y: cy + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.65,
        size: isPetal ? (6.2 + Math.random() * 4.8) : (1.3 + Math.random() * 2.5),
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.06,
        life: 1.0,
        decay: 0.0075 + Math.random() * 0.0085
      });
    }
  }

  function drawVelvetPetal(c, x, y, sz, rot, scaleY, colLight, colDark, alpha) {
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(rot);
    c.scale(1, Math.max(0.35, Math.abs(scaleY)));
    const grad = c.createRadialGradient(-sz * 0.15, -sz * 0.2, sz * 0.06, 0, 0, sz * 0.78);
    grad.addColorStop(0, colLight);
    grad.addColorStop(1, colDark);
    c.beginPath();
    c.moveTo(0, -sz * 0.68);
    c.bezierCurveTo(sz * 0.58, -sz * 0.56, sz * 0.64, sz * 0.28, 0, sz * 0.70);
    c.bezierCurveTo(-sz * 0.64, sz * 0.28, -sz * 0.58, -sz * 0.56, 0, -sz * 0.68);
    c.closePath();
    c.fillStyle = grad;
    c.fill();
    c.restore();
  }

  if (canvas && ctx) {
    resizeIntroCanvas();
    seedIntroParticles();
    window.addEventListener("resize", resizeIntroCanvas, { passive: true });

    let tSec = 0;
    function tickIntroCanvas() {
      if (!animRunning) return;
      tSec += 0.016;
      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        d.y += d.vy;
        d.x += d.vx + Math.sin(tSec * 0.55 + d.phase) * 0.11;
        if (d.y < -12) { d.y = H + 12; d.x = Math.random() * W; }
        if (d.x < -12) d.x = W + 12;
        if (d.x > W + 12) d.x = -12;
        const alpha = 0.22 + 0.52 * (0.5 + 0.5 * Math.sin(tSec * d.speed + d.phase));
        const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 3.1);
        if (d.gold) {
          g.addColorStop(0, `rgba(255, 246, 212, ${alpha.toFixed(3)})`);
          g.addColorStop(0.5, `rgba(242, 198, 114, ${(alpha * 0.42).toFixed(3)})`);
        } else {
          g.addColorStop(0, `rgba(255, 224, 234, ${alpha.toFixed(3)})`);
          g.addColorStop(0.5, `rgba(242, 158, 186, ${(alpha * 0.36).toFixed(3)})`);
        }
        g.addColorStop(1, "rgba(255, 220, 140, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.vy;
        p.x += Math.sin(tSec * p.swayFreq + p.phase) * p.swayAmp;
        p.rot += p.rotSpeed;
        if (p.y > H + 22) { p.y = -20; p.x = Math.random() * W; }
        const flip = Math.cos(tSec * p.flipSpeed + p.flipPhase);
        drawVelvetPetal(ctx, p.x, p.y, p.size, p.rot, flip, p.palette[0], p.palette[1], 0.78);
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.018;
        b.vx *= 0.992;
        b.rot += b.rotSpeed;
        b.life -= b.decay;
        if (b.life <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        if (b.kind === "petal") {
          drawVelvetPetal(ctx, b.x, b.y, b.size, b.rot, 0.82, "#f4b0c6", "#b8244a", b.life * 0.88);
        } else {
          const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.size * 3.2);
          g.addColorStop(0, `rgba(255, 250, 226, ${(b.life * 0.96).toFixed(3)})`);
          g.addColorStop(0.5, `rgba(248, 204, 112, ${(b.life * 0.55).toFixed(3)})`);
          g.addColorStop(1, "rgba(248, 204, 112, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tickIntroCanvas);
    }
    rafId = requestAnimationFrame(tickIntroCanvas);
  }

  // Gentle luxury idle float (GPU transform only)
  const idleFloat = !prefersReducedMotion
    ? gsap.to(env3D, {
        y: -6,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      })
    : null;

  // Clean staggered load reveal
  if (!prefersReducedMotion) {
    gsap.fromTo(headingEl, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay: 0.1 });
    gsap.fromTo(env3D, { opacity: 0, scale: 0.94, y: 14 }, { opacity: 1, scale: 1, y: 0, duration: 1.0, ease: "power3.out", delay: 0.22 });
    gsap.fromTo(openBtn, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", delay: 0.38 });
  }

  function finishIntroOnce() {
    if (transitionCompleted) return;
    transitionCompleted = true;
    animRunning = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener("resize", resizeIntroCanvas);
    document.body.classList.remove("env-intro-active");
    introEl.classList.add("is-done");
    introEl.setAttribute("aria-hidden", "true");
  }

  function openCinematicEnvelope(e) {
    if (e) e.stopPropagation();
    if (openingStarted || transitionCompleted) return;
    openingStarted = true;
    openBtn.disabled = true;
    if (heartSeal) heartSeal.disabled = true;
    if (idleFloat) idleFloat.kill();

    // Start Ishqa background music synchronously inside the click gesture
    window.dispatchEvent(new CustomEvent("amina:envelopeOpeningStarted"));

    let flapDroppedBehind = false;

    const tl = gsap.timeline();

    // 1. Tactile luxury button response + subtle physical envelope response
    tl.to(openBtn, {
      scale: 0.95,
      duration: 0.12,
      ease: "power2.out"
    }, 0.0)
      .to(env3D, {
        scale: 0.985,
        y: 3,
        duration: 0.14,
        ease: "power2.out"
      }, 0.02)
      .to(env3D, {
        scale: 1,
        y: 0,
        duration: 0.24,
        ease: "power2.out"
      }, 0.16)
      .to(openBtn, {
        scale: 1.03,
        duration: 0.18,
        ease: "power2.out"
      }, 0.12);

    if (btnRipple) {
      tl.fromTo(
        btnRipple,
        { scale: 0.2, opacity: 0.9 },
        { scale: 14, opacity: 0, duration: 0.55, ease: "power2.out" },
        0.02
      );
    }

    // Smoothly clear button & heading so eyes stay on the 3D envelope
    tl.to([openBtn, headingEl], {
      opacity: 0,
      y: 10,
      duration: 0.42,
      ease: "power2.inOut"
    }, 0.26);

    // 2. Heart-shaped golden wax seal flashes & breaks cleanly into two sculpted halves
    if (waxCrackFlash) {
      tl.to(waxCrackFlash, {
        opacity: 1,
        scaleY: 1.15,
        duration: 0.22,
        ease: "power2.out"
      }, 0.24)
        .to(waxCrackFlash, {
          opacity: 0,
          duration: 0.26,
          ease: "power2.in"
        }, 0.46);
    }

    if (waxHalfLeft && waxHalfRight) {
      tl.to(waxHalfLeft, {
        x: -20,
        y: -8,
        rotation: -18,
        opacity: 0,
        scale: 0.82,
        duration: 0.52,
        ease: "power2.inOut"
      }, 0.34)
        .to(waxHalfRight, {
          x: 20,
          y: -8,
          rotation: 18,
          opacity: 0,
          scale: 0.82,
          duration: 0.52,
          ease: "power2.inOut"
        }, 0.34);
    }

    // 3. Envelope settles slightly downward to make generous room for the rising card on iPhone
    tl.to(env3D, {
      y: 26,
      duration: 1.0,
      ease: "power2.inOut"
    }, 0.52);
    if (envShadow) {
      tl.to(envShadow, {
        scaleX: 0.92,
        opacity: 0.55,
        duration: 1.0,
        ease: "power2.inOut"
      }, 0.52);
    }

    // 4. Top envelope flap slowly and realistically rotates open in 3D (z-index drops at exact 90deg edge!)
    const flapProxy = { deg: 0 };
    tl.to(flapProxy, {
      deg: 178,
      duration: 1.35,
      ease: "power2.inOut",
      onUpdate: () => {
        if (!envFlap) return;
        envFlap.style.transform = `rotateX(${flapProxy.deg.toFixed(2)}deg)`;
        if (!flapDroppedBehind && flapProxy.deg >= 90) {
          flapDroppedBehind = true;
          envFlap.style.zIndex = "2";
        }
      }
    }, 0.68);

    // 5. Warm golden light blooms softly + delicate sparkles & petals rise + invitation card emerges slowly & stays FULLY OPEN
    tl.call(spawnEnvelopeMagicBurst, [], 1.45)
      .to(envLight, {
        opacity: 0.88,
        scale: 1.15,
        duration: 1.35,
        ease: "power2.out"
      }, 1.35)
      .to(ambientGlow, {
        opacity: 1,
        scale: 1.36,
        duration: 1.35,
        ease: "power2.out"
      }, 1.35);

    if (raysEl) {
      tl.to(raysEl, {
        opacity: 0.58,
        duration: 1.35,
        ease: "power2.out"
      }, 1.35);
    }

    if (envCard) {
      tl.to(envCard, {
        y: -122,
        scale: 1.06,
        duration: 1.85,
        ease: "power2.out"
      }, 1.48);
    }
    if (envCardGlow) {
      tl.to(envCardGlow, {
        opacity: 1,
        duration: 1.25,
        ease: "power2.out"
      }, 1.65);
    }

    // 6. Card stays FULLY OPEN indefinitely for comfortable reading — reveal subtle "Continue ❤️" button when ready!
    tl.call(() => {
      openBtn.style.pointerEvents = "none";
      if (continueBtn) {
        continueBtn.hidden = false;
        gsap.fromTo(
          continueBtn,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }
        );
      }
    }, [], 3.55);
  }

  // Only proceed to the birthday room when the user clicks "Continue ❤️" (no auto-skip!)
  let continueTriggered = false;
  function proceedFromOpenEnvelope() {
    if (continueTriggered || transitionCompleted) return;
    continueTriggered = true;
    if (continueBtn) continueBtn.disabled = true;

    const exitTl = gsap.timeline({
      onComplete: finishIntroOnce
    });
    exitTl.to(veilEl, {
      opacity: 0.96,
      duration: 0.55,
      ease: "power2.inOut",
      onComplete: () => {
        window.dispatchEvent(new CustomEvent("amina:envelopeOpeningComplete"));
      }
    }, 0.0)
      .to(introEl, {
        opacity: 0,
        duration: 0.72,
        ease: "power2.out"
      }, 0.58);
  }

  openBtn.addEventListener("click", openCinematicEnvelope);
  if (heartSeal) heartSeal.addEventListener("click", openCinematicEnvelope);
  if (continueBtn) continueBtn.addEventListener("click", proceedFromOpenEnvelope);
})();

// === FINAL BURGUNDY LUXURY INTERACTIONS (WIFEY 3D FRAME, 4-PHOTO CAROUSEL, 3D MEMORY BOOK) ===
(function initFinalLuxuryInteractions() {
  // 1. FOR MY BEAUTIFUL WIFEY — Floating Polaroid/Glass 3D Flip Animation
  const wifeyFrame = document.getElementById("wifeyInteractiveFrame");
  if (wifeyFrame) {
    let wifeyFlipped = false;
    let wifeyFlipping = false;

    const floatTween = !prefersReducedMotion
      ? gsap.to(wifeyFrame, {
          y: -6,
          duration: 2.7,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        })
      : null;

    const triggerWifeyFlip = () => {
      if (wifeyFlipping) return;
      wifeyFlipping = true;
      wifeyFlipped = !wifeyFlipped;
      const targetRot = wifeyFlipped ? 180 : 0;

      if (!prefersReducedMotion) {
        if (floatTween) floatTween.pause();
        gsap.to(wifeyFrame, {
          rotateY: targetRot,
          scale: wifeyFlipped ? 1.03 : 1.0,
          duration: 0.85,
          ease: "power3.inOut",
          onComplete: () => {
            wifeyFlipping = false;
            if (!wifeyFlipped && floatTween) floatTween.resume();
          }
        });
      } else {
        wifeyFrame.style.transform = `rotateY(${targetRot}deg)`;
        wifeyFlipping = false;
      }
    };

    wifeyFrame.addEventListener("click", triggerWifeyFlip);
    wifeyFrame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerWifeyFlip();
      }
    });
  }

  // Smooth GSAP entrance for the Favorite Person gallery when tapping "Explore Your Gallery"
  const galleryInviteBtn = document.getElementById("heroScrollCue");
  const carouselShell = document.getElementById("aminaCarouselShell");
  if (galleryInviteBtn && carouselShell && !prefersReducedMotion) {
    galleryInviteBtn.addEventListener("click", () => {
      gsap.fromTo(
        carouselShell,
        { opacity: 0.4, y: 26, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out", delay: 0.25 }
      );
    });
  }

  // 2. MY FOREVER FAVOURITE PERSON — 4-Photo Luxury Interactive Carousel
  const carTrack = document.getElementById("aminaGalleryGrid");
  const carViewport = document.getElementById("aminaCarouselViewport");
  const carPrev = document.getElementById("aminaCarPrev");
  const carNext = document.getElementById("aminaCarNext");
  const carDots = Array.from(document.querySelectorAll("#aminaCarDots .lux-car-dot"));
  const carSlides = carTrack ? Array.from(carTrack.querySelectorAll(".lux-slide")) : [];

  if (carTrack && carSlides.length > 0) {
    let currentSlide = 0;
    const totalSlides = carSlides.length;

    function goToSlide(idx) {
      currentSlide = (idx + totalSlides) % totalSlides;
      carTrack.style.transform = `translate3d(-${currentSlide * 100}%, 0, 0)`;
      carSlides.forEach((s, i) => s.classList.toggle("is-active", i === currentSlide));
      carDots.forEach((d, i) => d.classList.toggle("active", i === currentSlide));
    }

    if (carPrev) carPrev.addEventListener("click", () => goToSlide(currentSlide - 1));
    if (carNext) carNext.addEventListener("click", () => goToSlide(currentSlide + 1));
    carDots.forEach((dot, i) => dot.addEventListener("click", () => goToSlide(i)));

    if (carViewport) {
      let touchStartX = 0;
      let touchStartY = 0;
      carViewport.addEventListener("touchstart", (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      carViewport.addEventListener("touchend", (e) => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          goToSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
        }
      }, { passive: true });
    }
  }

  // 3. OUR LITTLE BOOK OF MEMORIES — 5-Memory Interactive 3D Scrapbook (3 Photos + 2 MP4 Videos w/ Original Audio)
  const bookCover = document.getElementById("memoryBookCover");
  const pagesShell = document.getElementById("memoryBookPagesShell");
  const turnLeaf = document.getElementById("memBookTurnLeaf");
  const bookImg = document.getElementById("memBookImg");
  const bookVideoWrap = document.getElementById("memBookVideoWrap");
  const bookVideo = document.getElementById("memBookVideo");
  const bookVideoOverlay = document.getElementById("memBookVideoPlayOverlay");
  const bookVideoBar = document.getElementById("memBookVideoBar");
  const bookVidPlayBtn = document.getElementById("memBookVidPlayBtn");
  const bookVidMuteBtn = document.getElementById("memBookVidMuteBtn");
  const bookCaption = document.getElementById("memBookCaption");
  const bookChapter = document.getElementById("memBookChapter");
  const bookCounter = document.getElementById("memBookCounter");
  const closedHint = document.getElementById("memBookClosedHint");
  const swipeHint = document.getElementById("memBookSwipeHint");
  const bookControls = document.getElementById("memBookControls");
  const prevBtn = document.getElementById("memBookPrevBtn");
  const nextBtn = document.getElementById("memBookNextBtn");
  const bookDots = Array.from(document.querySelectorAll("#memBookDots .mb-dot"));

  if (bookCover && pagesShell && bookImg && bookCaption) {
    const MEMORY_PAGES = [
      {
        type: "photo",
        chapter: "Memory I",
        src: "memory-1.jpg",
        alt: "Us together in the rain",
        caption: "In the rain, right beside you — my favourite place in the whole world ❤️"
      },
      {
        type: "video",
        chapter: "Memory II • Video",
        src: "memory-video-1.mp4",
        poster: "memory-video-1-poster.jpg",
        caption: "Twirling in your arms — my whole heart belongs to you ❤️"
      },
      {
        type: "photo",
        chapter: "Memory III",
        src: "memory-2.jpg",
        alt: "Every quiet moment together",
        caption: "Every quiet moment feels brighter with you by my side ✨"
      },
      {
        type: "video",
        chapter: "Memory IV • Video",
        src: "memory-video-2.mp4",
        poster: "memory-video-2-poster.jpg",
        caption: "Made for each other, in every dance & every lifetime ✨"
      },
      {
        type: "photo",
        chapter: "Memory V",
        src: "memory-4.jpg",
        alt: "Safe in my arms forever",
        caption: "Safe in my arms — my home, my peace, my forever ❤️"
      }
    ];

    let isBookOpen = false;
    let pageIdx = 0;
    let isTurning = false;

    function updateVideoControlLabels() {
      if (!bookVideo) return;
      const playing = !bookVideo.paused && !bookVideo.ended;
      if (bookVideoOverlay) bookVideoOverlay.hidden = playing;
      if (bookVidPlayBtn) bookVidPlayBtn.textContent = playing ? "⏸ Pause" : "▶ Play";
      if (bookVidMuteBtn) bookVidMuteBtn.textContent = bookVideo.muted ? "🔇 Muted" : "🔊 Sound On";
    }

    function stopMemoryVideo() {
      if (!bookVideo) return;
      if (!bookVideo.paused) {
        bookVideo.pause();
      }
      window.dispatchEvent(new CustomEvent("amina:memoryVideoStop"));
      updateVideoControlLabels();
    }

    function playMemoryVideoWithSound() {
      if (!bookVideo) return;
      // Preserve original audio — never auto-mute
      bookVideo.muted = false;
      bookVideo.volume = 1.0;
      window.dispatchEvent(new CustomEvent("amina:memoryVideoPlay"));
      const playPromise = bookVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          updateVideoControlLabels();
        });
      }
      updateVideoControlLabels();
    }

    if (bookVideo) {
      bookVideo.muted = false;
      bookVideo.volume = 1.0;

      bookVideo.addEventListener("play", () => {
        window.dispatchEvent(new CustomEvent("amina:memoryVideoPlay"));
        updateVideoControlLabels();
      });
      bookVideo.addEventListener("pause", () => {
        window.dispatchEvent(new CustomEvent("amina:memoryVideoStop"));
        updateVideoControlLabels();
      });
      bookVideo.addEventListener("ended", () => {
        window.dispatchEvent(new CustomEvent("amina:memoryVideoStop"));
        updateVideoControlLabels();
      });
      bookVideo.addEventListener("volumechange", updateVideoControlLabels);

      if (bookVideoOverlay) {
        bookVideoOverlay.addEventListener("click", (e) => {
          e.stopPropagation();
          playMemoryVideoWithSound();
        });
      }

      if (bookVidPlayBtn) {
        bookVidPlayBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (bookVideo.paused || bookVideo.ended) {
            playMemoryVideoWithSound();
          } else {
            bookVideo.pause();
          }
        });
      }

      if (bookVidMuteBtn) {
        bookVidMuteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          bookVideo.muted = !bookVideo.muted;
          if (!bookVideo.muted) bookVideo.volume = 1.0;
          updateVideoControlLabels();
        });
      }

      // Prevent taps on the video player or control bar from accidentally flipping the page
      if (bookVideoWrap) {
        bookVideoWrap.addEventListener("click", (e) => e.stopPropagation());
      }
      if (bookVideoBar) {
        bookVideoBar.addEventListener("click", (e) => e.stopPropagation());
      }
    }

    function syncBookUI() {
      const p = MEMORY_PAGES[pageIdx];
      stopMemoryVideo();

      if (p.type === "video" && bookVideo && bookVideoWrap) {
        bookImg.hidden = true;
        bookVideoWrap.hidden = false;
        if (bookVideoBar) bookVideoBar.hidden = false;

        // Load selected video without autoplay & with original unmuted audio
        if (bookVideo.getAttribute("src") !== p.src) {
          bookVideo.setAttribute("src", p.src);
          bookVideo.setAttribute("poster", p.poster || "");
          bookVideo.load();
        }
        bookVideo.muted = false;
        bookVideo.volume = 1.0;
        bookVideo.currentTime = 0;
        updateVideoControlLabels();
      } else {
        if (bookVideoWrap) bookVideoWrap.hidden = true;
        if (bookVideoBar) bookVideoBar.hidden = true;
        bookImg.hidden = false;
        bookImg.src = p.src;
        bookImg.alt = p.alt || "Our Memory";
      }

      bookCaption.textContent = p.caption;
      if (bookChapter) bookChapter.textContent = p.chapter;
      if (bookCounter) bookCounter.textContent = `${pageIdx + 1} / ${MEMORY_PAGES.length}`;
      bookDots.forEach((d, i) => d.classList.toggle("active", i === pageIdx));
      if (prevBtn) prevBtn.disabled = pageIdx === 0;
      if (nextBtn) nextBtn.textContent = pageIdx === MEMORY_PAGES.length - 1 ? "Close Book ✦" : "Next →";
    }

    function openMemoryBook() {
      if (isBookOpen || isTurning) return;
      isBookOpen = true;
      isTurning = true;
      pageIdx = 0;
      syncBookUI();

      if (closedHint) closedHint.hidden = true;
      const coverProxy = { deg: 0 };
      gsap.to(coverProxy, {
        deg: -172,
        duration: 1.15,
        ease: "power3.inOut",
        onUpdate: () => {
          bookCover.style.transform = `rotateY(${coverProxy.deg.toFixed(2)}deg)`;
        },
        onComplete: () => {
          bookCover.style.pointerEvents = "none";
          bookCover.style.opacity = "0";
          if (bookControls) bookControls.hidden = false;
          if (swipeHint) swipeHint.hidden = false;
          isTurning = false;
        }
      });
    }

    function closeMemoryBook() {
      if (!isBookOpen || isTurning) return;
      stopMemoryVideo();
      isTurning = true;
      if (bookControls) bookControls.hidden = true;
      if (swipeHint) swipeHint.hidden = true;
      bookCover.style.opacity = "1";
      bookCover.style.pointerEvents = "auto";
      const coverProxy = { deg: -172 };
      gsap.to(coverProxy, {
        deg: 0,
        duration: 0.95,
        ease: "power3.inOut",
        onUpdate: () => {
          bookCover.style.transform = `rotateY(${coverProxy.deg.toFixed(2)}deg)`;
        },
        onComplete: () => {
          isBookOpen = false;
          isTurning = false;
          if (closedHint) closedHint.hidden = false;
        }
      });
    }

    function turnPage(dir) {
      if (!isBookOpen || isTurning) return;
      const nextIdx = pageIdx + dir;
      if (nextIdx < 0) return;
      if (nextIdx >= MEMORY_PAGES.length) {
        closeMemoryBook();
        return;
      }

      // Immediately pause any playing video before leaving its page
      stopMemoryVideo();
      isTurning = true;

      if (turnLeaf && !prefersReducedMotion) {
        const startDeg = dir > 0 ? 0 : -172;
        const endDeg = dir > 0 ? -172 : 0;
        const leafProxy = { deg: startDeg };
        gsap.set(turnLeaf, { opacity: 0.96 });
        let swapped = false;

        gsap.to(leafProxy, {
          deg: endDeg,
          duration: 0.72,
          ease: "power2.inOut",
          onUpdate: () => {
            turnLeaf.style.transform = `rotateY(${leafProxy.deg.toFixed(2)}deg)`;
            if (!swapped && Math.abs(leafProxy.deg + 86) < 28) {
              swapped = true;
              pageIdx = nextIdx;
              syncBookUI();
            }
          },
          onComplete: () => {
            if (!swapped) {
              pageIdx = nextIdx;
              syncBookUI();
            }
            gsap.to(turnLeaf, { opacity: 0, duration: 0.18, onComplete: () => { isTurning = false; } });
          }
        });
      } else {
        pageIdx = nextIdx;
        syncBookUI();
        isTurning = false;
      }
    }

    bookCover.addEventListener("click", openMemoryBook);
    bookCover.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openMemoryBook();
      }
    });

    if (prevBtn) prevBtn.addEventListener("click", () => turnPage(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => turnPage(1));
    bookDots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        if (!isBookOpen || isTurning || i === pageIdx) return;
        turnPage(i - pageIdx);
      });
    });

    // Swipe left/right to turn pages smoothly on iPhone (even from a video page!)
    let bTouchX = 0;
    let bTouchY = 0;
    pagesShell.addEventListener("touchstart", (e) => {
      if (!isBookOpen || e.touches.length !== 1) return;
      bTouchX = e.touches[0].clientX;
      bTouchY = e.touches[0].clientY;
    }, { passive: true });

    pagesShell.addEventListener("touchend", (e) => {
      if (!isBookOpen || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - bTouchX;
      const dy = e.changedTouches[0].clientY - bTouchY;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        turnPage(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    // Tap left/right margin on photo pages to turn pages; video pages use arrows/swipe/dots
    pagesShell.addEventListener("click", (e) => {
      if (!isBookOpen || isTurning) return;
      if (MEMORY_PAGES[pageIdx].type === "video") return;
      const rect = pagesShell.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(rect.width, 1);
      turnPage(relX < 0.34 ? -1 : 1);
    });
  }

  // ========================================================================
  // 8. THE MAGICAL ROSE GIFT — REAL 3D BURGUNDY GIFT BOX & EMERGING BOUQUET
  // ========================================================================
  let giftInitialized = false;
  let giftOpenedState = false;
  let giftTriggerOpen = null;

  function makeGiftGlowSpriteTexture(c1, c2, c3) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, c1);
    g.addColorStop(0.42, c2);
    g.addColorStop(1, c3);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeWifeyRibbonTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 220;
    const ctx = c.getContext("2d");

    // Blush-champagne silk satin ribbon gradient
    const bg = ctx.createLinearGradient(0, 0, 1024, 0);
    bg.addColorStop(0, "#e9b9c8");
    bg.addColorStop(0.25, "#f8d8e2");
    bg.addColorStop(0.5, "#fff0f4");
    bg.addColorStop(0.75, "#f8d8e2");
    bg.addColorStop(1, "#e9b9c8");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 220);

    // Subtle champagne-gold satin border stripes
    ctx.fillStyle = "#d9a85c";
    ctx.fillRect(0, 12, 1024, 10);
    ctx.fillRect(0, 198, 1024, 10);

    // Crisp luxury serif "WIFEY ❤️" lettering centered cleanly
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 108px "Cormorant Garamond", "Playfair Display", Georgia, serif';
    ctx.fillStyle = "rgba(95, 14, 38, 0.25)";
    ctx.fillText("WIFEY ❤️", 515, 118);

    const txtGrad = ctx.createLinearGradient(320, 60, 700, 165);
    txtGrad.addColorStop(0, "#8f1938");
    txtGrad.addColorStop(0.5, "#b82248");
    txtGrad.addColorStop(1, "#7a122e");
    ctx.fillStyle = txtGrad;
    ctx.fillText("WIFEY ❤️", 512, 114);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  // Sculpted 3-tier velvet rose builder (organic, lush, deeply layered)
  function createSculptedRoseMesh(scale = 1.0, clipPlanes = []) {
    const rose = new THREE.Group();
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x5c0416,
      roughness: 0.48,
      metalness: 0.08,
      side: THREE.DoubleSide,
      clippingPlanes: clipPlanes
    });
    const midMat = new THREE.MeshStandardMaterial({
      color: 0x9e0b28,
      roughness: 0.42,
      metalness: 0.06,
      side: THREE.DoubleSide,
      clippingPlanes: clipPlanes
    });
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0xc91638,
      roughness: 0.38,
      metalness: 0.05,
      side: THREE.DoubleSide,
      clippingPlanes: clipPlanes
    });

    // Tight inner spiral bud
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.11 * scale, 10, 8), coreMat);
    bud.scale.set(1, 1.15, 1);
    bud.position.y = 0.05 * scale;
    rose.add(bud);

    // Curved cup petal geometry (partial sphere shell)
    const innerPetalGeo = new THREE.SphereGeometry(0.16 * scale, 10, 8, 0, Math.PI * 0.78, Math.PI * 0.16, Math.PI * 0.58);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const p = new THREE.Mesh(innerPetalGeo, midMat);
      p.rotation.y = a;
      p.rotation.z = 0.22;
      p.position.set(Math.cos(a) * 0.045 * scale, 0.02 * scale, Math.sin(a) * 0.045 * scale);
      rose.add(p);
    }

    const outerPetalGeo = new THREE.SphereGeometry(0.23 * scale, 10, 8, 0, Math.PI * 0.72, Math.PI * 0.14, Math.PI * 0.62);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const p = new THREE.Mesh(outerPetalGeo, outerMat);
      p.rotation.y = a;
      p.rotation.z = 0.46;
      p.position.set(Math.cos(a) * 0.08 * scale, -0.02 * scale, Math.sin(a) * 0.08 * scale);
      rose.add(p);
    }

    return rose;
  }

  // Pointed sculpted green rose leaf
  function createRoseLeafGeometry() {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(0.14, 0.12, 0.11, 0.32);
    s.quadraticCurveTo(0.05, 0.44, 0, 0.50);
    s.quadraticCurveTo(-0.05, 0.44, -0.11, 0.32);
    s.quadraticCurveTo(-0.14, 0.12, 0, 0);
    const geo = new THREE.ShapeGeometry(s, 8);
    // Gentle organic arch along the leaf
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      pos.setZ(i, -Math.sin((y / 0.5) * Math.PI) * 0.06 - Math.abs(x) * 0.12);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function initMagicalRoseGift3D() {
    if (giftInitialized) return;
    const canvas = document.getElementById("magicalGiftCanvas");
    const stageEl = document.getElementById("bouquetInteractive");
    if (!canvas || !stageEl) return;

    const width = stageEl.clientWidth || 340;
    const height = stageEl.clientHeight || 420;
    if (width < 40 || height < 40) return;

    giftInitialized = true;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0, 1.85, 6.2);
    camera.lookAt(0, 0.55, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (e) {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;

    // Romantic Burgundy, Blush-Pink & Champagne-Gold Lighting Rig
    const hemi = new THREE.HemisphereLight(0xffe9dc, 0x3b0b1b, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe4c4, 1.75);
    keyLight.position.set(3.2, 5.8, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0008;
    scene.add(keyLight);

    const rimPink = new THREE.PointLight(0xff8fb4, 2.2, 14, 1.4);
    rimPink.position.set(-3.2, 2.8, -2.4);
    scene.add(rimPink);

    const fillGold = new THREE.PointLight(0xffd496, 1.35, 12, 1.5);
    fillGold.position.set(2.6, 1.5, 3.2);
    scene.add(fillGold);

    // Warm golden light emanating from INSIDE the opening gift box
    const interiorLight = new THREE.PointLight(0xffd07a, 0.0, 9.5, 1.3);
    interiorLight.position.set(0, 0.45, 0.1);
    scene.add(interiorLight);

    // Soft reflective luxury pedestal catching real shadows
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x260611,
      roughness: 0.34,
      metalness: 0.32,
      transparent: true,
      opacity: 0.86
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(3.8, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.82;
    floor.receiveShadow = true;
    scene.add(floor);

    // Root hero group (supports gentle idle float & finger drag inspection)
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, -0.05, 0);
    scene.add(heroGroup);

    // ------------------------------------------------------------------------
    // A. HOLLOW LUXURY BURGUNDY GIFT BOX + CHAMPAGNE-GOLD TRIM
    // ------------------------------------------------------------------------
    const burgundyMat = new THREE.MeshStandardMaterial({
      color: 0x5c0c24,
      roughness: 0.36,
      metalness: 0.18
    });
    const innerVelvetMat = new THREE.MeshStandardMaterial({
      color: 0x280510,
      roughness: 0.82,
      metalness: 0.05
    });
    const goldSatinMat = new THREE.MeshStandardMaterial({
      color: 0xe8c27e,
      roughness: 0.24,
      metalness: 0.72,
      emissive: 0x3a2408,
      emissiveIntensity: 0.18
    });

    const boxGroup = new THREE.Group();
    heroGroup.add(boxGroup);

    const bw = 1.78, bh = 1.40, bd = 1.78, wallT = 0.08;
    const baseY = -0.77;

    // Box bottom slab
    const bottomSlab = new THREE.Mesh(new THREE.BoxGeometry(bw, wallT, bd), burgundyMat);
    bottomSlab.position.y = baseY + wallT / 2;
    bottomSlab.castShadow = true;
    bottomSlab.receiveShadow = true;
    boxGroup.add(bottomSlab);

    // 4 hollow walls so the bouquet genuinely rises from INSIDE the box
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, wallT), burgundyMat);
    frontWall.position.set(0, baseY + bh / 2, bd / 2 - wallT / 2);
    frontWall.castShadow = true;
    boxGroup.add(frontWall);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, wallT), burgundyMat);
    backWall.position.set(0, baseY + bh / 2, -bd / 2 + wallT / 2);
    backWall.castShadow = true;
    boxGroup.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, bh, bd - wallT * 2), burgundyMat);
    leftWall.position.set(-bw / 2 + wallT / 2, baseY + bh / 2, 0);
    leftWall.castShadow = true;
    boxGroup.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, bh, bd - wallT * 2), burgundyMat);
    rightWall.position.set(bw / 2 - wallT / 2, baseY + bh / 2, 0);
    rightWall.castShadow = true;
    boxGroup.add(rightWall);

    // Dark velvet interior floor
    const innerFloor = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.18, bd - 0.18), innerVelvetMat);
    innerFloor.rotation.x = -Math.PI / 2;
    innerFloor.position.y = baseY + wallT + 0.01;
    boxGroup.add(innerFloor);

    // Champagne-gold bottom trim molding
    const goldBaseTrim = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.05, 0.06, bd + 0.05), goldSatinMat);
    goldBaseTrim.position.y = baseY + 0.03;
    boxGroup.add(goldBaseTrim);

    // Vertical satin ribbon strips on the 4 outer walls
    const vRibFront = new THREE.Mesh(new THREE.BoxGeometry(0.24, bh, 0.02), goldSatinMat);
    vRibFront.position.set(0, baseY + bh / 2, bd / 2 + 0.008);
    boxGroup.add(vRibFront);

    const vRibBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, bh, 0.02), goldSatinMat);
    vRibBack.position.set(0, baseY + bh / 2, -bd / 2 - 0.008);
    boxGroup.add(vRibBack);

    const vRibLeft = new THREE.Mesh(new THREE.BoxGeometry(0.02, bh, 0.24), goldSatinMat);
    vRibLeft.position.set(-bw / 2 - 0.008, baseY + bh / 2, 0);
    boxGroup.add(vRibLeft);

    const vRibRight = new THREE.Mesh(new THREE.BoxGeometry(0.02, bh, 0.24), goldSatinMat);
    vRibRight.position.set(bw / 2 + 0.008, baseY + bh / 2, 0);
    boxGroup.add(vRibRight);

    // ------------------------------------------------------------------------
    // B. HINGED 3D BURGUNDY LID + UNTYING CHAMPAGNE-GOLD BOW
    // ------------------------------------------------------------------------
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, baseY + bh + 0.02, -bd / 2 - 0.03);
    boxGroup.add(lidPivot);

    const lidW = bw + 0.12, lidH = 0.26, lidD = bd + 0.12;
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(lidW, lidH, lidD), burgundyMat);
    lidMesh.position.set(0, lidH / 2 - 0.04, lidD / 2 - 0.02);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);

    const lidGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(lidW + 0.02, 0.045, lidD + 0.02), goldSatinMat);
    lidGoldTrim.position.set(0, -0.02, lidD / 2 - 0.02);
    lidPivot.add(lidGoldTrim);

    // Cross ribbons on lid (loosen and glide off when untying!)
    const lidBandZ = new THREE.Mesh(new THREE.BoxGeometry(0.25, lidH + 0.02, lidD + 0.025), goldSatinMat);
    lidBandZ.position.set(0, lidH / 2 - 0.035, lidD / 2 - 0.02);
    lidPivot.add(lidBandZ);

    const lidBandX = new THREE.Mesh(new THREE.BoxGeometry(lidW + 0.025, lidH + 0.02, 0.25), goldSatinMat);
    lidBandX.position.set(0, lidH / 2 - 0.035, lidD / 2 - 0.02);
    lidPivot.add(lidBandX);

    // Sculpted 3D Champagne-Gold Satin Bow on top of the lid
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, lidH - 0.02, lidD / 2 - 0.02);
    lidPivot.add(bowGroup);

    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), goldSatinMat);
    bowKnot.scale.set(1.1, 0.85, 1.1);
    bowKnot.position.y = 0.06;
    bowGroup.add(bowKnot);

    const bowLoops = [];
    const loopGeo = new THREE.TorusGeometry(0.24, 0.062, 12, 26);
    [
      { rotY: 0.35, rotZ: 0.38, x: -0.22, z: 0.05 },
      { rotY: -0.35, rotZ: -0.38, x: 0.22, z: 0.05 },
      { rotY: Math.PI - 0.4, rotZ: 0.42, x: -0.18, z: -0.12 },
      { rotY: -Math.PI + 0.4, rotZ: -0.42, x: 0.18, z: -0.12 }
    ].forEach((cfg) => {
      const lp = new THREE.Mesh(loopGeo, goldSatinMat);
      lp.scale.set(1.22, 0.72, 0.58);
      lp.position.set(cfg.x, 0.14, cfg.z);
      lp.rotation.set(0.22, cfg.rotY, cfg.rotZ);
      bowGroup.add(lp);
      bowLoops.push(lp);
    });

    const tailGeo = new THREE.BoxGeometry(0.14, 0.52, 0.024);
    const tailL = new THREE.Mesh(tailGeo, goldSatinMat);
    tailL.position.set(-0.22, -0.05, 0.26);
    tailL.rotation.set(-0.55, 0.28, -0.35);
    bowGroup.add(tailL);

    const tailR = new THREE.Mesh(tailGeo, goldSatinMat);
    tailR.position.set(0.22, -0.05, 0.26);
    tailR.rotation.set(-0.55, -0.28, 0.35);
    bowGroup.add(tailR);

    // Warm golden glow sprite swelling from inside the box on reveal
    const boxGlowTex = makeGiftGlowSpriteTexture(
      "rgba(255,235,180,0.95)",
      "rgba(255,190,120,0.48)",
      "rgba(255,130,150,0.0)"
    );
    const boxGlowMat = new THREE.SpriteMaterial({
      map: boxGlowTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const boxGlowSprite = new THREE.Sprite(boxGlowMat);
    boxGlowSprite.position.set(0, 0.62, 0);
    boxGlowSprite.scale.set(3.2, 3.2, 1);
    boxGroup.add(boxGlowSprite);

    // ------------------------------------------------------------------------
    // C. LARGE, FULL 3D RED ROSE BOUQUET (PHYSICALLY EMERGES FROM INSIDE BOX)
    // ------------------------------------------------------------------------
    // Horizontal clipping plane at the box rim prevents any stem from poking out below while closed/rising!
    const boxRimClipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(baseY + 0.16));
    const bouquetClipPlanes = [boxRimClipPlane];

    const bouquetGroup = new THREE.Group();
    bouquetGroup.position.set(0, -1.78, 0.04);
    bouquetGroup.scale.setScalar(0.55);
    bouquetGroup.visible = false;
    heroGroup.add(bouquetGroup);

    // 1. Complete visible bundled green stems at the bottom
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x265928,
      roughness: 0.62,
      metalness: 0.05,
      clippingPlanes: bouquetClipPlanes
    });
    for (let i = 0; i < 15; i++) {
      const ang = (i / 15) * Math.PI * 2;
      const rad = i === 0 ? 0 : 0.06 + (i % 3) * 0.045;
      const stemH = 1.48 + (i % 3) * 0.12;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, stemH, 7), stemMat);
      stem.position.set(Math.cos(ang) * rad, -0.58, Math.sin(ang) * rad);
      stem.rotation.z = Math.cos(ang) * 0.10;
      stem.rotation.x = Math.sin(ang) * 0.10;
      bouquetGroup.add(stem);
    }

    // 2. Luxurious Blush-Pink Multi-Fold Wrapping Paper + Champagne-Gold Rim
    const wrapBlushMat = new THREE.MeshStandardMaterial({
      color: 0xf6c6d4,
      roughness: 0.52,
      metalness: 0.06,
      side: THREE.DoubleSide,
      clippingPlanes: bouquetClipPlanes
    });
    const wrapInnerMat = new THREE.MeshStandardMaterial({
      color: 0xfff0f3,
      roughness: 0.65,
      metalness: 0.02,
      side: THREE.DoubleSide,
      clippingPlanes: bouquetClipPlanes
    });
    const wrapGoldEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xe6bf7a,
      roughness: 0.28,
      metalness: 0.68,
      clippingPlanes: bouquetClipPlanes
    });

    // Main pleated blush-pink cone
    const outerCone = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.22, 1.38, 22, 1, true), wrapBlushMat);
    outerCone.position.y = 0.04;
    bouquetGroup.add(outerCone);

    // Layered luxury fanned blush-pink paper collars around the back & sides
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const fold = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.24, 6, 1, true), i % 2 === 0 ? wrapBlushMat : wrapInnerMat);
      fold.rotation.x = Math.PI;
      fold.position.set(Math.cos(a) * 0.24, 0.34, Math.sin(a) * 0.24);
      fold.rotation.z = -Math.cos(a) * 0.26;
      fold.rotation.x = Math.PI + Math.sin(a) * 0.26;
      bouquetGroup.add(fold);
    }

    // Delicate gold rim ring around the wrapping top
    const wrapRim = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.016, 8, 36), wrapGoldEdgeMat);
    wrapRim.rotation.x = Math.PI / 2;
    wrapRim.position.y = 0.72;
    bouquetGroup.add(wrapRim);

    // 3. Prominent Satin Ribbon with "WIFEY ❤️" Text wrapped cleanly around bouquet waist
    const wifeyRibbonMat = new THREE.MeshStandardMaterial({
      map: makeWifeyRibbonTexture(),
      roughness: 0.32,
      metalness: 0.14,
      side: THREE.DoubleSide,
      clippingPlanes: bouquetClipPlanes
    });
    const ribbonBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.35, 0.28, 32, 1, true, -Math.PI * 0.58, Math.PI * 1.16),
      wifeyRibbonMat
    );
    ribbonBand.position.y = -0.34;
    bouquetGroup.add(ribbonBand);

    // Matching satin ribbon tails draping gracefully on the front
    const bTailMat = new THREE.MeshStandardMaterial({
      color: 0xf4c7d6,
      roughness: 0.34,
      metalness: 0.12,
      clippingPlanes: bouquetClipPlanes
    });
    const bTailL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.018), bTailMat);
    bTailL.position.set(-0.14, -0.62, 0.36);
    bTailL.rotation.set(0.22, 0.18, -0.24);
    bouquetGroup.add(bTailL);

    const bTailR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.018), bTailMat);
    bTailR.position.set(0.14, -0.62, 0.36);
    bTailR.rotation.set(0.22, -0.18, 0.24);
    bouquetGroup.add(bTailR);

    // 4. 18 Sculpted Realistic Deep-Green Rose Leaves around the collar
    const leafGeo = createRoseLeafGeometry();
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x1e5c26,
      roughness: 0.36,
      metalness: 0.10,
      side: THREE.DoubleSide,
      clippingPlanes: bouquetClipPlanes
    });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(Math.cos(a) * 0.68, 0.68 + (i % 2) * 0.06, Math.sin(a) * 0.68);
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.x = 0.88 + (i % 3) * 0.12;
      bouquetGroup.add(leaf);
    }

    // 5. 19 Lush Multi-Layered 3D Velvet Red Roses forming a BIG FULL dome!
    const roseSpecs = [
      // Center hero rose
      { x: 0, y: 1.06, z: 0, s: 1.08, tiltX: 0, tiltZ: 0 }
    ];
    // Inner ring: 6 full roses
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.2;
      roseSpecs.push({
        x: Math.cos(a) * 0.35,
        y: 0.96,
        z: Math.sin(a) * 0.35,
        s: 0.96,
        tiltX: Math.sin(a) * 0.34,
        tiltZ: -Math.cos(a) * 0.34
      });
    }
    // Outer ring: 12 full roses
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      roseSpecs.push({
        x: Math.cos(a) * 0.65,
        y: 0.78 + (i % 2) * 0.05,
        z: Math.sin(a) * 0.65,
        s: 0.88,
        tiltX: Math.sin(a) * 0.62,
        tiltZ: -Math.cos(a) * 0.62
      });
    }

    roseSpecs.forEach((sp) => {
      const r = createSculptedRoseMesh(sp.s, bouquetClipPlanes);
      r.position.set(sp.x, sp.y, sp.z);
      r.rotation.set(sp.tiltX, Math.random() * Math.PI * 2, sp.tiltZ);
      bouquetGroup.add(r);
    });

    // ------------------------------------------------------------------------
    // D. SUBTLE GLOWING GOLDEN PARTICLES & FLOATING 3D ROSE PETALS
    // ------------------------------------------------------------------------
    const pCount = 72;
    const pPos = new Float32Array(pCount * 3);
    const pVel = [];
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 5.2;
      pPos[i * 3 + 1] = -0.6 + Math.random() * 4.4;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
      pVel.push(0.18 + Math.random() * 0.32);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.16,
      map: makeGiftGlowSpriteTexture("rgba(255,244,210,1)", "rgba(255,210,140,0.55)", "rgba(255,180,120,0)"),
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const dustPoints = new THREE.Points(pGeo, pMat);
    scene.add(dustPoints);

    // 26 curved 3D red rose petals (6 gentle ambient initially; remaining 20 burst upward when opened!)
    const floatingPetals = [];
    const petalGeo = new THREE.SphereGeometry(0.11, 7, 6, 0, Math.PI * 0.65, Math.PI * 0.2, Math.PI * 0.52);
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xc81539,
      roughness: 0.42,
      metalness: 0.05,
      side: THREE.DoubleSide
    });
    for (let i = 0; i < 26; i++) {
      const pm = new THREE.Mesh(petalGeo, petalMat);
      const isAmbient = i < 6;
      pm.position.set(
        isAmbient ? (Math.random() - 0.5) * 4.2 : (Math.random() - 0.5) * 0.9,
        isAmbient ? -0.4 + Math.random() * 3.2 : 0.45,
        isAmbient ? (Math.random() - 0.5) * 2.2 : (Math.random() - 0.5) * 0.9
      );
      pm.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      pm.visible = isAmbient;
      scene.add(pm);
      floatingPetals.push({
        mesh: pm,
        isAmbient,
        active: isAmbient,
        vx: (Math.random() - 0.5) * 0.55,
        vy: isAmbient ? -(0.16 + Math.random() * 0.18) : (0.75 + Math.random() * 0.85),
        vz: (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Gentle finger drag rotation after reveal
    let targetDragRotY = 0;
    let currentDragRotY = 0;
    let dragStartX = null;
    stageEl.addEventListener("pointerdown", (e) => {
      dragStartX = e.clientX;
    });
    window.addEventListener("pointermove", (e) => {
      if (dragStartX === null) return;
      const dx = e.clientX - dragStartX;
      dragStartX = e.clientX;
      targetDragRotY = Math.max(-0.95, Math.min(0.95, targetDragRotY + dx * 0.008));
    });
    window.addEventListener("pointerup", () => { dragStartX = null; });

    // ------------------------------------------------------------------------
    // E. GSAP INTERACTIVE GIFT REVEAL CHOREOGRAPHY
    // ------------------------------------------------------------------------
    giftTriggerOpen = (onRevealComplete) => {
      if (giftOpenedState) return;
      giftOpenedState = true;

      const tl = gsap.timeline();

      // Step 1 (0.0s – 1.05s): Ribbon slowly unties itself!
      bowLoops.forEach((lp, idx) => {
        const dir = idx % 2 === 0 ? -1 : 1;
        tl.to(lp.position, { x: lp.position.x + dir * 0.42, y: -0.14, duration: 0.95, ease: "power2.inOut" }, 0.05)
          .to(lp.rotation, { z: lp.rotation.z + dir * 0.85, x: 0.9, duration: 0.95, ease: "power2.inOut" }, 0.05)
          .to(lp.scale, { x: 1.5, y: 0.35, duration: 0.85, ease: "power2.in" }, 0.15);
      });
      tl.to([tailL.position, tailR.position], { y: -0.45, z: 0.52, duration: 0.9, ease: "power2.inOut" }, 0.08)
        .to(bowGroup.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, ease: "power2.in" }, 0.72)
        .to([lidBandX.scale, lidBandZ.scale], { y: 0.05, duration: 0.55, ease: "power2.in" }, 0.65)
        .set([bowGroup, lidBandX, lidBandZ], { visible: false }, 1.18);

      // Step 2 (0.88s – 2.10s): Lid physically swings open & golden light swells from inside!
      tl.to(lidPivot.position, { y: baseY + bh + 0.10, duration: 0.32, ease: "power2.out" }, 0.85)
        .to(lidPivot.rotation, { x: -1.96, duration: 1.25, ease: "power3.inOut" }, 0.96)
        .to(interiorLight, { intensity: 4.8, duration: 1.25, ease: "power2.out" }, 1.05)
        .to(boxGlowMat, { opacity: 0.86, duration: 1.15, ease: "power2.out" }, 1.05);

      // Step 3 (1.32s – 3.35s): Large, full 3D red rose bouquet rises genuinely from INSIDE the box!
      tl.set(bouquetGroup, { visible: true }, 1.28)
        .to(bouquetGroup.position, { y: 0.58, duration: 2.05, ease: "power3.out" }, 1.32)
        .to(bouquetGroup.scale, { x: 1.06, y: 1.06, z: 1.06, duration: 2.05, ease: "back.out(1.25)" }, 1.32)
        .fromTo(bouquetGroup.rotation, { y: -0.52 }, { y: 0.0, duration: 2.15, ease: "power2.out" }, 1.32)
        .to(camera.position, { y: 1.65, z: 5.55, duration: 2.1, ease: "power2.inOut" }, 1.35)
        .call(() => {
          // Launch 20 curved 3D red rose petals gracefully upward as bouquet emerges!
          floatingPetals.forEach((fp) => {
            if (!fp.isAmbient) {
              fp.active = true;
              fp.mesh.visible = true;
              fp.mesh.position.set((Math.random() - 0.5) * 0.9, 0.55, (Math.random() - 0.5) * 0.9);
            }
          });
        }, null, 1.65)
        .to(boxGlowMat, { opacity: 0.36, duration: 1.2, ease: "power2.out" }, 2.75)
        .to(interiorLight, { intensity: 2.2, duration: 1.2, ease: "power2.out" }, 2.75)
        .call(() => {
          if (typeof onRevealComplete === "function") onRevealComplete();
        }, null, 2.95);
    };

    // Resize handling
    const handleResize = () => {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener("resize", handleResize);

    // Smooth 60fps animation loop (pauses cleanly when section is hidden)
    const clock = new THREE.Clock();
    function animateGift() {
      requestAnimationFrame(animateGift);
      const bouquetSec = document.getElementById("bouquetStage");
      if (bouquetSec && bouquetSec.classList.contains("bouquet-hidden")) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      currentDragRotY += (targetDragRotY - currentDragRotY) * 0.09;

      if (!giftOpenedState) {
        heroGroup.rotation.y = Math.sin(t * 0.7) * 0.16 + currentDragRotY;
        heroGroup.position.y = -0.05 + Math.sin(t * 1.6) * 0.045;
      } else {
        heroGroup.rotation.y = Math.sin(t * 0.55) * 0.12 + currentDragRotY;
        heroGroup.position.y = -0.05 + Math.sin(t * 1.2) * 0.025;
      }

      // Drift golden particles gently upward
      const posAttr = pGeo.attributes.position;
      for (let i = 0; i < pCount; i++) {
        let py = posAttr.getY(i) + pVel[i] * dt;
        if (py > 3.6) py = -0.7;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      // Animate floating 3D rose petals
      for (const fp of floatingPetals) {
        if (!fp.active) continue;
        if (fp.isAmbient) {
          fp.mesh.position.y += fp.vy * dt;
          fp.mesh.position.x += Math.sin(t * 1.1 + fp.phase) * 0.18 * dt;
          fp.mesh.rotation.x += 0.65 * dt;
          fp.mesh.rotation.y += 0.45 * dt;
          if (fp.mesh.position.y < -0.75) {
            fp.mesh.position.y = 2.9 + Math.random() * 0.6;
            fp.mesh.position.x = (Math.random() - 0.5) * 4.2;
          }
        } else {
          fp.mesh.position.x += (fp.vx + Math.sin(t * 1.8 + fp.phase) * 0.25) * dt;
          fp.mesh.position.y += fp.vy * dt;
          fp.mesh.position.z += fp.vz * dt;
          fp.vy -= 0.22 * dt; // Gentle gravity float after rising
          if (fp.vy < -0.22) fp.vy = -0.22;
          fp.mesh.rotation.x += 1.2 * dt;
          fp.mesh.rotation.z += 0.85 * dt;
          if (fp.mesh.position.y < -0.85) {
            fp.mesh.position.set((Math.random() - 0.5) * 3.6, 2.8 + Math.random() * 0.6, (Math.random() - 0.5) * 2.0);
            fp.vy = -0.18;
          }
        }
      }

      renderer.render(scene, camera);
    }
    animateGift();
  }

  window.initMagicalRoseGift3D = initMagicalRoseGift3D;
  window.openMagicalRoseGift3D = (cb) => {
    if (!giftInitialized) initMagicalRoseGift3D();
    if (typeof giftTriggerOpen === "function") giftTriggerOpen(cb);
    else if (typeof cb === "function") cb();
  };

})();
