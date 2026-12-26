import { ESTATE_CHAPTERS } from '../data/estateChapters.js';

/**
 * Manages the Chamber & Video Explorer overlay using the estate's existing images and videos,
 * paired with GLSL liquid transitions and subtle 2.5D parallax.
 */
export function createMediaExplorer({ liquidTransition, onSelect3DView }) {
  const overlay = document.getElementById('chamber-explorer');
  const stageFrame = document.getElementById('chamber-stage');
  const imageEl = document.getElementById('chamber-image');
  const videoEl = document.getElementById('chamber-video');
  const indexEl = document.getElementById('chamber-index');
  const titleEl = document.getElementById('chamber-title');
  const subtitleEl = document.getElementById('chamber-subtitle');
  const descriptionEl = document.getElementById('chamber-description');
  const modeToggleBtn = document.getElementById('chamber-media-toggle');
  const fly3DBtn = document.getElementById('chamber-fly-3d');
  const closeBtn = document.getElementById('chamber-close');
  const listEl = document.getElementById('chamber-list');

  if (!overlay || !listEl) {
    return { openChapter: () => {}, close: () => {} };
  }

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  let activeIndex = 0;
  let showingVideo = false;
  let isOpen = false;

  function renderChapterList() {
    listEl.innerHTML = '';
    ESTATE_CHAPTERS.forEach((chapter, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chamber-nav-item${idx === activeIndex ? ' is-active' : ''}`;
      btn.innerHTML = `
        <span class="chamber-nav-index">${chapter.index}</span>
        <span class="chamber-nav-title">${chapter.title}</span>
      `;
      btn.addEventListener('click', () => switchChapter(idx));
      listEl.appendChild(btn);
    });
  }

  function applyChapterContent(chapter) {
    indexEl.textContent = `${chapter.index} / ESTATE CHAMBER`;
    titleEl.textContent = chapter.title;
    subtitleEl.textContent = chapter.subtitle;
    descriptionEl.textContent = chapter.description;

    imageEl.src = chapter.image;
    imageEl.alt = `${chapter.title} - ${chapter.subtitle}`;

    const hasVideo = Boolean(chapter.video);
    modeToggleBtn.hidden = !hasVideo;

    if (hasVideo && showingVideo) {
      videoEl.src = chapter.video;
      videoEl.hidden = false;
      imageEl.hidden = true;
      videoEl.play().catch(() => {
        showingVideo = false;
        videoEl.hidden = true;
        imageEl.hidden = false;
      });
      modeToggleBtn.textContent = 'Still Frame';
    } else {
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.hidden = true;
      imageEl.hidden = false;
      modeToggleBtn.textContent = 'Play Motion';
    }

    const navButtons = listEl.querySelectorAll('.chamber-nav-item');
    navButtons.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === activeIndex);
    });
  }

  async function switchChapter(index, preferVideo = false) {
    activeIndex = (index + ESTATE_CHAPTERS.length) % ESTATE_CHAPTERS.length;
    const chapter = ESTATE_CHAPTERS[activeIndex];
    showingVideo = Boolean(preferVideo && chapter.video);

    await liquidTransition.play(() => {
      overlay.hidden = false;
      isOpen = true;
      applyChapterContent(chapter);
    });
  }

  async function openChapterById(chapterId) {
    const idx = ESTATE_CHAPTERS.findIndex((c) => c.id === chapterId);
    await switchChapter(idx >= 0 ? idx : 0, true);
  }

  async function close() {
    if (!isOpen) return;
    await liquidTransition.play(() => {
      videoEl.pause();
      overlay.hidden = true;
      isOpen = false;
    });
  }

  modeToggleBtn.addEventListener('click', () => {
    const chapter = ESTATE_CHAPTERS[activeIndex];
    if (!chapter.video) return;
    showingVideo = !showingVideo;
    applyChapterContent(chapter);
  });

  fly3DBtn.addEventListener('click', async () => {
    const chapter = ESTATE_CHAPTERS[activeIndex];
    await liquidTransition.play(() => {
      videoEl.pause();
      overlay.hidden = true;
      isOpen = false;
      if (onSelect3DView && chapter.cameraPreset) {
        onSelect3DView(chapter.cameraPreset);
      }
    });
  });

  closeBtn.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'ArrowRight') {
      switchChapter(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      switchChapter(activeIndex - 1);
    }
  });

  if (stageFrame && !prefersReducedMotion) {
    stageFrame.addEventListener('pointermove', (event) => {
      if (showingVideo) return;
      const rect = stageFrame.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      imageEl.style.transform = `scale(1.06) translate(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px)`;
    });

    stageFrame.addEventListener('pointerleave', () => {
      imageEl.style.transform = 'scale(1.02) translate(0px, 0px)';
    });
  }

  renderChapterList();

  return {
    openChapterById,
    openFirst: () => switchChapter(0, true),
    close
  };
}
