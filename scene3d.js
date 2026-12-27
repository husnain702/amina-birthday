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

    // Load ONLY the dimly lit room image (room-bg-dark.jpg) — ALL lighting is real-time!
    const texLoader = new THREE.TextureLoader();
    const dimTex = texLoader.load("room-bg-dark.jpg", (t) => {
      if (roomUniforms && t.image) {
        roomUniforms.uTexSize.value.set(t.image.width || 756, t.image.height || 1344);
      }
      roomOverlay.classList.add("room-webgl-ready");
    });
    dimTex.minFilter = THREE.LinearFilter;
    dimTex.magFilter = THREE.LinearFilter;

    roomUniforms = {
      uTexDim: { value: dimTex },
      uResolution: { value: new THREE.Vector2(width, height) },
      uTexSize: { value: new THREE.Vector2(756, 1344) },
      uTime: { value: 0.0 },
      uChandelier: { value: 0.0 },    // Warm golden chandelier ignition
      uBeamReach: { value: 0.0 },     // 0 -> 1: beams visibly travel downwards toward the floor!
      uBeamPower: { value: 0.0 },     // Volumetric beam visibility
      uRoomLift: { value: 0.0 },      // Gradual warm illumination of flowers, balloons & room
      uColorPower: { value: 0.0 },    // Colored spotlights (yellow, blue, red, pink) & moving spot
      uSideCurtain: { value: 0.0 }    // Warm golden-yellow hanging light curtains on both side walls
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
      uniform sampler2D uTexDim;
      uniform vec2 uResolution;
      uniform vec2 uTexSize;
      uniform float uTime;
      uniform float uChandelier;
      uniform float uBeamReach;
      uniform float uBeamPower;
      uniform float uRoomLift;
      uniform float uColorPower;
      uniform float uSideCurtain;
      varying vec2 vUv;

      // Realistic downward volumetric spotlight beam reaching from ceiling towards the floor
      float downwardSpotlight(vec2 uv, vec2 origin, float baseAngle, float widthAng, float maxDist, float swaySpeed, float swayAmp, float phase) {
        vec2 d = uv - origin;
        float dist = length(d);
        float downMask = smoothstep(0.02, -0.04, d.y);
        float ang = atan(d.x, -d.y);
        float liveAng = baseAngle + sin(uTime * swaySpeed + phase) * swayAmp;
        float diff = ang - liveAng;

        // Crisp core + soft feathered volumetric outer cone (clearly visible beam, zero hard stripes!)
        float core = exp(-pow(diff / (widthAng * 0.52), 2.0));
        float halo = exp(-pow(diff / (widthAng * 1.18), 2.0)) * 0.55;
        float shape = core + halo;

        // Animated downward travel from ceiling (0) all the way towards floor (1.28)
        float reach = max(0.001, maxDist);
        float tipFade = smoothstep(reach, reach * 0.16, dist);
        float sourceFade = smoothstep(0.0, 0.05, dist);
        // Subtle atmospheric haze shimmer inside the beam
        float haze = 0.88 + 0.12 * sin(uTime * (swaySpeed * 1.4) + phase + dist * 4.5);

        return shape * tipFade * sourceFade * downMask * haze;
      }

      // Delicate vertical warm fairy-light string strands hanging down from the ceiling along a side edge
      float sideWallLightCurtain(vec2 p, float xStart, float xEnd, float reveal, float t) {
        if (p.x < xStart - 0.04 || p.x > xEnd + 0.04) return 0.0;
        float accum = 0.0;
        // 5 fine, staggered vertical fairy-light strands hanging from the ceiling
        for (int i = 0; i < 5; i++) {
          float fi = float(i);
          float frac = (fi + 0.5) / 5.0;
          float sx = mix(xStart, xEnd, frac);
          // Gentle romantic sway near the bottom of each hanging strand
          float drop = max(0.0, 0.98 - p.y);
          float sway = sin(t * 0.85 + fi * 1.7 + p.y * 3.2) * 0.0028 * drop;
          float dx = abs(p.x - (sx + sway));

          // Staggered natural curtain lengths (shorter toward center, longer near outer edge)
          float outerBias = (xStart < 0.5) ? (1.0 - frac) : frac;
          float strandLen = mix(0.46, 0.74, outerBias) + 0.06 * sin(fi * 2.3);
          float targetBottom = 0.98 - strandLen;
          float curBottom = mix(0.97, targetBottom, reveal);

          float yMask = smoothstep(curBottom - 0.02, curBottom + 0.03, p.y) * (1.0 - smoothstep(0.96, 1.00, p.y));

          // Whisper-thin vertical golden filament wire
          float wire = exp(-pow(dx / 0.0022, 2.0)) * 0.14;

          // Delicate glowing fairy-light bulbs spaced vertically along each strand
          float spacing = 0.062;
          float cellY = mod(p.y + fi * 0.019, spacing) - spacing * 0.5;
          float bulbDist = length(vec2(dx * 1.35, cellY));
          float bulbCore = exp(-pow(bulbDist / 0.0046, 2.0));
          float bulbHalo = exp(-pow(bulbDist / 0.0155, 2.0)) * 0.34;

          // Soft romantic twinkle + gentle downward shimmer
          float bulbId = floor((p.y + fi * 0.019) / spacing);
          float twinkle = 0.72 + 0.28 * sin(t * 2.4 + bulbId * 1.9 + fi * 2.7);
          float gentleFlow = 0.82 + 0.18 * sin(p.y * 10.0 + t * 1.4 + fi * 1.3);

          accum += yMask * (wire + (bulbCore * 1.25 + bulbHalo) * twinkle * gentleFlow);
        }
        return accum;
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
        vec2 p = clamp(uv + 0.5, 0.001, 0.999);

        // Single dimly-lit room base texture
        vec3 baseRoom = texture2D(uTexDim, p).rgb;
        float baseLuma = dot(baseRoom, vec3(0.299, 0.587, 0.114));

        // 1. INITIAL DIM ATMOSPHERE (before Turn On The Lights)
        vec3 dimState = baseRoom * vec3(0.10, 0.095, 0.14);

        // 2. COLOR PALETTE (Warm Gold + Luxury Soft Yellow, Blue, Red, Pink)
        vec3 colGold   = vec3(1.00, 0.86, 0.52);
        vec3 colYellow = vec3(1.00, 0.92, 0.54);
        vec3 colBlue   = vec3(0.36, 0.66, 1.00);
        vec3 colRed    = vec3(1.00, 0.34, 0.44);
        vec3 colPink   = vec3(1.00, 0.54, 0.80);

        // Slow, natural color blending phases
        float phA = 0.5 + 0.5 * sin(uTime * 0.28);
        float phB = 0.5 + 0.5 * sin(uTime * 0.24 + 2.1);
        float phC = 0.5 + 0.5 * sin(uTime * 0.26 + 4.2);

        // 3. CLEARLY VISIBLE DOWNWARD VOLUMETRIC CEILING BEAMS REACHING TOWARDS FLOOR
        float reach = mix(0.02, 1.28, uBeamReach);

        // Main central warm golden beams descending from chandelier/ceiling
        float goldCenter = downwardSpotlight(p, vec2(0.50, 1.03),  0.00, 0.15, reach * 1.05, 0.26, 0.025, 0.5);
        float goldLeft   = downwardSpotlight(p, vec2(0.42, 1.03), -0.14, 0.12, reach * 0.98, 0.32, 0.030, 1.8);
        float goldRight  = downwardSpotlight(p, vec2(0.58, 1.03),  0.14, 0.12, reach * 0.98, 0.30, 0.030, 3.1);

        // Colored ceiling spotlights (Blue, Pink, Yellow, Red) visibly travelling down to the floor!
        float spotBlueL  = downwardSpotlight(p, vec2(0.14, 1.03),  0.22, 0.12, reach * 1.04, 0.28, 0.055, 0.3);
        float spotPinkL  = downwardSpotlight(p, vec2(0.30, 1.03),  0.09, 0.11, reach * 1.00, 0.34, 0.045, 1.5);
        float spotRedR   = downwardSpotlight(p, vec2(0.70, 1.03), -0.09, 0.11, reach * 1.00, 0.31, 0.045, 2.9);
        float spotBlueR  = downwardSpotlight(p, vec2(0.86, 1.03), -0.22, 0.12, reach * 1.04, 0.27, 0.055, 4.2);

        // Gentle moving spotlight sweeping smoothly across ceiling & room
        float sweepAng = sin(uTime * 0.36) * 0.44;
        float movingSpot = downwardSpotlight(p, vec2(0.50, 1.04), sweepAng, 0.12, reach * 1.06, 0.0, 0.0, 0.0);

        vec3 tintBL = mix(colBlue, colPink, phA * 0.42);
        vec3 tintPL = mix(colPink, colYellow, phB * 0.45);
        vec3 tintRR = mix(colRed,  colPink, phC * 0.45);
        vec3 tintBR = mix(colBlue, colYellow, (1.0 - phA) * 0.42);
        vec3 tintMv = mix(mix(colYellow, colPink, phB), colBlue, phA * 0.35);

        vec3 goldLightField = colGold * (goldCenter * 0.95 + goldLeft * 0.65 + goldRight * 0.65) * uBeamPower;
        vec3 colorLightField = (
          tintBL * spotBlueL * 0.85 +
          tintPL * spotPinkL * 0.78 +
          tintRR * spotRedR  * 0.78 +
          tintBR * spotBlueR * 0.85 +
          tintMv * movingSpot * 0.72
        ) * uColorPower;

        // 4. WARM GOLDEN CHANDELIER GLOW & REAL-TIME ROOM SURFACE ILLUMINATION
        float dChand = length((p - vec2(0.50, 0.80)) * vec2(0.95, 1.15));
        float chandGlow = smoothstep(0.44, 0.02, dChand) * uChandelier;

        // Protect "Happy Birthday Amina" text from beam glare so lettering stays crisp & readable
        float dSign = length((p - vec2(0.50, 0.51)) * vec2(1.45, 2.35));
        float signZone = 1.0 - smoothstep(0.08, 0.34, dSign);
        float signBeamSoften = 1.0 - signZone * 0.62;
        float signLift = (1.0 - smoothstep(0.12, 0.62, dSign)) * uRoomLift;

        // Marble floor light pool reflections at the bottom where beams hit the floor!
        float floorZone = smoothstep(0.32, 0.02, p.y);
        vec3 floorBounce = (goldLightField * 0.22 + colorLightField * 0.18) * floorZone;

        // Physically illuminate the dim room surfaces with warm golden + colored spotlight diffuse light
        vec3 diffuseLight =
          vec3(0.10, 0.095, 0.14) +
          vec3(1.16, 1.07, 0.93) * uRoomLift +
          colGold * chandGlow * 0.62 +
          colGold * signLift * 0.08 +
          goldLightField * (0.48 * signBeamSoften) +
          colorLightField * (0.42 * signBeamSoften);

        vec3 litSurface = baseRoom * diffuseLight;

        // Warm golden-yellow vertical hanging light curtains along BOTH left & right side walls
        // (Strictly warm golden-yellow — no blue, red or multicolored side-wall wash!)
        float leftCurtain  = sideWallLightCurtain(p, 0.035, 0.215, uSideCurtain, uTime);
        float rightCurtain = sideWallLightCurtain(p, 0.785, 0.965, uSideCurtain, uTime);
        float bothCurtains = (leftCurtain + rightCurtain) * smoothstep(0.0, 0.15, uSideCurtain);
        vec3 warmCurtainColor = mix(vec3(1.00, 0.88, 0.56), vec3(1.00, 0.97, 0.84), clamp(bothCurtains * 0.55, 0.0, 1.0));

        // 5. COMPOSE FINAL CINEMATIC FRAME:
        //    Illuminated room + clearly visible downward ceiling beams + warm golden side-wall light curtains
        vec3 color = litSurface;
        color += goldLightField * (0.26 * signBeamSoften);  // Warm golden downward shafts, softened over sign
        color += colorLightField * (0.24 * signBeamSoften); // Ceiling spotlight shafts, softened over sign
        color += colGold * chandGlow * 0.22;                // Radiant chandelier glow
        color += floorBounce;                               // Subtle light reflections on marble floor
        color += warmCurtainColor * bothCurtains * 0.78;    // Delicate warm fairy-light strands hanging from ceiling on both sides

        // Subtle live sparkle on chandelier crystals (softened over "Happy Birthday Amina" so text stays sharp)
        float brightEdge = smoothstep(0.56, 0.90, baseLuma);
        float twinkle = 0.85 + 0.15 * sin(uTime * 3.0 + p.x * 28.0 + p.y * 22.0);
        color += colGold * brightEdge * uRoomLift * twinkle * (0.14 * (1.0 - signZone * 0.65));

        // Soft filmic tone-curve so highlights glow warmly without harsh clipping
        color = color / (color + vec3(0.48)) * 1.48;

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

    // Delicate falling rose petals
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

    // Floating dust particles clearly catching the descending volumetric light beams
    const dustCount = isMobile ? 38 : 60;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustPhases = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      dustPositions[i3] = (Math.random() - 0.5) * Math.max(visHalfW * 1.9, 3.4);
      dustPositions[i3 + 1] = -2.0 + Math.random() * 5.0;
      dustPositions[i3 + 2] = -1.0 + Math.random() * 2.2;
      dustPhases[i] = Math.random() * Math.PI * 2;
    }

    const dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustTex = makeGlowTexture("rgba(255,250,226,0.96)", "rgba(255,216,138,0.45)");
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
          if (y > 3.0) y = -2.0;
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
      // 1. Warm golden chandelier ignites first
      tl.to(roomUniforms.uChandelier, { value: 1.0, duration: 0.65, ease: "power2.out" }, 0.0)
        // 2. Volumetric ceiling beams visibly travel DOWNWARDS toward the marble floor!
        .to(roomUniforms.uBeamPower, { value: 1.0, duration: 0.85, ease: "power2.out" }, 0.12)
        .to(roomUniforms.uBeamReach, { value: 1.0, duration: 1.55, ease: "power2.out" }, 0.14)
        // 3. Colorful spotlights (yellow, blue, red, pink) & moving spotlight fade in smoothly
        .to(roomUniforms.uColorPower, { value: 1.0, duration: 1.35, ease: "power2.out" }, 0.38)
        // 4. Gradually brighten chandelier, flowers, balloons, "Happy Birthday Amina" & room
        .to(roomUniforms.uRoomLift, { value: 1.0, duration: 1.65, ease: "power2.out" }, 0.30)
        // Warm golden-yellow hanging light curtains flow smoothly down both side walls
        .to(roomUniforms.uSideCurtain, { value: 1.0, duration: 1.55, ease: "power2.out" }, 0.28)
        // 5. Floating dust particles inside the beams + delicate falling rose petals
        .to(lightRevealFactor, { value: 1.0, duration: 1.0, ease: "power2.out" }, 0.50)
        .to(dustMat, { opacity: 0.76, duration: 1.2, ease: "power2.out" }, 0.55)
        .to(petalMats, { opacity: 0.85, duration: 1.0, stagger: 0.1, ease: "power2.out" }, 0.70);
    }

    if (enterBtn) {
      tl.fromTo(
        enterBtn,
        { opacity: 0, y: 16, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out" },
        1.75
      );
    }
  }

  window.addEventListener("amina:roomEntered", mountDarkRoom3D, { once: true });
  window.addEventListener("amina:roomLightsOn", triggerDynamicLightsSequence, { once: true });
  window.addEventListener("amina:roomDismissed", stopRoom3D);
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
})();
