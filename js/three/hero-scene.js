// ==========================================================================
// KETAN.DEV — Homepage 3D Interactive Network Visualization
// ==========================================================================

import {
  THREE_CDN,
  isWebGLAvailable,
  prefersReducedMotion,
  isMobileViewport,
  setupSceneLifecycle
} from './three-utils.js';

async function initHeroScene() {
  const container = document.getElementById('hero-3d-container');
  if (!container) return;

  if (!isWebGLAvailable() || prefersReducedMotion()) {
    // Graceful static fallback (CSS grid & subtle gradient remain visible)
    container.setAttribute('data-webgl', 'fallback');
    return;
  }

  let THREE;
  try {
    THREE = await import(THREE_CDN);
  } catch (_) {
    container.setAttribute('data-webgl', 'fallback');
    return;
  }

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
  camera.position.set(0, 0.4, 15.5);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isMobileViewport(),
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  container.appendChild(renderer.domElement);

  const networkGroup = new THREE.Group();
  networkGroup.position.x = isMobileViewport() ? 0 : 2.6;
  scene.add(networkGroup);

  // Create interconnected 3D nodes
  const nodeCount = isMobileViewport() ? 20 : 34;
  const nodes = [];
  const nodeGeo = new THREE.SphereGeometry(0.14, 14, 14);
  const greenMat = new THREE.MeshBasicMaterial({ color: 0x55e69a });
  const cyanMat = new THREE.MeshBasicMaterial({ color: 0x69c8c1 });
  const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const nodeMeshes = [];
  for (let i = 0; i < nodeCount; i += 1) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const radius = 3.8 + (i % 3) * 1.15;

    const pos = new THREE.Vector3(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta) * 0.85,
      radius * Math.cos(phi)
    );

    const mesh = new THREE.Mesh(nodeGeo, i % 3 === 0 ? cyanMat : greenMat);
    mesh.position.copy(pos);
    mesh.userData = { baseMat: i % 3 === 0 ? cyanMat : greenMat, baseScale: 1 };
    networkGroup.add(mesh);
    nodeMeshes.push(mesh);
    nodes.push(pos);
  }

  // Connect nearby nodes with lines
  const linePositions = [];
  const edges = [];
  const maxDist = isMobileViewport() ? 3.9 : 3.6;

  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const dist = nodes[i].distanceTo(nodes[j]);
      if (dist < maxDist) {
        linePositions.push(
          nodes[i].x, nodes[i].y, nodes[i].z,
          nodes[j].x, nodes[j].y, nodes[j].z
        );
        edges.push([nodes[i], nodes[j]]);
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x55e69a,
    transparent: true,
    opacity: 0.22
  });
  const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
  networkGroup.add(lineSegments);

  // Animated communication pulses traveling along edges
  const pulseCount = Math.min(edges.length, isMobileViewport() ? 8 : 16);
  const pulseGeo = new THREE.SphereGeometry(0.065, 8, 8);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0x69c8c1 });
  const pulses = [];

  for (let i = 0; i < pulseCount; i += 1) {
    const edge = edges[Math.floor((i * edges.length) / pulseCount)];
    const mesh = new THREE.Mesh(pulseGeo, pulseMat);
    networkGroup.add(mesh);
    pulses.push({
      mesh,
      a: edge[0],
      b: edge[1],
      t: Math.random(),
      speed: 0.004 + Math.random() * 0.005
    });
  }

  // Floating background particles
  const particleCount = isMobileViewport() ? 60 : 150;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    pPos[i * 3] = (Math.random() - 0.5) * 26;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x69c8c1,
    size: 0.055,
    transparent: true,
    opacity: 0.45
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Mouse parallax + raycaster node highlighting
  const pointer = new THREE.Vector2(99, 99);
  const targetParallax = { x: 0, y: 0 };
  const raycaster = new THREE.Raycaster();
  let hoveredNode = null;

  const onPointerMove = (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    pointer.set(nx, ny);
    targetParallax.x = nx * 0.65;
    targetParallax.y = ny * 0.45;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  setupSceneLifecycle({
    container,
    renderer,
    onResize: (w, h) => {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      networkGroup.position.x = isMobileViewport() ? 0 : 2.6;
    },
    onTick: () => {
      networkGroup.rotation.y += 0.0018;
      networkGroup.rotation.x += 0.0005;
      particles.rotation.y -= 0.0004;

      // Smooth camera parallax
      camera.position.x += (targetParallax.x - camera.position.x) * 0.035;
      camera.position.y += (0.4 + targetParallax.y - camera.position.y) * 0.035;
      camera.lookAt(networkGroup.position.x * 0.35, 0, 0);

      // Move communication pulses
      for (let i = 0; i < pulses.length; i += 1) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t > 1) p.t = 0;
        p.mesh.position.lerpVectors(p.a, p.b, p.t);
      }

      // Raycaster node highlight
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      if (hoveredNode && (!hits.length || hits[0].object !== hoveredNode)) {
        hoveredNode.material = hoveredNode.userData.baseMat;
        hoveredNode.scale.setScalar(1);
        hoveredNode = null;
      }
      if (hits.length) {
        hoveredNode = hits[0].object;
        hoveredNode.material = highlightMat;
        hoveredNode.scale.setScalar(1.65);
      }

      renderer.render(scene, camera);
    },
    onDispose: () => {
      window.removeEventListener('pointermove', onPointerMove);
      nodeGeo.dispose();
      greenMat.dispose();
      cyanMat.dispose();
      highlightMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    }
  });
}

initHeroScene();
