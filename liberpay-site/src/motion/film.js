import gsap from 'gsap';

// Brand film: a silent loop plays while the frame is on screen (pauses off screen);
// "Watch the film" restarts it from 0:00 with sound and native controls.
export function filmMotion({ section, reduced }) {
  if (!section) return;
  const video = section.querySelector('#filmVideo');
  const frame = section.querySelector('#filmFrame');
  const play = section.querySelector('#filmPlay');
  const saveData = navigator.connection?.saveData;
  let full = false;

  if (!reduced) {
    gsap.fromTo(frame, { '--film-inset': '7%' }, {
      '--film-inset': '0%', ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'top 35%', scrub: 0.6 },
    });
  }

  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      if (full || (!reduced && !saveData)) video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  }, { threshold: 0.35 }).observe(frame);

  play.addEventListener('click', () => {
    full = true;
    video.loop = false;
    video.muted = false;
    video.controls = true;
    video.currentTime = 0;
    section.classList.add('is-playing');
    video.play().catch(() => {});
    video.focus({ preventScroll: true });
  });

  video.addEventListener('ended', () => {
    full = false;
    video.controls = false;
    video.muted = true;
    video.loop = true;
    section.classList.remove('is-playing');
    play.focus({ preventScroll: true });
  });
}
