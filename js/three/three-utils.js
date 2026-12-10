// ==========================================================================
// KETAN.DEV — Shared Three.js Utilities & Performance Lifecycle
// ==========================================================================

export const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (_) {
    return false;
  }
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isMobileViewport() {
  return window.innerWidth < 768;
}

export function setupSceneLifecycle({ container, renderer, onResize, onTick, onDispose }) {
  let isVisibleInViewport = true;
  let isTabVisible = !document.hidden;
  let rafId = null;

  const resizeObserver = new ResizeObserver(() => {
    if (!container) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width > 0 && height > 0) {
      renderer.setSize(width, height, false);
      if (onResize) onResize(width, height);
    }
  });
  resizeObserver.observe(container);

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisibleInViewport = entry.isIntersecting;
      });
    },
    { threshold: 0.05 }
  );
  intersectionObserver.observe(container);

  const handleVisibility = () => {
    isTabVisible = !document.hidden;
  };
  document.addEventListener('visibilitychange', handleVisibility);

  const animate = (time) => {
    rafId = requestAnimationFrame(animate);
    if (!isVisibleInViewport || !isTabVisible) return;
    if (onTick) onTick(time);
  };
  rafId = requestAnimationFrame(animate);

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', handleVisibility);
    if (onDispose) onDispose();
    renderer.dispose();
  };

  window.addEventListener('pagehide', cleanup, { once: true });
  return cleanup;
}
