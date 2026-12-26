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
// Real-time dynamic lighting shader on the exact room-bg.jpg + 3D lighting rig:
//   - Starts genuinely DIM & DARK (chandelier OFF, fairy lights OFF, sign OFF)
//   - On "Turn On The Lights": GSAP drives real-time chandelier ignition ->
//     warm golden overhead rays -> downward light spread across flowers,
//     balloons, curtains, teddy bears & marble floor -> fairy lights &
//     "Happy Birthday Amina" glow -> 3D velvety rose petals & golden dust!
//   - Pauses cleanly on amina:roomDismissed (0% GPU after leaving room).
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
  let pointerX = 0;
  let pointerY = 0;

  // Dynamic lighting objects shared between mount & Turn On The Lights
  let roomUniforms = null;
  let overheadWarmLight = null;
  let blushFillLight = null;
  let goldRimLight = null;
  let ambientLight = null;
  let dustMat = null;
  let petalMats = [];
  let glints = [];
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

    const sheen = ctx.createRadialGradient(-size * 0.1, -size * 0.16, 2, -size * 0.08, -size * 0.14, size * 0.24);
    sheen.addColorStop(0, "rgba(255, 250, 246, 0.42)");
    sheen.addColorStop(1, "rgba(255, 250, 246, 0)");
    ctx.fillStyle = sheen;
    ctx.fill();

    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function makeStarGlintTexture() {
    const size = 96;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;

    const halo = ctx.createRadialGradient(cx, cy, 1, cx, cy, size * 0.46);
    halo.addColorStop(0, "rgba(255, 252, 238, 1)");
    halo.addColorStop(0.24, "rgba(255, 228, 168, 0.72)");
    halo.addColorStop(0.55, "rgba(255, 206, 138, 0.18)");
    halo.addColorStop(1, "rgba(255, 206, 138, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "rgba(255, 250, 232, 0.78)";
    for (let r = 0; r < 2; r++) {
      ctx.rotate(r * (Math.PI / 2));
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.36, 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createCuppedPetalPlane() {
    const geom = new THREE.PlaneGeometry(0.24, 0.24, 6, 6);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = (x * x * 2.2) + (y * y * 1.1) - 0.018;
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

    roomScene = new THREE.Scene();
    roomCamera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    roomCamera.position.set(0, 0.12, 8.6);

    roomRenderer = new THREE.WebGLRenderer({
      canvas: roomCanvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "high-performance"
    });
    roomRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    roomRenderer.setSize(width, height, false);
    roomRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    roomRenderer.toneMappingExposure = 1.08;

    // -----------------------------------------------------------------------
    // 1. REAL-TIME DYNAMIC LIGHTING SHADER BACKDROP (EXACT room-bg.jpg)
    //    Initially genuinely DARK: chandelier OFF, fairy lights OFF, sign OFF.
    // -----------------------------------------------------------------------
    const texLoader = new THREE.TextureLoader();
    const roomTex = texLoader.load("room-bg.jpg", (t) => {
      if (roomUniforms && t.image) {
        roomUniforms.uTexSize.value.set(t.image.width || 756, t.image.height || 1344);
      }
      roomOverlay.classList.add("room-webgl-ready");
    });
    roomTex.minFilter = THREE.LinearFilter;
    roomTex.magFilter = THREE.LinearFilter;

    roomUniforms = {
      uTex: { value: roomTex },
      uResolution: { value: new THREE.Vector2(width, height) },
      uTexSize: { value: new THREE.Vector2(756, 1344) },
      uTime: { value: 0.0 },
      uCamZoom: { value: 1.075 },
      uCamOffset: { value: new THREE.Vector2(0.0, 0.0) },
      uChandelier: { value: 0.0 },   // 0 = chandelier OFF, 1 = chandelier glowing
      uSpread: { value: 0.0 },       // 0 = dark room, 1 = full downward light spread
      uRays: { value: 0.0 },         // 0 = no rays, 1 = soft warm volumetric rays from above
      uFairy: { value: 0.0 },        // 0 = fairy lights OFF, 1 = fairy lights twinkling
      uSign: { value: 0.0 },         // 0 = sign & floor reflection dim, 1 = fully illuminated
      uAmbient: { value: 0.0 }       // 0 = moonlight twilight, 1 = warm champagne-gold luxury glow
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
      uniform sampler2D uTex;
      uniform vec2 uResolution;
      uniform vec2 uTexSize;
      uniform float uTime;
      uniform float uCamZoom;
      uniform vec2 uCamOffset;
      uniform float uChandelier;
      uniform float uSpread;
      uniform float uRays;
      uniform float uFairy;
      uniform float uSign;
      uniform float uAmbient;
      varying vec2 vUv;

      void main() {
        float viewAspect = uResolution.x / max(uResolution.y, 1.0);
        float texAspect = uTexSize.x / max(uTexSize.y, 1.0);

        // Aspect-preserving cover on portrait/mobile, elegant centered framing on desktop
        vec2 uv = vUv - 0.5;
        if (viewAspect < texAspect) {
          uv.x *= viewAspect / texAspect;
        } else {
          uv.y *= texAspect / viewAspect;
        }
        uv = uv / max(uCamZoom, 0.5) + 0.5 + uCamOffset;
        vec2 clampedUv = clamp(uv, 0.001, 0.999);

        vec3 litColor = texture2D(uTex, clampedUv).rgb;
        float luma = dot(litColor, vec3(0.299, 0.587, 0.114));

        // -----------------------------------------------------------
        // STEP A: GENUINE DARK ROOM BASE (CHANDELIER & LIGHTS OFF)
        // Compress bright baked bulbs/fairy-lights/sign so they look
        // physically switched OFF in cool intimate twilight shadow.
        // -----------------------------------------------------------
        float highlightMask = smoothstep(0.62, 0.96, luma);
        vec3 suppressed = mix(litColor, litColor * 0.24, highlightMask);
        float dimLuma = dot(suppressed, vec3(0.299, 0.587, 0.114));
        vec3 darkRoom = mix(vec3(dimLuma), suppressed, 0.42) * vec3(0.11, 0.10, 0.15);

        // Soft peripheral moonlight vignette in the dark room
        float edgeDist = length((vUv - vec2(0.5, 0.48)) * vec2(1.1, 0.95));
        darkRoom *= smoothstep(1.25, 0.18, edgeDist) * 0.85 + 0.22;

        // -----------------------------------------------------------
        // STEP B: REAL-TIME SPATIAL LIGHTING ZONES (FROM ABOVE)
        // -----------------------------------------------------------
        // 1. Chandelier crown zone (upper center)
        vec2 chandPos = vec2(0.50, 0.79);
        float dChand = length((clampedUv - chandPos) * vec2(1.05, 1.35));
        float chandPool = smoothstep(0.42, 0.02, dChand) * uChandelier;

        // 2. Natural downward light spread wave from chandelier to floor
        //    Radius expands smoothly from 0 -> 1.45 so ceiling/arch light up first,
        //    then balloons/curtains/teddy bears, then marble floor reflections!
        vec2 spreadOrigin = vec2(0.50, 0.84);
        float dSpread = length((clampedUv - spreadOrigin) * vec2(0.92, 0.95));
        float spreadRadius = mix(-0.08, 1.42, uSpread);
        float spreadWave = smoothstep(spreadRadius + 0.28, spreadRadius - 0.16, dSpread);
        float lightField = clamp(max(chandPool * 0.95, spreadWave), 0.0, 1.0);

        // 3. Fairy lights & curtain highlights zone
        float curtainMask = smoothstep(0.24, 0.36, clampedUv.y) * smoothstep(0.76, 0.62, clampedUv.y);
        float fairySparkle = highlightMask * curtainMask;
        float twinkle = 0.82 + 0.18 * sin(uTime * 2.8 + clampedUv.x * 26.0 + clampedUv.y * 18.0);

        // 4. "Happy Birthday Amina" neon sign & marble floor reflection zones
        float dSign = length((clampedUv - vec2(0.50, 0.52)) * vec2(2.2, 3.2));
        float signZone = smoothstep(0.55, 0.16, dSign) * highlightMask;
        float dFloorRef = length((clampedUv - vec2(0.50, 0.11)) * vec2(2.0, 4.0));
        float floorRefZone = smoothstep(0.55, 0.14, dFloorRef) * highlightMask;

        // Combine real-time illumination factor per pixel
        float roomIllum = lightField;
        // Keep baked bulbs/fairy/sign dimmed until their specific stage activates
        float bulbGate = mix(1.0, clamp(uChandelier * chandPool + uFairy * curtainMask + uSign * (signZone + floorRefZone) + uAmbient * 0.85, 0.0, 1.0), highlightMask * 0.85);
        float finalMix = clamp(roomIllum * bulbGate, 0.0, 1.0);

        vec3 color = mix(darkRoom, litColor, finalMix);

        // Warm golden ambient glow & natural shadow depth when lit
        vec3 warmGold = vec3(1.0, 0.87, 0.64);
        vec3 warmBlush = vec3(1.0, 0.80, 0.84);
        color += warmGold * chandPool * (0.14 + 0.10 * highlightMask);
        color += warmGold * fairySparkle * uFairy * twinkle * 0.14;
        color += warmGold * (signZone + floorRefZone * 0.7) * uSign * 0.12;
        color += mix(warmGold, warmBlush, 0.25) * uAmbient * smoothstep(0.95, 0.2, edgeDist) * 0.055;

        // -----------------------------------------------------------
        // STEP C: ULTRA-SMOOTH VOLUMETRIC OVERHEAD LIGHT RAYS
        //         (Mathematically feathered — ZERO hard stripe edges!)
        // -----------------------------------------------------------
        vec2 rayVec = clampedUv - vec2(0.50, 0.88);
        float rayDist = length(rayVec);
        float rayAngle = atan(rayVec.x, -rayVec.y);
        float downwardMask = smoothstep(-0.08, 0.14, -rayVec.y);
        float rayPattern =
          0.50 +
          0.26 * sin(rayAngle * 5.0 + 0.3 + sin(uTime * 0.35) * 0.15) +
          0.24 * cos(rayAngle * 9.0 - 0.4 + cos(uTime * 0.28) * 0.12);
        float rayFalloff = smoothstep(0.92, 0.05, rayDist) * smoothstep(1.15, 0.0, abs(rayAngle));
        float rayGlow = max(0.0, rayPattern) * rayFalloff * downwardMask * uRays * 0.16;
        color += warmGold * rayGlow;

        // Subtle cinematic vignette for luxury depth & grounded shadows
        float litVignette = mix(1.0, smoothstep(1.32, 0.34, edgeDist) * 0.30 + 0.72, uAmbient);
        color *= litVignette;

        // Slight filmic contrast enhancement once lit
        color = mix(color, smoothstep(0.0, 1.0, color) * 0.18 + color * 0.84, uAmbient * 0.65);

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

    // -----------------------------------------------------------------------
    // 2. GENUINE 3D LIGHTING RIG (STARTS DIM/OFF -> RAMPS UP VIA GSAP)
    // -----------------------------------------------------------------------
    ambientLight = new THREE.AmbientLight(0x6e6a8a, 0.08);
    roomScene.add(ambientLight);

    overheadWarmLight = new THREE.PointLight(0xffdfa6, 0.0, 24, 1.45);
    overheadWarmLight.position.set(0, 4.8, 2.5);
    roomScene.add(overheadWarmLight);

    blushFillLight = new THREE.PointLight(0xffcad6, 0.0, 18, 1.8);
    blushFillLight.position.set(-3.0, 1.2, 3.0);
    roomScene.add(blushFillLight);

    goldRimLight = new THREE.DirectionalLight(0xffe9be, 0.0);
    goldRimLight.position.set(2.0, 6.0, 4.0);
    roomScene.add(goldRimLight);

    // -----------------------------------------------------------------------
    // 3. DELICATE VELVETY 3D FALLING ROSE PETALS (ILLUMINATED BY 3D LIGHTS)
    // -----------------------------------------------------------------------
    const petalGeom = createCuppedPetalPlane();
    const petalTextures = [
      makeVelvetPetalTexture("#fff0f3", "#f4b8c8", "rgba(218, 134, 158, 0.85)"),
      makeVelvetPetalTexture("#fff7f2", "#f6dfd6", "rgba(232, 192, 178, 0.82)"),
      makeVelvetPetalTexture("#ffe4ec", "#e28ea6", "rgba(186, 86, 114, 0.84)")
    ];
    petalMats = petalTextures.map((tex) => new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.56,
      metalness: 0.05,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.05,
      opacity: 0.0
    }));

    const petalCount = isMobile ? 11 : 17;
    const petals = [];
    for (let i = 0; i < petalCount; i++) {
      const mesh = new THREE.Mesh(petalGeom, petalMats[i % petalMats.length]);
      const sc = 0.62 + Math.random() * 0.45;
      mesh.scale.set(sc, sc, sc);
      mesh.position.set(
        (Math.random() - 0.5) * 6.8,
        -3.2 + Math.random() * 7.2,
        -1.0 + Math.random() * 2.8
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      roomScene.add(mesh);
      petals.push({
        mesh,
        vy: 0.004 + Math.random() * 0.0045,
        swayAmp: 0.0038 + Math.random() * 0.0045,
        swaySpeed: 0.5 + Math.random() * 0.6,
        rx: (Math.random() - 0.5) * 0.012,
        ry: (Math.random() - 0.5) * 0.016,
        rz: (Math.random() - 0.5) * 0.01,
        phase: Math.random() * Math.PI * 2
      });
    }

    // -----------------------------------------------------------------------
    // 4. TWINKLING 3D CHANDELIER CRYSTAL GLINTS & CURTAIN FAIRY LIGHTS
    // -----------------------------------------------------------------------
    const starTex = makeStarGlintTexture();
    const glintSpecs = [
      // Chandelier crystal sparkles (ignite first with chandelier)
      { x: 0.0,   y: 2.35, z: -0.5, s: 0.44, group: "chand" },
      { x: -0.56, y: 2.15, z: -0.5, s: 0.36, group: "chand" },
      { x: 0.56,  y: 2.18, z: -0.5, s: 0.38, group: "chand" },
      { x: -0.26, y: 1.86, z: -0.4, s: 0.32, group: "chand" },
      { x: 0.30,  y: 1.88, z: -0.4, s: 0.34, group: "chand" },
      // Curtain fairy-light twinkles (ignite with fairy lights)
      { x: -1.85, y: 1.65, z: -1.3, s: 0.30, group: "fairy" },
      { x: -1.45, y: 0.45, z: -1.3, s: 0.28, group: "fairy" },
      { x: -0.75, y: -0.55, z: -1.3, s: 0.28, group: "fairy" },
      { x: 0.05,  y: -0.65, z: -1.3, s: 0.30, group: "fairy" },
      { x: 0.78,  y: -0.45, z: -1.3, s: 0.28, group: "fairy" },
      { x: 1.48,  y: 0.55, z: -1.3, s: 0.28, group: "fairy" },
      { x: 1.88,  y: 1.70, z: -1.3, s: 0.30, group: "fairy" },
      { x: -1.25, y: 2.05, z: -1.2, s: 0.26, group: "fairy" },
      { x: 1.25,  y: 2.02, z: -1.2, s: 0.26, group: "fairy" }
    ];

    glints = [];
    for (let i = 0; i < glintSpecs.length; i++) {
      const g = glintSpecs[i];
      const mat = new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(g.x, g.y, g.z);
      sprite.scale.set(g.s, g.s, 1);
      roomScene.add(sprite);
      glints.push({
        sprite,
        mat,
        group: g.group,
        baseScale: g.s,
        speed: 1.3 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2
      });
    }

    // -----------------------------------------------------------------------
    // 5. FINE 3D GOLDEN DUST PARTICLES CATCHING THE OVERHEAD LIGHT RAYS
    // -----------------------------------------------------------------------
    const dustCount = isMobile ? 42 : 68;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustPhases = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      dustPositions[i3] = (Math.random() - 0.5) * 7.6;
      dustPositions[i3 + 1] = -3.0 + Math.random() * 6.8;
      dustPositions[i3 + 2] = -2.2 + Math.random() * 4.4;
      dustPhases[i] = Math.random() * Math.PI * 2;
    }

    const dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustTex = makeGlowTexture("rgba(255,248,226,0.92)", "rgba(255,216,148,0.34)");
    dustMat = new THREE.PointsMaterial({
      size: isMobile ? 0.16 : 0.19,
      map: dustTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const dustPoints = new THREE.Points(dustGeom, dustMat);
    roomScene.add(dustPoints);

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

    roomOverlay.addEventListener("pointermove", (e) => {
      if (!roomActive) return;
      pointerX = ((e.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 2;
      pointerY = ((e.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 2;
    }, { passive: true });

    const clock = new THREE.Clock();

    function animateRoom() {
      if (!roomActive || roomOverlay.classList.contains("dismissed")) {
        stopRoom3D();
        return;
      }

      const t = clock.getElapsedTime();
      roomUniforms.uTime.value = t;

      // Subtle breathing camera motion (stronger once lights are on)
      const camMotion = 0.25 + 0.75 * lightRevealFactor.value;
      const targetCamX = (Math.sin(t * 0.26) * 0.18 + pointerX * 0.14) * camMotion;
      const targetCamY = 0.12 + (Math.cos(t * 0.2) * 0.1 - pointerY * 0.1) * camMotion;
      roomCamera.position.x += (targetCamX - roomCamera.position.x) * 0.032;
      roomCamera.position.y += (targetCamY - roomCamera.position.y) * 0.032;
      roomCamera.lookAt(0, 0.08, 0);

      // Synchronize subtle shader UV offset with camera pan
      roomUniforms.uCamOffset.value.set(
        -roomCamera.position.x * 0.012,
        (roomCamera.position.y - 0.12) * 0.010
      );

      // Gently animate velvety 3D rose petals falling & tumbling
      if (lightRevealFactor.value > 0.05) {
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.mesh.position.y -= p.vy;
          p.mesh.position.x += Math.sin(t * p.swaySpeed + p.phase) * p.swayAmp;
          p.mesh.rotation.x += p.rx;
          p.mesh.rotation.y += p.ry;
          p.mesh.rotation.z += p.rz;

          if (p.mesh.position.y < -3.6) {
            p.mesh.position.y = 3.8 + Math.random() * 0.6;
            p.mesh.position.x = (Math.random() - 0.5) * 6.8;
          }
        }
      }

      // Twinkle chandelier crystal reflections & curtain fairy-light glints by stage
      for (let i = 0; i < glints.length; i++) {
        const g = glints[i];
        const stageStrength = g.group === "chand" ? roomUniforms.uChandelier.value : roomUniforms.uFairy.value;
        const pulse = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * g.speed + g.phase));
        g.mat.opacity = stageStrength * pulse * 0.82;
        const sc = g.baseScale * (0.82 + 0.34 * pulse);
        g.sprite.scale.set(sc, sc, 1);
      }

      // Gently drift warm 3D dust motes catching the light
      if (dustMat && dustMat.opacity > 0.01) {
        const posAttr = dustGeom.attributes.position;
        for (let i = 0; i < dustCount; i++) {
          const i3 = i * 3;
          const ph = dustPhases[i];
          let y = posAttr.array[i3 + 1] + 0.0018;
          if (y > 3.8) y = -3.0;
          posAttr.array[i3 + 1] = y;
          posAttr.array[i3] += Math.sin(t * 0.42 + ph) * 0.001;
        }
        posAttr.needsUpdate = true;
      }

      // Subtle warm flicker on chandelier point light once switched on
      if (overheadWarmLight && roomUniforms.uChandelier.value > 0.5) {
        overheadWarmLight.intensity = 2.45 * roomUniforms.uChandelier.value + Math.sin(t * 1.7) * 0.12;
      }

      roomRenderer.render(roomScene, roomCamera);
      roomRaf = requestAnimationFrame(animateRoom);
    }

    roomRaf = requestAnimationFrame(animateRoom);
  }

  // -------------------------------------------------------------------------
  // GSAP CHOREOGRAPHED REAL-TIME LIGHTING SEQUENCE ON "TURN ON THE LIGHTS"
  // -------------------------------------------------------------------------
  function triggerDynamicLightsSequence() {
    if (lightsTriggered) return;
    lightsTriggered = true;

    if (!roomMounted) {
      mountDarkRoom3D();
    }

    const enterBtn = document.getElementById("enterCakeBtn");

    if (!roomUniforms || prefersReducedMotion) {
      if (enterBtn) {
        gsap.fromTo(
          enterBtn,
          { opacity: 0, y: 16, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 0.9, delay: 2.55, ease: "power3.out" }
        );
      }
      return;
    }

    const tl = gsap.timeline();

    // Stage 1 (0.0s - 0.7s): Chandelier switches on with realistic warm filament bloom
    tl.to(roomUniforms.uChandelier, { value: 0.42, duration: 0.18, ease: "power2.out" }, 0.0)
      .to(roomUniforms.uChandelier, { value: 0.28, duration: 0.10, ease: "power1.inOut" }, 0.18)
      .to(roomUniforms.uChandelier, { value: 1.0,  duration: 0.55, ease: "power2.out" }, 0.28)
      .to(overheadWarmLight, { intensity: 2.45, duration: 0.85, ease: "power2.out" }, 0.15);

    // Stage 2 (0.35s - 1.95s): Warm golden rays appear from above & light spreads naturally downward
    tl.to(roomUniforms.uRays, { value: 1.0, duration: 1.45, ease: "power2.out" }, 0.35)
      .to(roomUniforms.uSpread, { value: 1.0, duration: 1.75, ease: "power2.inOut" }, 0.40)
      .to(goldRimLight, { intensity: 1.3, duration: 1.5, ease: "power2.out" }, 0.45)
      .to(blushFillLight, { intensity: 0.95, duration: 1.6, ease: "power2.out" }, 0.65)
      .to(ambientLight, { intensity: 0.95, duration: 1.6, ease: "power2.out" }, 0.55)
      .to(ambientLight.color, { r: 1.0, g: 0.95, b: 0.88, duration: 1.5, ease: "power2.out" }, 0.55);

    // Stage 3 (1.15s - 2.35s): Fairy lights, "Happy Birthday Amina" sign & warm ambient glow awaken
    tl.to(roomUniforms.uFairy, { value: 1.0, duration: 1.25, ease: "power2.out" }, 1.10)
      .to(roomUniforms.uSign, { value: 1.0, duration: 1.15, ease: "power2.out" }, 1.25)
      .to(roomUniforms.uAmbient, { value: 1.0, duration: 1.35, ease: "power2.out" }, 1.05);

    // Stage 4 (1.35s - 2.8s): 3D rose petals, golden dust motes & smooth cinematic camera push-in
    tl.to(lightRevealFactor, { value: 1.0, duration: 1.5, ease: "power2.out" }, 1.25)
      .to(dustMat, { opacity: 0.68, duration: 1.5, ease: "power2.out" }, 1.35)
      .to(petalMats, { opacity: 0.88, duration: 1.4, stagger: 0.12, ease: "power2.out" }, 1.45)
      .to(roomUniforms.uCamZoom, { value: 1.015, duration: 2.6, ease: "power2.out" }, 0.35)
      .to(roomCamera.position, { z: 7.35, duration: 2.6, ease: "power2.out" }, 0.35);

    // Stage 5 (2.55s): Smooth reveal of "Let the Magic Begin ✨" button once room is fully illuminated
    if (enterBtn) {
      tl.fromTo(
        enterBtn,
        { opacity: 0, y: 18, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" },
        2.55
      );
    }
  }

  window.addEventListener("amina:roomEntered", mountDarkRoom3D, { once: true });
  window.addEventListener("amina:roomLightsOn", triggerDynamicLightsSequence, { once: true });
  window.addEventListener("amina:roomDismissed", stopRoom3D);
})();
