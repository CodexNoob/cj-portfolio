// Initial theme is set by an inline script in each page's <head> (before first paint).

window.addEventListener('DOMContentLoaded', () => {
  const welcomeScreen = document.getElementById('welcome-screen');
  if (welcomeScreen) {
    const navigationType = performance.getEntriesByType('navigation')[0]?.type;
    const sameOriginReferrer = document.referrer
      ? new URL(document.referrer).origin === window.location.origin
      : false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (sameOriginReferrer && navigationType !== 'reload') {
      welcomeScreen.remove();
    } else if (prefersReducedMotion) {
      welcomeScreen.remove();
    } else {
      const canvas = document.getElementById('welcome-fx');
      const context = canvas instanceof HTMLCanvasElement ? canvas.getContext('2d') : null;
      const backgroundElements = Array.from(document.querySelectorAll(
        '.skip-link, .site-header, main, .site-footer'
      ));
      const previousInertState = backgroundElements.map((element) => element.inert);

      document.body.classList.add('welcome-pending');
      backgroundElements.forEach((element) => { element.inert = true; });
      document.getElementById('welcome-heading')?.focus({ preventScroll: true });

      if (canvas && context) {
        const textures = [212, 151].map((hue) => {
          const texture = document.createElement('canvas');
          texture.width = 160;
          texture.height = 160;
          const textureContext = texture.getContext('2d');
          if (!textureContext) return texture;

          for (let index = 0; index < 24; index += 1) {
            const x = 35 + Math.random() * 90;
            const y = 35 + Math.random() * 90;
            const radius = 18 + Math.random() * 38;
            const gradient = textureContext.createRadialGradient(x, y, 0, x, y, radius);
            gradient.addColorStop(0, `hsla(${hue}, 82%, 64%, 0.2)`);
            gradient.addColorStop(0.55, `hsla(${hue}, 86%, 55%, 0.09)`);
            gradient.addColorStop(1, `hsla(${hue}, 90%, 50%, 0)`);
            textureContext.fillStyle = gradient;
            textureContext.fillRect(x - radius, y - radius, radius * 2, radius * 2);
          }
          return texture;
        });

        const smoke = [];
        const start = performance.now();
        let lastFrame = start;
        let nextEmission = 0;
        let frameId = 0;
        let width = 0;
        let height = 0;

        const resize = () => {
          const pixelRatio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.15 : 1.5);
          width = window.innerWidth;
          height = window.innerHeight;
          canvas.width = Math.round(width * pixelRatio);
          canvas.height = Math.round(height * pixelRatio);
          context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        };

        const emitSmoke = (elapsed) => {
          const centerX = width * 0.5;
          const centerY = height * 0.5;
          [0, 1].forEach((side) => {
            const sourceX = side === 0 ? width * (0.78 + Math.random() * 0.3) : width * Math.random() * 0.24;
            const sourceY = side === 0 ? height * Math.random() * 0.24 : height * (0.76 + Math.random() * 0.3);
            const angle = Math.atan2(centerY - sourceY, centerX - sourceX);
            const velocity = 120 + Math.random() * 110;
            smoke.push({
              x: sourceX,
              y: sourceY,
              vx: Math.cos(angle) * velocity + (Math.random() - 0.5) * 55,
              vy: Math.sin(angle) * velocity + (Math.random() - 0.5) * 55,
              born: elapsed,
              life: 4.8 + Math.random() * 1.4,
              size: 55 + Math.random() * Math.min(width, height) * 0.13,
              seed: Math.random() * Math.PI * 2,
              direction: side === 0 ? 1 : -1,
              texture: textures[side]
            });
          });
        };

        const render = (now) => {
          if (!welcomeScreen.isConnected) {
            window.cancelAnimationFrame(frameId);
            window.removeEventListener('resize', resize);
            return;
          }

          const elapsed = (now - start) / 1000;
          const delta = Math.min((now - lastFrame) / 1000, 0.04);
          lastFrame = now;
          if (width !== window.innerWidth || height !== window.innerHeight) resize();
          context.clearRect(0, 0, width, height);

          if (elapsed < 3.45 && elapsed >= nextEmission) {
            emitSmoke(elapsed);
            nextEmission = elapsed + 0.055;
          }

          const centerX = width * 0.5;
          const centerY = height * 0.5;
          const orbiting = elapsed > 2.45;
          for (let index = smoke.length - 1; index >= 0; index -= 1) {
            const puff = smoke[index];
            const age = elapsed - puff.born;
            if (age >= puff.life) {
              smoke.splice(index, 1);
              continue;
            }

            const orbitAngle = puff.seed + elapsed * puff.direction * 1.25;
            const orbitRadius = Math.min(width, height) * (0.2 + (puff.seed % 1) * 0.15);
            const targetX = orbiting ? centerX + Math.cos(orbitAngle) * orbitRadius : centerX;
            const targetY = orbiting ? centerY + Math.sin(orbitAngle) * orbitRadius : centerY;
            puff.vx += (targetX - puff.x) * delta * (orbiting ? 1.05 : 0.55);
            puff.vy += (targetY - puff.y) * delta * (orbiting ? 1.05 : 0.55);
            puff.vx += Math.sin(elapsed * 2.2 + puff.seed) * delta * 19;
            puff.vy += Math.cos(elapsed * 1.8 + puff.seed) * delta * 19;
            puff.vx *= Math.pow(0.985, delta * 60);
            puff.vy *= Math.pow(0.985, delta * 60);
            puff.x += puff.vx * delta;
            puff.y += puff.vy * delta;

            const fadeIn = Math.min(age / 0.45, 1);
            const fadeOut = Math.min((puff.life - age) / 1.1, 1);
            const opacity = Math.max(0, Math.min(fadeIn, fadeOut)) * 0.7;
            const expansion = 0.58 + Math.min(age / 2.5, 1) * 0.72;
            context.globalAlpha = opacity;
            context.globalCompositeOperation = 'screen';
            context.drawImage(
              puff.texture,
              puff.x - puff.size * expansion / 2,
              puff.y - puff.size * expansion / 2,
              puff.size * expansion,
              puff.size * expansion
            );
          }

          const burstAge = elapsed - 5.85;
          if (burstAge >= 0 && burstAge < 0.22) {
            context.globalAlpha = 1;
            context.globalCompositeOperation = 'screen';
            const flash = 1 - burstAge / 0.22;
            const coreRadius = Math.min(width, height) * (0.035 + Math.min(burstAge / 0.14, 1) * 0.1);
            const flashGradient = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, coreRadius);
            flashGradient.addColorStop(0, `rgba(255,255,255,${flash * 0.84})`);
            flashGradient.addColorStop(0.24, `rgba(196,232,255,${flash * 0.58})`);
            flashGradient.addColorStop(0.68, `rgba(87,165,255,${flash * 0.2})`);
            flashGradient.addColorStop(1, 'rgba(40,120,255,0)');
            context.fillStyle = flashGradient;
            context.fillRect(0, 0, width, height);
          }

          context.globalAlpha = 1;
          context.globalCompositeOperation = 'source-over';
          frameId = window.requestAnimationFrame(render);
        };

        resize();
        window.addEventListener('resize', resize, { passive: true });
        frameId = window.requestAnimationFrame(render);
      }

      window.setTimeout(() => {
        welcomeScreen.classList.add('is-leaving');
      }, 7150);

      window.setTimeout(() => {
        welcomeScreen.remove();
        document.body.classList.remove('welcome-pending');
        document.body.classList.add('welcome-revealing');
        backgroundElements.forEach((element, index) => {
          element.inert = previousInertState[index];
        });
      }, 8050);

      window.setTimeout(() => {
        document.body.classList.remove('welcome-revealing');
      }, 9750);
    }
  }

  const scrollProgress = document.querySelector('.scroll-progress span');
  if (scrollProgress) {
    const updateScrollProgress = () => {
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollProgress.style.transform = `scaleX(${Math.min(window.scrollY / scrollable, 1)})`;
    };
    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
  }

  const cinematicCanvases = Array.from(document.querySelectorAll('.cinematic-canvas'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (cinematicCanvases.length && !prefersReducedMotion) {
    const startCinematic = () => {
      import('./cinematic-scenes.js')
        .then(({ initCinematicStage }) => {
          document.body.classList.add('cinematic-ready');
          window.cinematicSceneCleanup = initCinematicStage(cinematicCanvases);
        })
        .catch(() => {
          document.body.classList.remove('cinematic-ready');
          cinematicCanvases.forEach((canvas) => canvas.remove());
        });
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(startCinematic, { timeout: 1800 });
    else window.setTimeout(startCinematic, 250);
  }

  // Year
  const yearEl = document.getElementById('year');
  if (yearEl) { yearEl.textContent = new Date().getFullYear(); }

  // Image lightbox for project-page previews and interface galleries
  (function initLightbox() {
    const previews = Array.from(document.querySelectorAll(
      'main .project-gallery .project-preview, main .grid-2 > .project-card > .project-preview'
    ));
    if (!previews.length) return;

    const items = previews.map((preview) => {
      const img = preview.querySelector('img');
      const card = preview.closest('.project-card');
      const heading = card ? card.querySelector('h3') : null;
      return { preview, src: img ? img.currentSrc || img.src : '', alt: img ? img.alt : '', caption: heading ? heading.textContent.trim() : '' };
    }).filter((item) => item.src);

    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.innerHTML = `
      <div class="lightbox-dialog" role="dialog" aria-modal="true" aria-label="Image preview">
        <button type="button" class="lightbox-btn lightbox-close" aria-label="Close image preview">&times;</button>
        <button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous image">&#8249;</button>
        <figure class="lightbox-figure">
          <img class="lightbox-img" src="" alt="">
          <figcaption class="lightbox-caption"></figcaption>
        </figure>
        <button type="button" class="lightbox-btn lightbox-next" aria-label="Next image">&#8250;</button>
      </div>`;
    document.body.appendChild(lightbox);

    const imgEl = lightbox.querySelector('.lightbox-img');
    const captionEl = lightbox.querySelector('.lightbox-caption');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');
    let current = 0;
    let lastFocused = null;

    const show = (index) => {
      current = (index + items.length) % items.length;
      const item = items[current];
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      captionEl.textContent = item.caption;
      const single = items.length < 2;
      prevBtn.hidden = single;
      nextBtn.hidden = single;
    };

    const open = (index) => {
      lastFocused = document.activeElement;
      show(index);
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      closeBtn.focus();
    };

    const close = () => {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    };

    items.forEach((item, index) => {
      item.preview.classList.add('zoomable');
      item.preview.setAttribute('role', 'button');
      item.preview.setAttribute('tabindex', '0');
      item.preview.setAttribute('aria-label', `View larger image: ${item.caption || item.alt}`);
      item.preview.addEventListener('click', () => open(index));
      item.preview.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(index); }
      });
    });

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', () => show(current - 1));
    nextBtn.addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' && items.length > 1) show(current - 1);
      else if (e.key === 'ArrowRight' && items.length > 1) show(current + 1);
    });
  })();

  // Mobile nav
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navClose = document.querySelector('.nav-close');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.classList.toggle('open', open);
    });
    navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.classList.remove('open');
    }));
    if (navClose) {
      navClose.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.classList.remove('open');
      });
    }
  }

  // Keep the primary navigation in sync with the section in view.
  const sectionLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  const sectionTargets = sectionLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sectionTargets.length) {
    const activeSections = new Set();
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) activeSections.add(entry.target.id);
        else activeSections.delete(entry.target.id);
      });
      const currentId = [...activeSections].at(-1);
      sectionLinks.forEach((link) => {
        if (link.hash === `#${currentId}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-25% 0px -60% 0px' });
    sectionTargets.forEach((section) => sectionObserver.observe(section));
  }

  const scrollToSection = (id, behavior = 'smooth') => {
    const el = document.querySelector(id);
    if (!el) return false;

    // Land the section just below the sticky header (sections have their own top padding)
    const header = document.querySelector('.site-header');
    const headerH = header ? header.offsetHeight : 0;
    const targetTop = id === '#home'
      ? 0
      : el.getBoundingClientRect().top + window.pageYOffset - headerH + 24;
    window.scrollTo({ top: targetTop, behavior });
    return true;
  };

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      if (scrollToSection(id)) {
        e.preventDefault();
        history.pushState(null, '', id);
      }
    });
  });

  if (window.location.hash) {
    setTimeout(() => {
      scrollToSection(window.location.hash, 'auto');
    }, 0);
  }

  window.addEventListener('hashchange', () => {
    if (window.location.hash) {
      scrollToSection(window.location.hash, 'auto');
    }
  });

  // Theme toggle with localStorage
  const themeBtn = document.querySelector('.theme-toggle');

  // Function to set theme
  const setTheme = (theme, persist = true) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeBtn) {
      const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeBtn.innerHTML = theme === 'dark'
        ? '<i class="fas fa-sun" aria-hidden="true"></i>'
        : '<i class="fas fa-moon" aria-hidden="true"></i>';
      themeBtn.setAttribute('aria-label', nextLabel);
      themeBtn.setAttribute('title', nextLabel);
    }
    if (persist) {
      try { localStorage.setItem('theme', theme); } catch (e) { /* storage blocked */ }
    }
  };

  // The inline <head> script already applied the saved/system theme before first paint;
  // just sync the toggle button to it without overwriting the saved preference.
  const initialTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  setTheme(initialTheme, false);

  // Toggle theme on button click
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      setTheme(next);
    });
  }

  // Scroll reveal
  const revealItems = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else {
          entry.target.classList.remove('visible');
        }
      });
    });

    revealItems.forEach((el) => {
      el.classList.add('reveal-pending');
      observer.observe(el);
    });
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }

  // Typing effect
  const typingEl = document.querySelector('.typing');
  const phrases = [
    'AI-Assisted Full-Stack Web Developer',
    'AI Automation & Workflow Developer',
    'Next.js | React | TypeScript | Tailwind CSS',
    'n8n | Google Gemini | Supabase | PostgreSQL',
    'Telegram | WhatsApp | API Integrations',
    'Engineering judgment, personally validated'
  ];
  let i = 0, j = 0, deleting = false;
  const speed = { type: 40, erase: 20, delay: 1200 };
  function tick() {
    if (!typingEl) return;
    const current = phrases[i];
    if (!deleting) {
      typingEl.textContent = current.slice(0, j++);
      if (j > current.length) {
        deleting = true;
        setTimeout(tick, speed.delay);
        return;
      }
    } else {
      typingEl.textContent = current.slice(0, j--);
      if (j < 0) {
        deleting = false; i = (i + 1) % phrases.length; j = 0;
      }
    }
    setTimeout(tick, deleting ? speed.erase : speed.type);
  }
  if (typingEl) { tick(); }

  // Subtle 3D hero tilt
  const heroStage = document.querySelector('[data-tilt-card]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroStage && !reduceMotion) {
    const resetTilt = () => {
      heroStage.style.setProperty('--tilt-x', '0deg');
      heroStage.style.setProperty('--tilt-y', '0deg');
      heroStage.style.setProperty('--pointer-x', '50%');
      heroStage.style.setProperty('--pointer-y', '50%');
    };

    heroStage.addEventListener('pointermove', (event) => {
      const rect = heroStage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      heroStage.style.setProperty('--tilt-x', `${(0.5 - y) * 10}deg`);
      heroStage.style.setProperty('--tilt-y', `${(x - 0.5) * 12}deg`);
      heroStage.style.setProperty('--pointer-x', `${x * 100}%`);
      heroStage.style.setProperty('--pointer-y', `${y * 100}%`);
    });

    heroStage.addEventListener('pointerleave', resetTilt);
    heroStage.addEventListener('blur', resetTilt, true);
  }

  // Animated Three.js hero depth layer
  const heroCanvas = null; // The looping Three.js hero animation is intentionally disabled.
  const heroSection = document.querySelector('.hero.section');
  if (heroCanvas && heroSection) {
    import('three').then((THREE) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    const renderer = new THREE.WebGLRenderer({
      canvas: heroCanvas,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));

    const group = new THREE.Group();
    scene.add(group);

    // Dark theme: everything white. Light theme: teal / blue / amber.
    const PALETTES = {
      dark: { node: '#f5f5f5', accent: '#ffffff', line: '#f5f5f5', ring: '#f5f5f5' },
      light: { node: '#0f766e', accent: '#f59e0b', line: '#2563eb', ring: '#2563eb' }
    };
    const readPalette = () => {
      const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const p = PALETTES[theme];
      return {
        node: new THREE.Color(p.node),
        accent: new THREE.Color(p.accent),
        line: new THREE.Color(p.line),
        ring: new THREE.Color(p.ring)
      };
    };
    const initial = readPalette();

    const nodeMaterial = new THREE.MeshBasicMaterial({
      color: initial.node,
      transparent: true,
      opacity: 0.6
    });
    const accentMaterial = new THREE.MeshBasicMaterial({
      color: initial.accent,
      transparent: true,
      opacity: 0.85
    });
    const lineMaterial = new THREE.LineBasicMaterial({
      color: initial.line,
      transparent: true,
      opacity: 0.25
    });

    const geometry = new THREE.IcosahedronGeometry(0.08, 1);
    const nodes = [];
    const positions = [
      [-3.6, 1.5, -0.2], [-2.4, 0.7, 0.8], [-1.1, 1.8, -0.7], [0.2, 0.9, 0.4],
      [1.3, 1.7, -0.5], [2.7, 0.8, 0.6], [3.7, 1.4, -0.2], [-3.1, -0.8, 0.5],
      [-1.7, -1.6, -0.3], [-0.2, -0.8, 0.9], [1.5, -1.5, -0.4], [3.0, -0.7, 0.6]
    ];

    positions.forEach((position, index) => {
      const material = index % 5 === 0 ? accentMaterial : nodeMaterial;
      const node = new THREE.Mesh(geometry, material);
      node.position.set(position[0], position[1], position[2]);
      node.userData.base = node.position.clone();
      node.userData.phase = index * 0.45;
      group.add(node);
      nodes.push(node);
    });

    for (let index = 0; index < nodes.length - 1; index += 1) {
      const lineGeometry = new THREE.BufferGeometry().setFromPoints([
        nodes[index].position,
        nodes[index + 1].position
      ]);
      const line = new THREE.Line(lineGeometry, lineMaterial);
      group.add(line);
    }

    const ringMaterial = new THREE.MeshBasicMaterial({ color: initial.ring, transparent: true, opacity: 0.16 });
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.012, 12, 96),
      ringMaterial
    );
    ring.rotation.set(Math.PI / 2.7, 0.2, -0.2);
    group.add(ring);

    // Re-tint when the light/dark theme changes
    const applyInk = () => {
      const p = readPalette();
      nodeMaterial.color.copy(p.node);
      accentMaterial.color.copy(p.accent);
      lineMaterial.color.copy(p.line);
      ringMaterial.color.copy(p.ring);
      if (reduceMotion) renderer.render(scene, camera);
    };
    new MutationObserver(applyInk).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    const resizeScene = () => {
      const rect = heroSection.getBoundingClientRect();
      const width = Math.max(rect.width, 1);
      const height = Math.max(rect.height, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    let frameId = 0;
    const renderScene = (time = 0) => {
      const seconds = time * 0.001;
      nodes.forEach((node) => {
        node.position.y = node.userData.base.y + Math.sin(seconds + node.userData.phase) * 0.12;
        node.rotation.x = seconds * 0.7;
        node.rotation.y = seconds * 0.55;
      });
      group.rotation.y = Math.sin(seconds * 0.28) * 0.12;
      group.rotation.x = Math.cos(seconds * 0.24) * 0.06;
      ring.rotation.z = seconds * 0.18;
      renderer.render(scene, camera);
      if (!reduceMotion) {
        frameId = requestAnimationFrame(renderScene);
      }
    };

    resizeScene();
    renderScene();
    window.addEventListener('resize', resizeScene);
    window.addEventListener('beforeunload', () => {
      cancelAnimationFrame(frameId);
      geometry.dispose();
      nodeMaterial.dispose();
      accentMaterial.dispose();
      lineMaterial.dispose();
      ringMaterial.dispose();
      renderer.dispose();
    });
    }).catch((error) => {
      console.warn('Hero 3D scene could not be loaded.', error);
    });
  }

  // Scroll-triggered animations using Intersection Observer
  const initScrollAnimations = () => {
    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    // Track if we've already handled the initial load
    let initialLoadHandled = false;

    // Function to run the animation
    const runAnimation = () => {
      const aboutCopy = aboutSection.querySelector('.about-copy');
      const slideIns = aboutSection.querySelectorAll('.slide-in');

      // Reset all animations first
      slideIns.forEach(el => {
        el.style.transition = 'none';
        el.classList.remove('visible');
        void el.offsetHeight; // Force reflow
        el.style.transition = 'opacity 0.5s ease-out, transform 0.8s ease-out';
      });

      if (aboutCopy) {
        aboutCopy.style.transition = 'none';
        aboutCopy.classList.remove('visible');
        void aboutCopy.offsetHeight; // Force reflow
        aboutCopy.style.transition = 'opacity 0.5s ease-out, transform 0.8s ease-out';
        aboutCopy.classList.add('visible');
      }

      // Add visible class to each slide-in element with delay
      slideIns.forEach((el, index) => {
        setTimeout(() => {
          el.classList.add('visible');
        }, index * 200);
      });
    };

    // Function to handle the intersection
    const handleIntersection = (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Only run if this is not the initial load or if we haven't handled initial load yet
          if (!initialLoadHandled) {
            initialLoadHandled = true;
            runAnimation();
          }
        } else if (entry.boundingClientRect.top > 0) {
          // Only reset when scrolling up past the section
          initialLoadHandled = false;
        }
      });
    };

    // Create observer with the handler
    const observer = new IntersectionObserver(handleIntersection, {
      threshold: 0.2, // Trigger when 20% of the element is visible
      rootMargin: '0px 0px -100px 0px' // Slight offset for better timing
    });

    // Start observing the about section
    observer.observe(aboutSection);

    // Check if we should run the animation immediately on page load
    const checkInitialView = () => {
      const rect = aboutSection.getBoundingClientRect();
      const isInView = (
        rect.top <= (window.innerHeight * 0.8) &&
        rect.bottom >= (window.innerHeight * 0.2)
      );

      if (isInView) {
        initialLoadHandled = true;
        runAnimation();
      }
    };
    // Run initial check after a short delay to allow for page load
    setTimeout(checkInitialView, 100);
  };

  // Initialize animations when the page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initializeApp();
    });
  } else {
    initializeApp();
  }

  function initializeApp() {
    // Initialize EmailJS only when its CDN script is available and configured.
    const hasEmailJsConfig = (
      "YOUR_PUBLIC_KEY" !== "YOUR_PUBLIC_KEY" &&
      "YOUR_SERVICE_ID" !== "YOUR_SERVICE_ID" &&
      "YOUR_TEMPLATE_ID" !== "YOUR_TEMPLATE_ID"
    );
    if (window.emailjs && hasEmailJsConfig) {
      window.emailjs.init("YOUR_PUBLIC_KEY");
    }

    // Initialize animations and contact form
    initScrollAnimations();
    if (hasEmailJsConfig) {
      initContactForm();
    }
  }

  // Contact Form Handling
  function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    // Create and append status message element
    const statusMessage = document.createElement('div');
    statusMessage.className = 'form-status';
    contactForm.appendChild(statusMessage);

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Get form data
      const formData = new FormData(contactForm);
      const data = {
        from_name: formData.get('name'),
        from_email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message')
      };

      // Simple validation
      if (!data.from_name || !data.from_email || !data.subject || !data.message) {
        showStatus('Please fill in all required fields', 'error');
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.from_email)) {
        showStatus('Please enter a valid email address', 'error');
        return;
      }

      // Disable submit button and show loading state
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending...</span>';

      try {
        // Send email using EmailJS
        await window.emailjs.send(
          'YOUR_SERVICE_ID', // Replace with your EmailJS service ID
          'YOUR_TEMPLATE_ID', // Replace with your EmailJS template ID
          data
        );

        // Show success message
        showStatus('Message sent successfully! I\'ll get back to you soon.', 'success');

        // Reset form
        contactForm.reset();
      } catch (error) {
        console.error('Error sending email:', error);
        showStatus('There was an error sending your message. Please try again later.', 'error');
      } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });

    function showStatus(message, type) {
      const statusEl = contactForm.querySelector('.form-status');
      if (!statusEl) return;

      // Clear previous classes and set new ones
      statusEl.className = 'form-status';
      statusEl.classList.add(type);
      statusEl.textContent = message;

      // Auto-hide after 5 seconds
      clearTimeout(statusEl.timeout);
      statusEl.timeout = setTimeout(() => {
        statusEl.className = 'form-status';
        statusEl.textContent = '';
      }, 5000);
    }
  }

  // Flip-card click/tap + keyboard support
  document.querySelectorAll('.flip-card').forEach(card => {
    const toggle = () => {
      const isFlipped = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(isFlipped));
    };
    card.addEventListener('click', (e) => {
      // Avoid double triggering from inner elements
      if (!(e.target instanceof HTMLAnchorElement)) toggle();
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
});
