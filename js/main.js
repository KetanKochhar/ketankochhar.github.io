// ==========================================================================
// KETAN.DEV — Main Application Entrypoint
// ==========================================================================

import { initTheme } from './theme.js';
import { initNavigation } from './navigation.js';
import { initAnimations, initBootSequence, initTypingPrompt } from './animations.js';
import { initTerminalInstance, initGlobalTerminalDrawer } from './terminal.js';
import { initHomeFeaturedProjects, initProjectsDirectory } from './projects.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initAnimations();
  initTypingPrompt();
  initGlobalTerminalDrawer();

  // Boot sequence on homepage (or if ?boot=1)
  const urlParams = new URLSearchParams(window.location.search);
  initBootSequence(urlParams.get('boot') === '1');

  // Inline terminal instances
  document.querySelectorAll('[data-terminal-instance]').forEach((el) => {
    if (!el.closest('#global-terminal-modal')) {
      initTerminalInstance(el);
    }
  });

  // Page-specific initializers
  initHomeFeaturedProjects();
  initProjectsDirectory();
});
