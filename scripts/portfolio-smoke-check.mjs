import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { resolve } from 'node:path';
import { automationProjects } from '../js/automation-projects.js';

const root = resolve('.');
const read = (path) => readFile(resolve(root, path), 'utf8');
const exists = async (path) => access(resolve(root, path), constants.F_OK).then(() => true, () => false);

assert.equal(new Set(automationProjects.map((project) => project.slug)).size, automationProjects.length, 'Automation project slugs must be unique');

for (const project of automationProjects) {
  assert.ok(await exists(`projects/${project.slug}.html`), `Missing case-study page for ${project.slug}`);
  assert.ok(await exists(decodeURIComponent(project.thumbnail.replace(/^\//, ''))), `Missing thumbnail for ${project.slug}`);
  if (project.workflowImage?.startsWith('/assets/images/')) {
    assert.ok(await exists(decodeURIComponent(project.workflowImage.replace(/^\//, ''))), `Missing workflow image for ${project.slug}`);
  }
  for (const [key, asset] of Object.entries(project.images || {})) {
    assert.ok(await exists(decodeURIComponent(asset.replace(/^\//, ''))), `Missing ${key} image for ${project.slug}`);
  }
  const page = await read(`projects/${project.slug}.html`);
  assert.ok(page.includes(`data-automation-project="${project.slug}"`), `Page does not select project data: ${project.slug}`);
  assert.ok(page.includes('rel="canonical"'), `Missing canonical URL for ${project.slug}`);
  assert.ok(page.includes('property="og:image"'), `Missing social preview image for ${project.slug}`);
  const jsonLd = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(jsonLd, `Missing structured project data for ${project.slug}`);
  assert.doesNotThrow(() => JSON.parse(jsonLd[1]), `Invalid structured project data for ${project.slug}`);
}

const homepage = await read('index.html');
assert.ok(homepage.includes('id="welcome-screen"'), 'Homepage welcome splash is missing');
assert.ok(homepage.includes('data-automation-project-cards'), 'Homepage automation card container is missing');
assert.ok(homepage.includes('js/automation-cards.js'), 'Shared automation card renderer is not loaded');
const mainScript = await read('js/main.js');
assert.ok(mainScript.includes("getElementById('welcome-screen')"), 'Homepage welcome splash is not initialized');
const stylesheet = await read('css/style.css');
assert.ok(stylesheet.includes('.welcome-screen {'), 'Homepage welcome splash styles are missing');

const renderer = await read('js/automation-cards.js');
assert.ok(renderer.includes('automationProjects.map'), 'Automation cards are not rendered from centralized project data');
assert.ok(!homepage.includes('VA AI Task Assistant project cover.png'), 'Automation card content must not be duplicated in homepage markup');

const rag = await read('projects/rag-knowledge-base-chatbot.html');
assert.ok(rag.includes('WhatsApp channel integration'), 'WhatsApp evidence must be labeled accurately');
assert.ok(!/data-project-image="whatsapp"/.test(rag), 'Web Chat screenshot must not be presented as a WhatsApp image');
assert.ok(rag.includes('data-project-whatsapp'), 'WhatsApp CTA must be configurable');
const projectData = await read('js/automation-projects.js');
assert.ok(projectData.includes('https://web.whatsapp.com/send?phone=15552105750'), 'WhatsApp CTA must use the configured direct-chat URL');

assert.ok(await exists('public/og-virtual-ai-task-assistant.webp'), 'Missing Virtual AI Task Assistant social image');
assert.ok(await exists('public/og-rag-knowledge-base.webp'), 'Missing RAG Knowledge Base social image');

const va = await read('projects/va-ai-task-assistant.html');
assert.ok(va.includes('data-automation-project="va-ai-task-assistant"'), 'Virtual AI Task Assistant page must use shared project data');

console.log(`Portfolio smoke check passed for ${automationProjects.length} automation projects.`);
