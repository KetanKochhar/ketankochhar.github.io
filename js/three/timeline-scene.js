// ==========================================================================
// KETAN.DEV — Experience Page Subtle 3D Depth Field
// ==========================================================================

import {
  THREE_CDN,
  isWebGLAvailable,
  prefersReducedMotion,
  isMobileViewport,
  setupSceneLifecycle
} from './three-utils.js';

async function initTimelineScene() {
  const container = document.getElementById('experience-3d-bg');
  if (!container || !isWebGLAvailable() || prefersReducedMotion()) return;

  let THREE;
  try {
    THREE = await import(THREE_CDN);
  } catch (_) {
    return;
  }

  const width = container.clientWidth || 800;
  const height = container.clientHeight || 260;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 80);
  camera.position.set(0, 0, 12);

  const renderer = new THREE.WebGLRenderer({ antialias: !isMobileViewport(), alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  container.appendChild(renderer.domElement);

  const geo = new THREE.IcosahedronGeometry(0.45, 0);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x55e69a,
    wireframe: true,
    transparent: true,
    opacity: 0.35
  });

  const nodes = [];
  const count = isMobileViewport() ? 5 : 9;
  for (let i = 0; i < count; i += 1) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(
      (i - (count - 1) / 2) * 1.9,
      Math.sin(i * 1.1) * 1.1,
      (i % 2 === 0 ? -1 : 1) * 1.2
    );
    scene.add(mesh);
    nodes.push(mesh);
  }

  setupSceneLifecycle({
    container,
    renderer,
    onResize: (w, h) => {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    onTick: (time) => {
      nodes.forEach((n, idx) => {
        n.rotation.x += 0.004;
        n.rotation.y += 0.005;
        n.position.y += Math.sin(time * 0.001 + idx) * 0.002;
      });
      renderer.render(scene, camera);
    },
    onDispose: () => {
      geo.dispose();
      mat.dispose();
    }
  });
}

initTimelineScene();
