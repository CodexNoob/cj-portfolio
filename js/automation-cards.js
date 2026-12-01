import { automationProjects } from './automation-projects.js';
import virtualAssistantCover from '../assets/images/VA AI Task Assistant project cover.webp';
import ragKnowledgeCover from '../assets/images/Web Chat.webp';

const thumbnailAssets = new Map([
  ['/assets/images/VA%20AI%20Task%20Assistant%20project%20cover.webp', virtualAssistantCover],
  ['/assets/images/Web%20Chat.webp', ragKnowledgeCover]
]);
const getAsset = (assetPath) => thumbnailAssets.get(assetPath) || assetPath;

const container = document.querySelector('[data-automation-project-cards]');
if (container) {
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  container.innerHTML = automationProjects.map((project) => {
    const href = `projects/${encodeURIComponent(project.slug)}.html`;
    const tags = (project.cardTags || []).map((tag) => `<span>${escapeHtml(tag)}</span>`).join('');
    return `<article class="card project-card automation-project-card">
      <a class="automation-cover" href="${href}" aria-label="View ${escapeHtml(project.title)} case study">
        <img src="${escapeHtml(getAsset(project.thumbnail))}" alt="${escapeHtml(project.thumbnailAlt || `${project.title} cover`)}" loading="lazy" decoding="async">
      </a>
      <div class="automation-card-copy">
        <p class="eyebrow">${escapeHtml(project.category)}</p>
        <h3>${escapeHtml(project.title)}</h3>
        <p class="automation-card-subtitle">${escapeHtml(project.subtitle)}</p>
        <p>${escapeHtml(project.cardDescription || project.shortDescription)}</p>
        <div class="tags">${tags}</div>
        <a class="btn small btn-accent" href="${href}">View Details <span aria-hidden="true">&rarr;</span></a>
      </div>
    </article>`;
  }).join('');
}
