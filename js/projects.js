// ==========================================================================
// KETAN.DEV — Projects Renderer & GitHub Directory
// ==========================================================================

import { loadPortfolioData, fetchGitHubRepos, formatRepoDate, escapeHtml } from './github.js';
import { getBasePath } from './navigation.js';

function renderProjectCard(proj, base) {
  const stackTags = (proj.stack || [])
    .slice(0, 4)
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join('');

  return `
    <article class="card reveal is-visible" data-category="${escapeHtml(proj.category)}">
      <div class="card-meta">
        <span class="tag tag-green">${escapeHtml(proj.status)}</span>
        <span>${escapeHtml(proj.language)}</span>
      </div>
      <h3>${escapeHtml(proj.title)}</h3>
      <p class="mt-1">${escapeHtml(proj.short_description)}</p>
      <div class="tag-list">${stackTags}</div>
      <div class="flex-between mt-3">
        <a href="${base}${escapeHtml(proj.detail_url)}" class="btn btn-secondary btn-sm">Case Study →</a>
        <a href="${escapeHtml(proj.repo_url)}" target="_blank" rel="noopener" class="mono" style="font-size:0.78rem;">GitHub ↗</a>
      </div>
    </article>
  `;
}

export async function initHomeFeaturedProjects() {
  const container = document.getElementById('featured-projects-grid');
  if (!container) return;

  try {
    const data = await loadPortfolioData();
    const featured = (data.featured_projects || []).filter((p) => p.featured).slice(0, 4);
    const base = getBasePath();
    container.innerHTML = featured.map((p) => renderProjectCard(p, base)).join('');
  } catch (err) {
    container.innerHTML = `<p class="mono">Unable to load featured projects (${escapeHtml(err.message)}).</p>`;
  }
}

export async function initProjectsDirectory() {
  const curatedGrid = document.getElementById('curated-projects-grid');
  const githubGrid = document.getElementById('github-repos-grid');
  const githubStatus = document.getElementById('github-api-status');
  const filterBtns = document.querySelectorAll('[data-project-filter]');

  if (!curatedGrid) return;

  const base = getBasePath();
  let allCurated = [];

  try {
    const data = await loadPortfolioData();
    allCurated = data.featured_projects || [];
    curatedGrid.innerHTML = allCurated.map((p) => renderProjectCard(p, base)).join('');
  } catch (err) {
    curatedGrid.innerHTML = `<p class="mono">Error loading projects catalog.</p>`;
  }

  // Category filtering
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-project-filter');
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filtered =
        filter === 'all'
          ? allCurated
          : allCurated.filter((p) => p.category === filter);

      curatedGrid.innerHTML = filtered.map((p) => renderProjectCard(p, base)).join('');
    });
  });

  // Live GitHub REST API Fetch
  if (githubGrid) {
    if (githubStatus) {
      githubStatus.textContent = 'Fetching live repositories from api.github.com/users/ketankochhar...';
    }
    const { repos, source } = await fetchGitHubRepos();

    if (githubStatus) {
      if (source === 'live') {
        githubStatus.textContent = `● Live GitHub API connected (${repos.length} public repositories)`;
      } else if (source === 'cache') {
        githubStatus.textContent = `● Cached GitHub API data (${repos.length} public repositories)`;
      } else {
        githubStatus.textContent = `● Offline fallback active (${repos.length} repositories from local catalog)`;
      }
    }

    githubGrid.innerHTML = repos
      .map(
        (repo) => `
      <article class="card">
        <div class="card-meta">
          <span class="tag tag-green">${escapeHtml(repo.language || 'Code')}</span>
          <span>★ ${repo.stargazers_count} · ⑂ ${repo.forks_count}</span>
        </div>
        <h3>${escapeHtml(repo.name)}</h3>
        <p class="mt-1">${escapeHtml(repo.description)}</p>
        <div class="tag-list">
          ${(repo.topics || []).slice(0, 3).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
        </div>
        <div class="flex-between mt-3">
          <span class="mono" style="font-size:0.74rem; color:var(--text-muted);">Updated ${formatRepoDate(repo.updated_at)}</span>
          <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Source ↗</a>
        </div>
      </article>
    `
      )
      .join('');
  }
}
