/**
 * atmosphereOverlays.js
 * Renders chapter-specific atmospheric animation overlays (fireflies, golden dust,
 * butterflies, candle flames, sun rays, falling petals, fountain mist) over the
 * unified 3D + video stage using screen blend mode and non-blocking pointer events.
 */

export function createAtmosphereOverlays(container) {
  let enabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeVideo = null;
  let currentSpec = null;

  function clearOverlay() {
    if (!activeVideo) return;
    const old = activeVideo;
    activeVideo = null;
    old.style.opacity = '0';
    setTimeout(() => {
      old.pause();
      old.remove();
    }, 450);
  }

  function mountVideo(src, fallbackSrc, targetOpacity) {
    if (!container || !src) return;

    const video = document.createElement('video');
    video.className = 'scene-fx-video';
    video.src = src;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.style.opacity = '0';

    let triedFallback = false;
    video.addEventListener('error', () => {
      if (!triedFallback && fallbackSrc && fallbackSrc !== src) {
        triedFallback = true;
        video.src = fallbackSrc;
        video.play().catch(() => {});
      }
    });

    video.addEventListener('canplay', () => {
      if (activeVideo !== video || !enabled) return;
      video.play().catch(() => {});
      video.style.opacity = String(targetOpacity);
    }, { once: true });

    container.appendChild(video);
    activeVideo = video;
    video.play().catch(() => {});
  }

  function setChapterOverlay(spec) {
    currentSpec = spec;
    clearOverlay();
    if (!enabled || !spec || !spec.src) return;
    mountVideo(spec.src, spec.fallbackSrc, spec.opacity ?? 0.32);
  }

  function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled);
    if (!enabled) {
      clearOverlay();
    } else if (currentSpec) {
      setChapterOverlay(currentSpec);
    }
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  function dispose() {
    clearOverlay();
  }

  return {
    setChapterOverlay,
    setEnabled,
    isEnabled,
    dispose
  };
}
