const projects = [
  ['ZERO AI', 'Personal project', 'An intelligent desktop assistant built around natural-language interaction, voice recognition and desktop automation.', '<circle cx="60" cy="60" r="48"/><ellipse cx="60" cy="60" rx="48" ry="25" transform="rotate(45 60 60)"/><ellipse cx="60" cy="60" rx="48" ry="25" transform="rotate(-45 60 60)"/><path d="M25 60h15l8-20 12 40 12-40 8 20h15"/>'],
  ['MarketBridge AI', 'InnoHack ’26 · Team Knight Riders', 'AI-powered marketing content, promotional posters, group buying, supplier comparison and procurement management for small businesses.', '<path d="M10 85V55L40 25l20 20 20-20 30 30v30L80 55 60 75 40 55z"/>'],
  ['Food Delivery System', 'University project', 'A food delivery application project.', '<path d="M20 75a40 40 0 0 1 80 0M12 75h96l-10 10H22zM60 35V24M52 24h16M30 96h60"/>'],
  ['Shop Bill System', 'University project', 'A billing system project for shop transactions.', '<path d="M30 15h60v90l-15-8-15 8-15-8-15 8zM42 35h36M42 50h36M42 65h36M42 80h18"/>'],
  ['Mobile Accessories Store', 'University project', 'A store application project focused on mobile accessories.', '<rect x="30" y="10" width="60" height="100" rx="10"/><path d="M48 20h24M45 55h30v28H45zM53 55v-8a7 7 0 0 1 14 0v8M53 99h14"/>'],
  ['SunSync Motion', 'University project', 'A sensor-based hardware and simulation project involving motion and light sensing.', '<circle cx="60" cy="60" r="24"/><path d="M60 18v10M60 92v10M18 60h10M92 60h10M30 30l8 8M82 82l8 8M30 90l8-8M82 38l8-8M10 20v80M110 20v80"/>']
];

const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const intro = document.querySelector('#intro');
const canvas = document.querySelector('#particles');
const introContext = canvas?.getContext('2d');
let introRun = 0;

function hideIntro() {
  introRun++;
  intro?.classList.add('hidden');
}

const introFailsafe = window.setTimeout(hideIntro, 2700);
root.classList.add('js');

const cards = document.querySelector('#cards');
const detail = document.querySelector('#detail');
const detailBody = document.querySelector('#detailBody');

function openProject([name, type, description, icon]) {
  detailBody.innerHTML = `<p class="eyebrow">${type}</p><h2 id="detailTitle">${name}<span>.</span></h2><p>${description}</p>`;
  if (!detail.open) detail.showModal();
}

projects.forEach((project, index) => {
  const [name, , , icon] = project;
  const card = document.createElement('button');
  card.className = 'card reveal';
  card.type = 'button';
  card.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 90}ms`);
  card.setAttribute('aria-label', `View ${name} project details`);
  card.innerHTML = `<div class="icon"><svg viewBox="0 0 120 120" aria-hidden="true">${icon}</svg></div><strong>${name}<span aria-hidden="true">+</span></strong>`;
  card.addEventListener('click', () => openProject(project));
  cards.append(card);
});

const closeButton = document.querySelector('#close');
let modalClosing = false;

function closeProject() {
  if (!detail.open || modalClosing) return;
  if (reducedMotion.matches || typeof detail.animate !== 'function') {
    detail.close();
    return;
  }
  modalClosing = true;
  const closingAnimation = detail.animate(
    [{ opacity: 1, transform: 'translateY(0) scale(1)' }, { opacity: 0, transform: 'translateY(10px) scale(.98)' }],
    { duration: 160, easing: 'ease-in', fill: 'forwards' }
  );
  closingAnimation.finished.then(() => {
    if (detail.open) detail.close();
    closingAnimation.cancel();
    modalClosing = false;
  });
}

closeButton.addEventListener('click', closeProject);
detail.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeProject();
  }
});
detail.addEventListener('cancel', event => {
  event.preventDefault();
  closeProject();
});
detail.addEventListener('click', event => {
  if (event.target === detail) closeProject();
});
detail.addEventListener('close', () => {
  modalClosing = false;
  detail.style.removeProperty('opacity');
  detail.style.removeProperty('transform');
});

const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  let revealObserverFired = false;
  const revealFailsafe = window.setTimeout(() => {
    if (!revealObserverFired) root.classList.remove('reveal-ready');
  }, 1400);
  const revealObserver = new IntersectionObserver(entries => {
    if (!revealObserverFired) {
      revealObserverFired = true;
      window.clearTimeout(revealFailsafe);
    }
    entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
  }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
  revealElements.forEach(element => revealObserver.observe(element));
  root.classList.add('reveal-ready');
} else {
  revealElements.forEach(element => element.classList.add('is-visible'));
}

const nav = document.querySelector('#mainNav');
const menuToggle = document.querySelector('#menuToggle');

function setMenuOpen(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
  nav.inert = !open && window.innerWidth <= 750;
}

setMenuOpen(false);
menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setMenuOpen(false);
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 750) setMenuOpen(false);
}, { passive: true });

const progress = document.querySelector('#progress');
const backToTop = document.querySelector('#backToTop');
const contactLink = document.querySelector('.header-cta');
const sections = [...document.querySelectorAll('main section')];
const navLinks = [...nav.querySelectorAll('a')];
const heroArt = document.querySelector('.hero-art');
let scrollFrame = 0;

function updateScrollState() {
  scrollFrame = 0;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0})`;
  backToTop.classList.toggle('visible', window.scrollY > 420);

  let activeSection = 'home';
  const activationLine = Math.min(320, window.innerHeight * 0.55);
  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= activationLine) activeSection = section.id;
  });
  navLinks.forEach(link => {
    if (link.hash === `#${activeSection}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
    link.classList.toggle('active', link.hash === `#${activeSection}`);
  });
  contactLink.classList.toggle('active', activeSection === 'contact');
  if (activeSection === 'contact') contactLink.setAttribute('aria-current', 'location');
  else contactLink.removeAttribute('aria-current');

  if (heroArt && !reducedMotion.matches && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const offset = Math.min(34, Math.max(-34, window.scrollY * 0.045));
    heroArt.style.setProperty('--parallax', `${offset}px`);
  }
}

window.addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollState);
}, { passive: true });
updateScrollState();

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' }));

const copyButton = document.querySelector('#copy');
const copyStatus = document.querySelector('#copyStatus');
const emailAddress = 'armhaneef2005@gmail.com';

copyButton.addEventListener('click', async () => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(emailAddress);
    } else {
      const field = document.createElement('textarea');
      field.value = emailAddress;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      if (!copied) throw new Error('Clipboard copy was not available');
    }
    copyButton.textContent = 'Copied!';
    copyStatus.textContent = 'Email copied to clipboard.';
  } catch (error) {
    copyButton.textContent = 'Copy unavailable';
    copyStatus.textContent = 'Use the email link to contact me.';
    console.error('Unable to copy the contact email:', error);
  }
});

function enablePointerEffects() {
  if (reducedMotion.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty('--tilt-x', `${-y * 5}deg`);
      card.style.setProperty('--tilt-y', `${x * 5}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });

  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('pointermove', event => {
      const bounds = button.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      button.style.transform = `translate3d(${x * 0.08}px, ${y * 0.12}px, 0)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });
}

enablePointerEffects();

function renderIntro() {
  if (!intro || !canvas || !introContext || reducedMotion.matches) {
    hideIntro();
    return;
  }

  const token = ++introRun;
  intro.classList.remove('hidden');
  const lowPowerDevice = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4)
    || navigator.connection?.saveData
    || window.matchMedia('(pointer: coarse)').matches;
  if (lowPowerDevice) {
    window.setTimeout(() => {
      if (token === introRun) hideIntro();
    }, 1200);
    return;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  introContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const maskContext = mask.getContext('2d');
  if (!maskContext) {
    hideIntro();
    return;
  }
  const fontSize = Math.min(width * 0.34, height * 0.36, 290);
  maskContext.font = `900 ${fontSize}px Arial`;
  maskContext.textAlign = 'center';
  maskContext.textBaseline = 'middle';
  maskContext.fillStyle = '#fff';
  maskContext.fillText('MH', width / 2, height / 2);

  const pixels = maskContext.getImageData(0, 0, width, height).data;
  const targets = [];
  const step = Math.max(5, Math.round(width / 190));
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (pixels[(y * width + x) * 4 + 3] > 100) targets.push({ x, y });
    }
  }

  const particles = targets.map(target => ({
    x: Math.random() * width,
    y: Math.random() * height,
    target,
    radius: Math.random() * 1.5 + 0.7,
    driftX: (Math.random() - 0.5) * 100,
    driftY: (Math.random() - 0.5) * 100
  }));
  const start = performance.now();
  const duration = 2200;
  const easeOut = value => 1 - (1 - value) ** 3;

  function draw(now) {
    if (token !== introRun) return;
    const elapsed = now - start;
    const assemble = easeOut(Math.min(1, elapsed / 950));
    const disperse = easeOut(Math.min(1, Math.max(0, (elapsed - 1450) / 650)));
    introContext.clearRect(0, 0, width, height);
    introContext.globalCompositeOperation = 'lighter';

    particles.forEach(particle => {
      const assembledX = particle.x + (particle.target.x - particle.x) * assemble;
      const assembledY = particle.y + (particle.target.y - particle.y) * assemble;
      const x = assembledX + particle.driftX * disperse;
      const y = assembledY + particle.driftY * disperse;
      const alpha = Math.max(0, 0.88 * (1 - disperse));
      introContext.globalAlpha = alpha;
      introContext.fillStyle = '#ff263d';
      introContext.shadowColor = '#f31b30';
      introContext.shadowBlur = 12;
      introContext.beginPath();
      introContext.arc(x, y, particle.radius, 0, Math.PI * 2);
      introContext.fill();
    });

    if (elapsed < duration) {
      window.requestAnimationFrame(draw);
    } else {
      hideIntro();
    }
  }

  window.requestAnimationFrame(draw);
}

document.querySelector('#skip').addEventListener('click', hideIntro);
document.querySelector('#replay').addEventListener('click', renderIntro);
if (reducedMotion.matches) {
  window.clearTimeout(introFailsafe);
  hideIntro();
} else {
  renderIntro();
}
