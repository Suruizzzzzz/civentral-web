/**
 * Civentral Mobile App Showcase — Subtle 3D Civic Network Background
 * Renders an undulating 3D perspective wave grid of glowing nodes and
 * connecting network lines, synchronized with Light/Dark theme (`civentral_theme`).
 */
(function () {
  const canvas = document.getElementById('mobileAppThreeCanvas');
  const section = document.getElementById('download-app');
  if (!canvas || !section) return;

  function hasWebGL() {
    try {
      const testCanvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl'))
      );
    } catch (e) {
      return false;
    }
  }

  if (!hasWebGL()) return;

  async function resolveThree() {
    if (typeof window.THREE !== 'undefined') return window.THREE;
    try {
      const base = typeof window.civentralBasePath !== 'undefined' ? window.civentralBasePath : '';
      const mod = await import(base + './assets/vendor/three/three.module.min.js');
      return mod;
    } catch (err) {
      return null;
    }
  }

  function createNodeTexture(THREE) {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const center = size / 2;
    const grad = ctx.createRadialGradient(center, center, 2, center, center, center);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.22)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  resolveThree().then(function (THREE) {
    if (!THREE) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
      });
    } catch (e) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 3.6, 11.5);
    camera.lookAt(0, -0.4, 0);

    // Network grid dimensions: 14 x 10 = 140 nodes
    const COLS = 14;
    const ROWS = 10;
    const TOTAL = COLS * ROWS;
    const SPACING_X = 1.45;
    const SPACING_Z = 1.2;

    const networkGroup = new THREE.Group();
    networkGroup.rotation.x = 0.14;
    networkGroup.position.y = -0.7;
    scene.add(networkGroup);

    // Precompute base coordinates & split nodes into primary/secondary civic color groups
    const baseCoords = new Float32Array(TOTAL * 3);
    const primaryIndices = [];
    const secondaryIndices = [];

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const x = (c - (COLS - 1) / 2) * SPACING_X;
        const z = (r - (ROWS - 1) / 2) * SPACING_Z;
        baseCoords[idx * 3] = x;
        baseCoords[idx * 3 + 1] = 0;
        baseCoords[idx * 3 + 2] = z;

        if ((c + r) % 3 === 0) {
          secondaryIndices.push(idx);
        } else {
          primaryIndices.push(idx);
        }
      }
    }

    // Build edge pairs for LineSegments (grid neighbors + subtle diagonal civic links)
    const edgePairs = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        if (c < COLS - 1) edgePairs.push(idx, idx + 1);
        if (r < ROWS - 1) edgePairs.push(idx, idx + COLS);
        if (c < COLS - 1 && r < ROWS - 1 && (c + r) % 2 === 0) {
          edgePairs.push(idx, idx + COLS + 1);
        }
      }
    }

    const linePositions = new Float32Array(edgePairs.length * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x1e5b82,
      transparent: true,
      opacity: 0.25
    });
    const networkLines = new THREE.LineSegments(lineGeo, lineMat);
    networkGroup.add(networkLines);

    const nodeTex = createNodeTexture(THREE);

    const primaryPositions = new Float32Array(primaryIndices.length * 3);
    const primaryGeo = new THREE.BufferGeometry();
    primaryGeo.setAttribute('position', new THREE.BufferAttribute(primaryPositions, 3));
    const primaryMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      map: nodeTex,
      size: 0.28,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      sizeAttenuation: true
    });
    const primaryPoints = new THREE.Points(primaryGeo, primaryMat);
    networkGroup.add(primaryPoints);

    const secondaryPositions = new Float32Array(secondaryIndices.length * 3);
    const secondaryGeo = new THREE.BufferGeometry();
    secondaryGeo.setAttribute('position', new THREE.BufferAttribute(secondaryPositions, 3));
    const secondaryMat = new THREE.PointsMaterial({
      color: 0x176b87,
      map: nodeTex,
      size: 0.34,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      sizeAttenuation: true
    });
    const secondaryPoints = new THREE.Points(secondaryGeo, secondaryMat);
    networkGroup.add(secondaryPoints);

    // Live mutated vertex positions
    const currentCoords = new Float32Array(TOTAL * 3);

    function updateGeometry(time) {
      for (let i = 0; i < TOTAL; i++) {
        const i3 = i * 3;
        const bx = baseCoords[i3];
        const bz = baseCoords[i3 + 2];
        const wave =
          Math.sin(bx * 0.42 + time * 0.9) * 0.48 +
          Math.cos(bz * 0.5 + time * 0.72) * 0.36;

        currentCoords[i3] = bx + Math.sin(time * 0.4 + bz * 0.3) * 0.08;
        currentCoords[i3 + 1] = wave;
        currentCoords[i3 + 2] = bz;
      }

      for (let p = 0; p < primaryIndices.length; p++) {
        const src = primaryIndices[p] * 3;
        const dst = p * 3;
        primaryPositions[dst] = currentCoords[src];
        primaryPositions[dst + 1] = currentCoords[src + 1];
        primaryPositions[dst + 2] = currentCoords[src + 2];
      }
      primaryGeo.attributes.position.needsUpdate = true;

      for (let s = 0; s < secondaryIndices.length; s++) {
        const src = secondaryIndices[s] * 3;
        const dst = s * 3;
        secondaryPositions[dst] = currentCoords[src];
        secondaryPositions[dst + 1] = currentCoords[src + 1];
        secondaryPositions[dst + 2] = currentCoords[src + 2];
      }
      secondaryGeo.attributes.position.needsUpdate = true;

      for (let e = 0; e < edgePairs.length; e++) {
        const src = edgePairs[e] * 3;
        const dst = e * 3;
        linePositions[dst] = currentCoords[src];
        linePositions[dst + 1] = currentCoords[src + 1];
        linePositions[dst + 2] = currentCoords[src + 2];
      }
      lineGeo.attributes.position.needsUpdate = true;
    }

    const targetPrimaryColor = new THREE.Color(0x38bdf8);
    const targetSecondaryColor = new THREE.Color(0x176b87);
    const targetLineColor = new THREE.Color(0x1e5b82);
    let targetPrimaryOpacity = 0.36;
    let targetSecondaryOpacity = 0.34;
    let targetLineOpacity = 0.26;

    function setThemeTargets(snapImmediately) {
      const isDark = document.documentElement.classList.contains('dark');
      if (isDark) {
        targetPrimaryColor.setHex(0x38bdf8);
        targetSecondaryColor.setHex(0x176b87);
        targetLineColor.setHex(0x1e5b82);
        targetPrimaryOpacity = 0.36;
        targetSecondaryOpacity = 0.34;
        targetLineOpacity = 0.26;
      } else {
        targetPrimaryColor.setHex(0x176b87);
        targetSecondaryColor.setHex(0x1e5b82);
        targetLineColor.setHex(0x94a3b8);
        targetPrimaryOpacity = 0.34;
        targetSecondaryOpacity = 0.28;
        targetLineOpacity = 0.28;
      }

      if (snapImmediately) {
        primaryMat.color.copy(targetPrimaryColor);
        secondaryMat.color.copy(targetSecondaryColor);
        lineMat.color.copy(targetLineColor);
        primaryMat.opacity = targetPrimaryOpacity;
        secondaryMat.opacity = targetSecondaryOpacity;
        lineMat.opacity = targetLineOpacity;
      }
    }

    function lerpThemeColors(alpha) {
      primaryMat.color.lerp(targetPrimaryColor, alpha);
      secondaryMat.color.lerp(targetSecondaryColor, alpha);
      lineMat.color.lerp(targetLineColor, alpha);
      primaryMat.opacity += (targetPrimaryOpacity - primaryMat.opacity) * alpha;
      secondaryMat.opacity += (targetSecondaryOpacity - secondaryMat.opacity) * alpha;
      lineMat.opacity += (targetLineOpacity - lineMat.opacity) * alpha;
    }

    function resizeRenderer() {
      const rect = section.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
    }

    // Subtle pointer parallax
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    section.addEventListener('pointermove', function (e) {
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetMouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }, { passive: true });

    section.addEventListener('pointerleave', function () {
      targetMouseX = 0;
      targetMouseY = 0;
    });

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isVisible = true;
    let rafId = null;
    let elapsed = 0;
    let lastTimestamp = 0;

    function renderStaticFrame() {
      updateGeometry(0.8);
      renderer.render(scene, camera);
    }

    function animate(now) {
      if (!isVisible || reducedMotionQuery.matches) {
        rafId = null;
        return;
      }
      if (!lastTimestamp) lastTimestamp = now;
      const delta = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;
      elapsed += delta;

      currentMouseX += (targetMouseX - currentMouseX) * 0.05;
      currentMouseY += (targetMouseY - currentMouseY) * 0.05;

      networkGroup.rotation.y = currentMouseX * 0.09;
      networkGroup.rotation.x = 0.14 + currentMouseY * 0.05;

      lerpThemeColors(Math.min(1, delta * 8));
      updateGeometry(elapsed);
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    }

    function startLoop() {
      if (reducedMotionQuery.matches) {
        renderStaticFrame();
        return;
      }
      if (rafId === null && isVisible) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(animate);
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // Pause rendering when scrolled off-screen
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        });
      }, { threshold: 0.05 });
      observer.observe(section);
    }

    // Live theme sync (smooth color transition without resetting wave)
    function handleThemeUpdate() {
      const snap = reducedMotionQuery.matches || !isVisible;
      setThemeTargets(snap);
      if (snap) {
        renderer.render(scene, camera);
      }
    }

    window.addEventListener('civentralThemeChanged', handleThemeUpdate);
    window.addEventListener('storage', function (e) {
      if (e.key === 'civentral_theme') handleThemeUpdate();
    });
    const classObserver = new MutationObserver(handleThemeUpdate);
    classObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    window.addEventListener('resize', function () {
      resizeRenderer();
      if (reducedMotionQuery.matches || !isVisible) {
        renderer.render(scene, camera);
      }
    }, { passive: true });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', function () {
        if (reducedMotionQuery.matches) {
          stopLoop();
          setThemeTargets(true);
          renderStaticFrame();
        } else {
          startLoop();
        }
      });
    }

    // Initial mount
    resizeRenderer();
    setThemeTargets(true);
    if (reducedMotionQuery.matches) {
      renderStaticFrame();
    } else {
      startLoop();
    }
  });
})();
