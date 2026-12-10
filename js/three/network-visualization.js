// ==========================================================================
// KETAN.DEV — Projects Page 3D Network Topology Visualization
// ==========================================================================

import {
  THREE_CDN,
  isWebGLAvailable,
  prefersReducedMotion,
  isMobileViewport,
  setupSceneLifecycle
} from './three-utils.js';

async function initNetworkTopology() {
  const container = document.getElementById('projects-3d-topology');
  if (!container) return;

  if (!isWebGLAvailable() || prefersReducedMotion()) {
    container.innerHTML =
      '<div class="arch-box" style="margin:0;">[Topology Fallback] Core Domains: Kernel/Systems <-> VPN/Networking <-> Infra Automation <-> Web & Security</div>';
    return;
  }

  let THREE;
  try {
    THREE = await import(THREE_CDN);
  } catch (_) {
    return;
  }

  const width = container.clientWidth || 800;
  const height = container.clientHeight || 260;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
  camera.position.set(0, 1.5, 11);

  const renderer = new THREE.WebGLRenderer({ antialias: !isMobileViewport(), alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  container.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  const hubGeo = new THREE.OctahedronGeometry(0.42, 0);
  const satGeo = new THREE.SphereGeometry(0.18, 12, 12);
  const hubMat = new THREE.MeshBasicMaterial({ color: 0x55e69a, wireframe: true });
  const satMat = new THREE.MeshBasicMaterial({ color: 0x69c8c1 });
  const lineMat = new THREE.LineBasicMaterial({ color: 0x55e69a, transparent: true, opacity: 0.3 });

  const hubPositions = [
    new THREE.Vector3(-4.2, 0.4, 0),
    new THREE.Vector3(-1.4, -0.5, 1.1),
    new THREE.Vector3(1.5, 0.6, -0.8),
    new THREE.Vector3(4.2, -0.2, 0.5)
  ];

  const linePts = [];
  hubPositions.forEach((pos, idx) => {
    const hub = new THREE.Mesh(hubGeo, hubMat);
    hub.position.copy(pos);
    group.add(hub);

    if (idx < hubPositions.length - 1) {
      linePts.push(pos, hubPositions[idx + 1]);
    }

    for (let k = 0; k < 3; k += 1) {
      const angle = (k / 3) * Math.PI * 2;
      const satPos = new THREE.Vector3(
        pos.x + Math.cos(angle) * 1.1,
        pos.y + Math.sin(angle) * 0.9,
        pos.z + Math.sin(angle * 2) * 0.6
      );
      const sat = new THREE.Mesh(satGeo, satMat);
      sat.position.copy(satPos);
      group.add(sat);
      linePts.push(pos, satPos);
    }
  });

  const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  group.add(lines);

  setupSceneLifecycle({
    container,
    renderer,
    onResize: (w, h) => {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    onTick: (time) => {
      group.rotation.y = Math.sin(time * 0.0004) * 0.35;
      group.position.y = Math.sin(time * 0.0008) * 0.15;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    },
    onDispose: () => {
      hubGeo.dispose();
      satGeo.dispose();
      hubMat.dispose();
      satMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
    }
  });
}

initNetworkTopology();
