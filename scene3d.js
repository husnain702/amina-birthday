/* ==========================================================================
   AMINA'S REAL 3D INTERACTIVE BIRTHDAY EXPERIENCE
   Actual ES Module Imports: Three.js (WebGL) + GSAP + ScrollTrigger
   Four Live Three.js WebGL Scenes + GSAP ScrollTrigger 3D Choreography:
     1. #threeBgCanvas      - Full-viewport 3D hearts, curved petals & golden stardust
     2. #heroThreeCanvas    - Interactive 3D ruby-rose heart + gold rings (360° touch spin)
     3. #galleryThreeCanvas - REAL Three.js 3D Photo Carousel mounting Amina's 5 real photos
     4. #threeFinaleCanvas  - Dedicated Three.js 3D spherical fireworks & starry depth sky
   Plus GSAP + ScrollTrigger 3D scrubbed parallax for Our Little Love Story,
   3D Envelope Timeline for the Birthday Letter, and passive 3D card tilt.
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
  const geo = new THREE.PlaneGeometry(0.54, 0.7, 4, 4);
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

// ==========================================================================
// SCENE 1: FULL-VIEWPORT THREE.JS ROMANTIC 3D WORLD (#threeBgCanvas)
// ==========================================================================
function initWorldThree() {
  const canvas = document.getElementById("threeBgCanvas");
  if (!canvas || !webglOK) return;

  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isMobile, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 14);

    scene.add(new THREE.AmbientLight(0xfff1f5, 0.95));
    const goldKey = new THREE.DirectionalLight(0xffdfb0, 1.5);
    goldKey.position.set(6, 9, 10);
    scene.add(goldKey);
    const roseRim = new THREE.DirectionalLight(0xff7ca6, 0.95);
    roseRim.position.set(-8, -4, 6);
    scene.add(roseRim);
    const orbitLight = new THREE.PointLight(0xffd27a, 1.6, 36);
    orbitLight.position.set(0, 4, 8);
    scene.add(orbitLight);

    const heartsGroup = new THREE.Group();
    const heartGeo = makeBeveledHeartGeometry(1);
    const heartMats = [
      new THREE.MeshStandardMaterial({ color: 0xe63963, roughness: 0.2, metalness: 0.4, emissive: 0x3a0716, emissiveIntensity: 0.25 }),
      new THREE.MeshStandardMaterial({ color: 0xf4a2bc, roughness: 0.24, metalness: 0.3, emissive: 0x3b1220, emissiveIntensity: 0.18 }),
      new THREE.MeshStandardMaterial({ color: 0xe6bc72, roughness: 0.18, metalness: 0.8, emissive: 0x3d2808, emissiveIntensity: 0.24 })
    ];
    const heartCount = isMobile ? 16 : 24;
    for (let i = 0; i < heartCount; i++) {
      const m = new THREE.Mesh(heartGeo, heartMats[i % heartMats.length]);
      const side = i % 2 === 0 ? -1 : 1;
      const xSpread = isMobile ? 3.2 + Math.random() * 4.5 : 4.5 + Math.random() * 6.5;
      m.position.set(side * xSpread, (Math.random() - 0.5) * 18, -10 + Math.random() * 13);
      const sc = 0.46 + Math.random() * 0.54;
      m.scale.set(sc, sc, sc);
      m.rotation.set((Math.random() - 0.5) * 0.4, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.4);
      m.userData = { speedY: 0.2 + Math.random() * 0.28, rotSpeedY: (Math.random() - 0.5) * 0.9, phase: Math.random() * Math.PI * 2 };
      heartsGroup.add(m);
    }
    scene.add(heartsGroup);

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
      const sc = 0.72 + Math.random() * 0.62;
      p.scale.set(sc, sc, sc);
      p.userData = { fallSpeed: 0.3 + Math.random() * 0.4, swayAmp: 0.45 + Math.random() * 0.55, rotX: 0.45 + Math.random() * 0.85, rotZ: (Math.random() - 0.5) * 0.9, phase: Math.random() * Math.PI * 2 };
      petalsGroup.add(p);
    }
    scene.add(petalsGroup);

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
        size: isMobile ? 0.36 : 0.4,
        map: makeGlowTexture("rgba(255,252,235,1)", "rgba(255,212,148,0.48)"),
        vertexColors: true,
        transparent: true,
        opacity: 0.86,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(dustPoints);

    const camTarget = { x: 0, y: 0 };
    const camCur = { x: 0, y: 0 };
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
      camera.position.x = camCur.x + Math.sin(t * 0.28) * 0.7;
      camera.position.y = camCur.y + Math.cos(t * 0.22) * 0.4 - scrollProg * 3.2;
      camera.position.z = 14 - Math.sin(scrollProg * Math.PI) * 2.0;
      camera.lookAt(0, -scrollProg * 2.6, -2);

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

// ==========================================================================
// SCENE 2: INTERACTIVE THREE.JS 3D HERO CENTERPIECE (#heroThreeCanvas)
// Sculpted Ruby-Rose 3D Heart + Rotating Champagne-Gold Rings + Orbiting Gems
// ==========================================================================
function initHeroCenterpieceThree() {
  const canvas = document.getElementById("heroThreeCanvas");
  if (!canvas || !webglOK) return;

  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
    camera.position.set(0, 0.1, 5.2);

    function resizeHero() {
      const w = canvas.clientWidth || 300;
      const h = canvas.clientHeight || 240;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    }
    resizeHero();
    setTimeout(resizeHero, 180);
    window.addEventListener("resize", resizeHero, { passive: true });

    scene.add(new THREE.AmbientLight(0xfff2f6, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffe6b8, 2.0);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);
    const pinkFill = new THREE.PointLight(0xff5c8a, 1.8, 16);
    pinkFill.position.set(-4, -2, 4);
    scene.add(pinkFill);
    const goldBack = new THREE.PointLight(0xffd27a, 1.6, 16);
    goldBack.position.set(3, -3, -3);
    scene.add(goldBack);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const heroHeart = new THREE.Mesh(
      makeBeveledHeartGeometry(1.24),
      new THREE.MeshStandardMaterial({
        color: 0xd91c48,
        roughness: 0.15,
        metalness: 0.45,
        emissive: 0x4d0618,
        emissiveIntensity: 0.4
      })
    );
    pivot.add(heroHeart);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf2c97d,
      roughness: 0.16,
      metalness: 0.9,
      emissive: 0x452c08,
      emissiveIntensity: 0.28
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.048, 16, 72), goldMat);
    ring1.rotation.set(1.15, 0.35, 0);
    pivot.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.032, 14, 72), goldMat);
    ring2.rotation.set(-0.95, -0.45, 0);
    pivot.add(ring2);

    const gemGroup = new THREE.Group();
    const gemGeo = new THREE.OctahedronGeometry(0.12, 0);
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c4,
      roughness: 0.12,
      metalness: 0.85,
      emissive: 0xc98a2e,
      emissiveIntensity: 0.6
    });
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Mesh(gemGeo, gemMat);
      const a = (Math.PI * 2 * i) / 12;
      const r = 1.66 + (i % 2) * 0.34;
      g.position.set(Math.cos(a) * r, Math.sin(a * 2) * 0.68, Math.sin(a) * r);
      gemGroup.add(g);
    }
    pivot.add(gemGroup);

    let dragging = false;
    let prevX = 0;
    let velY = 0.013;
    let inView = true;

    canvas.addEventListener("mousedown", (e) => { dragging = true; prevX = e.clientX; });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      velY = dx * 0.012;
      pivot.rotation.y += dx * 0.015;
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
      pivot.rotation.y += dx * 0.017;
    }, { passive: true });
    canvas.addEventListener("touchend", () => { dragging = false; }, { passive: true });

    const heroSeal = document.getElementById("heroHeartSeal");
    if (heroSeal) heroSeal.addEventListener("click", () => { velY = 0.25; });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        if (inView) resizeHero();
      }, { threshold: 0.05 }).observe(canvas);
    }

    const clock = new THREE.Clock();
    function tickHero() {
      requestAnimationFrame(tickHero);
      if (!inView || document.visibilityState !== "visible") return;
      const t = clock.elapsedTime;
      if (!dragging) {
        velY += (0.012 - velY) * 0.04;
        pivot.rotation.y += velY;
      }
      pivot.rotation.x = Math.sin(t * 0.9) * 0.15;
      heroHeart.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05);
      ring1.rotation.z = t * 0.5;
      ring2.rotation.z = -t * 0.38;
      gemGroup.rotation.y = -t * 0.54;
      renderer.render(scene, camera);
    }
    tickHero();
  } catch (_) {}
}

// ==========================================================================
// SCENE 3: REAL THREE.JS WEBGL 3D PHOTO GALLERY CAROUSEL (#galleryThreeCanvas)
// Mounts Amina's 5 real uploaded photos onto real 3D champagne-gold frames
// arranged in a 3D ring with real lighting, GSAP 3D rotation & touch swipe!
// ==========================================================================
function initThreePhotoGallery() {
  const canvas = document.getElementById("galleryThreeCanvas");
  const wrap = document.getElementById("gallery3DWrap");
  const prevBtn = document.getElementById("album3DPrev");
  const nextBtn = document.getElementById("album3DNext");
  const counterPill = document.getElementById("albumCounterPill");
  const captionMain = document.getElementById("photoCaptionMain");
  const thumbs = Array.from(document.querySelectorAll(".photo-thumb"));
  const lightbox = document.getElementById("photoLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");

  const photos = [
    { src: "amina.jpg", caption: "My Forever Favourite Person ❤️" },
    { src: "amina-2.jpg", caption: "Meri Pookie, Meri Shahzadi 👑" },
    { src: "amina-3.jpg", caption: "My Queen Flying High ❤️" },
    { src: "amina-4.jpg", caption: "Grace, Elegance & Pure Beauty ✨" },
    { src: "amina-5.jpg", caption: "My Forever Bride & Best Friend 💍" }
  ];

  if (!canvas || !webglOK) return;

  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 60);
    camera.position.set(0, 0.35, isMobile ? 6.6 : 6.1);
    camera.lookAt(0, 0, 0);

    function resizeGallery() {
      const w = (wrap && wrap.clientWidth) || 340;
      const h = canvas.clientHeight || 360;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    }
    resizeGallery();
    setTimeout(resizeGallery, 200);
    window.addEventListener("resize", resizeGallery, { passive: true });

    // Gallery Studio Lighting
    scene.add(new THREE.AmbientLight(0xfff5f8, 1.15));
    const spot = new THREE.DirectionalLight(0xffe9c4, 1.45);
    spot.position.set(3, 6, 8);
    scene.add(spot);
    const roseAccent = new THREE.PointLight(0xff84aa, 1.1, 18);
    roseAccent.position.set(-4, 1, 5);
    scene.add(roseAccent);

    // Subtle Champagne-Gold Reflective Stage Pedestal Ring
    const pedestalRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.025, 12, 80),
      new THREE.MeshStandardMaterial({ color: 0xe6bc72, roughness: 0.2, metalness: 0.88 })
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = -1.68;
    scene.add(pedestalRing);

    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const loader = new THREE.TextureLoader();
    const radius = 2.55;
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xe6be74,
      roughness: 0.22,
      metalness: 0.85
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: 0xf9dfe7,
      roughness: 0.4,
      metalness: 0.2
    });

    const frameGroups = [];

    photos.forEach((item, i) => {
      const angle = (i / photos.length) * Math.PI * 2;
      const frameHolder = new THREE.Group();
      frameHolder.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      frameHolder.rotation.y = angle;

      // Default 3:4 portrait size; updated dynamically to match exact image proportions!
      const frameW = 2.02;
      const frameH = 2.7;

      const bezel = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.16, frameH + 0.16, 0.1), frameMat);
      frameHolder.add(bezel);

      const backPlate = new THREE.Mesh(new THREE.PlaneGeometry(frameW, frameH), backMat);
      backPlate.position.z = -0.055;
      backPlate.rotation.y = Math.PI;
      frameHolder.add(backPlate);

      const photoMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(frameW, frameH), photoMat);
      photoMesh.position.z = 0.056;
      frameHolder.add(photoMesh);

      loader.load(item.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        photoMat.map = tex;
        photoMat.needsUpdate = true;
        if (tex.image && tex.image.width && tex.image.height) {
          const aspect = tex.image.width / tex.image.height;
          const adjH = 2.72;
          const adjW = Math.min(2.35, Math.max(1.55, adjH * aspect));
          photoMesh.geometry.dispose();
          photoMesh.geometry = new THREE.PlaneGeometry(adjW, adjH);
          bezel.geometry.dispose();
          bezel.geometry = new THREE.BoxGeometry(adjW + 0.16, adjH + 0.16, 0.1);
        }
      });

      carouselGroup.add(frameHolder);
      frameGroups.push(frameHolder);
    });

    let activeIdx = 0;
    let targetRotY = 0;

    function rotateToPhoto(newIdx) {
      const total = photos.length;
      const wrapped = ((newIdx % total) + total) % total;
      let diff = wrapped - activeIdx;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;

      activeIdx = wrapped;
      targetRotY -= (diff / total) * Math.PI * 2;

      gsap.to(carouselGroup.rotation, {
        y: targetRotY,
        duration: 0.82,
        ease: "power3.out",
        overwrite: true
      });

      thumbs.forEach((t, i) => t.classList.toggle("active", i === activeIdx));
      if (counterPill) counterPill.textContent = `${activeIdx + 1} / ${total}`;
      if (captionMain) captionMain.textContent = photos[activeIdx].caption;
    }

    thumbs.forEach((t, i) => t.addEventListener("click", () => rotateToPhoto(i)));
    if (prevBtn) prevBtn.addEventListener("click", () => rotateToPhoto(activeIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => rotateToPhoto(activeIdx + 1));

    // Touch swipe rotates the 3D carousel; clean tap zooms the active photo in Lightbox!
    let sx = 0, sy = 0, moved = false;
    canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false; }
    }, { passive: true });
    canvas.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && Math.abs(e.touches[0].clientX - sx) > 12) moved = true;
    }, { passive: true });
    canvas.addEventListener("touchend", (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.1) {
        rotateToPhoto(dx < 0 ? activeIdx + 1 : activeIdx - 1);
      } else if (!moved && Math.abs(dx) < 12 && Math.abs(dy) < 12) {
        openActiveLightbox();
      }
    }, { passive: true });

    canvas.addEventListener("click", () => openActiveLightbox());

    function openActiveLightbox() {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = photos[activeIdx].src;
      if (lightboxCaption) lightboxCaption.textContent = photos[activeIdx].caption;
      lightbox.hidden = false;
      gsap.fromTo(lightboxImg, { opacity: 0, scale: 0.72, rotateX: 16 }, { opacity: 1, scale: 1, rotateX: 0, duration: 0.52, ease: "back.out(1.4)" });
    }

    let inView = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        if (inView) resizeGallery();
      }, { threshold: 0.05 }).observe(canvas);
    }

    const clock = new THREE.Clock();
    function tickGallery() {
      requestAnimationFrame(tickGallery);
      if (!inView || document.visibilityState !== "visible") return;
      const t = clock.elapsedTime;
      frameGroups.forEach((fg, i) => {
        fg.position.y = Math.sin(t * 1.3 + i * 1.2) * 0.08;
      });
      pedestalRing.rotation.z = t * 0.25;
      renderer.render(scene, camera);
    }
    tickGallery();
  } catch (_) {}
}

// ==========================================================================
// SCENE 4: DEDICATED THREE.JS 3D FINALE FIREWORKS SKY (#threeFinaleCanvas)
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
        const speed = 2.8 + Math.random() * 5.6;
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
            }, 1400);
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
      camera.position.x = Math.sin(t * 0.35) * 1.0;
      camera.position.y = Math.cos(t * 0.28) * 0.5;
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
// SCENE 5: GSAP + SCROLLTRIGGER CINEMATIC 3D STORYTELLING & ENVELOPE TIMELINE
// ==========================================================================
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

  if (prefersReducedMotion) return;

  // Hero 3D Cinematic Entrance Timeline (Unhurried, Choreographed Reveal)
  const heroTl = gsap.timeline();
  heroTl
    .fromTo(".hero-cover-card", { opacity: 0, y: 32, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" })
    .fromTo(".hero-3d-stage", { opacity: 0, scale: 0.84, y: 18 }, { opacity: 1, scale: 1, y: 0, duration: 0.85, ease: "power2.out" }, "-=0.55")
    .fromTo(".hero-ornamental-frame", { opacity: 0, y: 24, rotateX: -10, scale: 0.94 }, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.9, ease: "power3.out" }, "-=0.45")
    .fromTo(".hero-nicknames-handwritten, .hero-calligraphy-sig, .hero-seal-wrap, #heroScrollCue", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.12, ease: "power2.out" }, "-=0.45");

  // Smooth 3D ScrollTrigger Section Transitions
  document.querySelectorAll("#restOfSurprises .story-section:not(#hero)").forEach((sec) => {
    const inner = sec.querySelector(".section-inner");
    if (!inner) return;
    gsap.fromTo(
      inner,
      { opacity: 0.2, y: 54, rotateX: 10, transformPerspective: 1200 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.95,
        ease: "power3.out",
        scrollTrigger: { trigger: sec, start: "top 86%", once: true }
      }
    );
  });

  // Our Little Love Story — Scrubbed 3D Scrapbook Parallax + Depth Flip Reveal
  document.querySelectorAll(".scrapbook-card").forEach((card, i) => {
    const fromRotY = i % 2 === 0 ? -18 : 18;
    gsap.fromTo(
      card,
      { opacity: 0, y: 64, rotateY: fromRotY, rotateX: 14, scale: 0.9 },
      {
        opacity: 1,
        y: 0,
        rotateY: 0,
        rotateX: 0,
        scale: 1,
        duration: 0.92,
        ease: "power3.out",
        scrollTrigger: { trigger: card, start: "top 88%", once: true }
      }
    );
  });

  // 3D Love Envelope Stage Entrance & GSAP Opening Timeline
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

  const loveEnv = document.getElementById("loveLetterEnvelope");
  if (loveEnv) {
    loveEnv.addEventListener("click", () => {
      const tl = gsap.timeline();
      tl.to(loveEnv, { rotateX: 14, scale: 1.04, duration: 0.25, ease: "power2.out" })
        .to(".love-wax-seal", { scale: 1.5, opacity: 0, duration: 0.35, ease: "back.in(2)" }, "<")
        .to(".love-env-flap", { rotateX: -180, duration: 0.65, ease: "power2.inOut" }, "-=0.15")
        .to(".love-env-sheet-peek", { y: -66, scale: 1.06, duration: 0.55, ease: "power3.out" }, "-=0.25");
    }, { once: true });
  }

  // Animated Golden Timeline Spine Progress (Scrubbed with ScrollTrigger!)
  const timelineLine = document.getElementById("timelineProgressLine");
  const loveStorySec = document.getElementById("loveStory");
  if (timelineLine && loveStorySec) {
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

  // Final Surprise Emotional Climax — Choreographed GSAP ScrollTrigger Reveal
  const finaleInner = document.querySelector(".finale-inner");
  if (finaleInner) {
    const climaxTl = gsap.timeline({
      scrollTrigger: { trigger: "#finale", start: "top 72%", once: true }
    });
    climaxTl
      .fromTo(".finale-crown", { opacity: 0, scale: 0.4, y: 24 }, { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: "back.out(1.7)" })
      .fromTo(".finale-tag", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, "-=0.35")
      .fromTo(".finale-heading", { opacity: 0, y: 28, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: "power3.out" }, "-=0.25")
      .fromTo(".finale-date-line, .finale-promise, .finale-divider, .finale-signature, .finale-actions", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.14, ease: "power2.out" }, "-=0.35");
  }

  // Reasons Love Cards Staggered 3D Entrance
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

// ==========================================================================
// BOOT ENTIRE 3D EXPERIENCE IN SYNC WITH CINEMATIC CURTAIN DISSOLVE
// ==========================================================================
function boot3DExperience() {
  if (initialized) return;
  initialized = true;
  webglOK = checkWebGL() && !prefersReducedMotion;

  document.body.classList.add("world-3d-active");
  initWorldThree();
  initHeroCenterpieceThree();
  initThreePhotoGallery();
  initFinaleThree();

  // Wait until the rose-gold curtain starts dissolving so the GSAP cinema reveal
  // plays smoothly into view with zero abrupt pop or double-flash!
  setTimeout(() => {
    initGsapChoreography();
    ScrollTrigger.refresh();
  }, 460);
}

window.addEventListener("amina:enterCelebration3D", boot3DExperience, { once: true });
