import { getAutomationProject } from './automation-projects.js';

const project = getAutomationProject(document.body.dataset.automationProject || 'va-ai-task-assistant');
const workflowImage = document.querySelector('[data-workflow-image]');
const workflowOpen = document.querySelector('[data-workflow-open]');
const workflowMissing = document.querySelector('[data-workflow-missing]');
const workflowLink = document.querySelector('[data-workflow-link]');
const lightbox = document.querySelector('.workflow-lightbox');
const lightboxImage = document.querySelector('[data-lightbox-image]');
const telegramButton = document.querySelector('.telegram-demo');
const demoNote = document.querySelector('[data-demo-note]');
const publishedWorkflowLinks = document.querySelectorAll('[data-published-workflow]');
const whatsappLink = document.querySelector('[data-project-whatsapp]');
const projectImages = document.querySelectorAll('[data-project-image]');
const zoomableImages = document.querySelectorAll('.automation-cover-image, .project-image-slot img:not([data-workflow-image])');
const isRagProject = project?.slug === 'rag-knowledge-base-chatbot';
let lastLightboxTrigger = null;
let previousBodyOverflow = '';

const openImageLightbox = (image) => {
  if (!lightbox || !lightboxImage || !image || image.hidden || (isRagProject && image.dataset.projectImage === 'whatsapp')) return;
  lastLightboxTrigger = image;
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt || 'Full-size project image';
  const caption = lightbox.querySelector('[data-lightbox-caption]');
  if (caption) caption.textContent = image.alt || project?.title || 'Project image';
  previousBodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  lightbox.showModal();
};

if (project) {
  const cover = document.querySelector('.automation-cover-image');
  if (cover && !cover.getAttribute('src')) cover.src = project.thumbnail;

  if (workflowImage) {
    if (!workflowImage.getAttribute('src')) workflowImage.src = project.workflowImage;
    const showWorkflow = () => {
      workflowImage.alt = project.workflowImageAlt || `${project.title} complete automation workflow`;
      workflowOpen.hidden = false;
      workflowMissing.hidden = true;
      workflowLink.hidden = false;
      if (lightboxImage) lightboxImage.src = workflowImage.currentSrc || workflowImage.src;
    };
    const hideWorkflow = () => {
      workflowOpen.hidden = true;
      workflowMissing.hidden = false;
      workflowLink.hidden = true;
    };
    workflowImage.addEventListener('load', showWorkflow);
    workflowImage.addEventListener('error', hideWorkflow);
    if (workflowImage.complete) workflowImage.naturalWidth ? showWorkflow() : hideWorkflow();
  }

  if (telegramButton && project.telegramUrl) {
    telegramButton.href = project.telegramUrl;
    telegramButton.hidden = false;
    if (demoNote) demoNote.hidden = true;
  }

  if (project.workflowUrl) {
    publishedWorkflowLinks.forEach((link) => {
      link.href = project.workflowUrl;
      link.hidden = false;
    });
  }

  if (whatsappLink && project.whatsappUrl) {
    whatsappLink.href = project.whatsappUrl;
    whatsappLink.hidden = false;
  }

  projectImages.forEach((image) => {
    const imageKey = image.dataset.projectImage;
    const imageUrl = project.images?.[imageKey];
    if (!imageUrl) return;
    if (!image.getAttribute('src')) image.src = imageUrl;
    const showImage = () => {
      image.hidden = false;
      const slot = image.closest('.project-image-slot');
      slot?.classList.add('has-image');
      slot?.querySelector('.rag-image-placeholder, .rag-cover-fallback')?.setAttribute('hidden', '');
    };
    const hideImage = () => {
      image.hidden = true;
      const slot = image.closest('.project-image-slot');
      slot?.classList.remove('has-image');
      slot?.querySelector('.rag-image-placeholder, .rag-cover-fallback')?.removeAttribute('hidden');
    };
    image.addEventListener('load', showImage);
    image.addEventListener('error', hideImage);
    if (image.complete) image.naturalWidth ? showImage() : hideImage();
  });
}

if (lightbox && workflowOpen) {
  workflowOpen.addEventListener('click', () => openImageLightbox(workflowImage));
  zoomableImages.forEach((image) => {
    if (isRagProject && image.dataset.projectImage === 'whatsapp') return;
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', `Open full-size image: ${image.alt || 'project image'}`);
    image.addEventListener('click', () => openImageLightbox(image));
    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openImageLightbox(image);
      }
    });
  });
  lightbox.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    document.body.style.overflow = previousBodyOverflow;
    lastLightboxTrigger?.focus();
  });
}
