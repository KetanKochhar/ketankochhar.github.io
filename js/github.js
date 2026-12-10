// ==========================================================================
// KETAN.DEV — Public GitHub REST API Client with Local Fallback & Caching
// ==========================================================================

import { getBasePath } from './navigation.js';

const GITHUB_USER = 'ketankochhar';
const CACHE_KEY = 'ketan_github_repos_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function loadPortfolioData() {
  const base = getBasePath();
  const res = await fetch(`${base}data/projects.json`);
  if (!res.ok) {
    throw new Error(`Failed to load projects.json (${res.status})`);
  }
  return res.json();
}

export async function fetchGitHubRepos() {
  // Check localStorage cache first
  try {
    const cachedRaw = localStorage.getItem(CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (Date.now() - cached.timestamp < CACHE_TTL_MS && Array.isArray(cached.repos)) {
        return { repos: cached.repos, source: 'cache' };
      }
    }
  } catch (_) {
    // Ignore storage errors
  }

  // Fetch from public GitHub REST API
  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );

    if (!response.ok) {
      throw new Error(`GitHub API HTTP ${response.status}`);
    }

    const repos = await response.json();
    if (!Array.isArray(repos)) {
      throw new Error('Unexpected GitHub API payload');
    }

    // Filter out forks or empty profile repos if desired, keep public repos
    const cleaned = repos
      .filter((r) => !r.private)
      .map((r) => ({
        name: r.name,
        description: r.description || 'Public repository on GitHub.',
        language: r.language || 'Code',
        stargazers_count: r.stargazers_count || 0,
        forks_count: r.forks_count || 0,
        topics: Array.isArray(r.topics) ? r.topics : [],
        updated_at: r.updated_at,
        html_url: r.html_url
      }));

    try {
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), repos: cleaned })
      );
    } catch (_) {
      // Ignore quota errors
    }

    return { repos: cleaned, source: 'live' };
  } catch (err) {
    // Fallback to local projects.json
    try {
      const fallbackData = await loadPortfolioData();
      return {
        repos: fallbackData.fallback_github_repos || [],
        source: 'fallback',
        error: err.message
      };
    } catch (_) {
      return { repos: [], source: 'error', error: err.message };
    }
  }
}

export function formatRepoDate(isoString) {
  if (!isoString) return 'Recent';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
