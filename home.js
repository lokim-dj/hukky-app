(() => {
  const root = document.documentElement;
  const button = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const wide = matchMedia('(min-width: 768px)');

  if (!button || !('IntersectionObserver' in window)) return;

  const films = [...document.querySelectorAll('[data-film]')];
  const visible = new Set();
  const players = new Map();

  let paused = false;

  function sourceOf(film) {
    let name = film.dataset.film;

    if (name === 'play') {
      // 실제로 그려지는 화소 수로 고른다. 영상은 비율(1440:544)을 지키며 칸 안에 들어간다.
      const { width, height } = film.getBoundingClientRect();
      const shown = Math.min(width, height * 1440 / 544) * devicePixelRatio;

      name = !wide.matches ? 'play-mobile' : shown > 2560 ? 'play-wide4k' : 'play-wide';
    }

    const theme = dark.matches ? 'dark' : 'light';

    return `assets/story/${name}-${theme}.mp4`;
  }

  function canPlay(film) {
    return visible.has(film)
      && !reduced.matches
      && !paused
      && !document.hidden;
  }

  function removePlayer(film) {
    const video = players.get(film);

    if (!video) return;

    players.delete(film);
    film.classList.remove('playing');

    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }

  function createPlayer(film) {
    const video = document.createElement('video');

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    video.preload = 'none';
    video.tabIndex = -1;
    video.setAttribute('aria-hidden', 'true');
    video.setAttribute('playsinline', '');
    video.disablePictureInPicture = true;

    video.addEventListener('playing', () => {
      if (players.get(film) !== video) return;

      if (canPlay(film)) {
        film.classList.add('playing');
      } else {
        video.pause();
      }
    });

    video.addEventListener('error', () => {
      if (players.get(film) === video) {
        film.classList.remove('playing');
      }
    });

    players.set(film, video);
    film.append(video);

    video.src = sourceOf(film);
    return video;
  }

  function updateFilm(film) {
    let video = players.get(film);

    if (reduced.matches) {
      removePlayer(film);
      return;
    }

    if (!canPlay(film)) {
      video?.pause();
      return;
    }

    if (!video) {
      video = createPlayer(film);
    }

    if (video.error) return;

    video.play().catch(() => {
      if (players.get(film) === video && canPlay(film)) {
        film.classList.remove('playing');
      }
    });
  }

  function updateAll() {
    button.hidden = reduced.matches;
    root.classList.toggle('paused', paused);

    button.setAttribute(
      'aria-label',
      paused ? '허키 움직임 다시 재생' : '허키 움직임 멈추기'
    );

    films.forEach(updateFilm);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const film = entry.target;

      if (entry.isIntersecting && entry.intersectionRatio >= .08) {
        visible.add(film);
      } else {
        visible.delete(film);
      }

      updateFilm(film);
    }
  }, {
    threshold: [0, .08],
  });

  button.addEventListener('click', () => {
    paused = !paused;
    updateAll();
  });

  document.addEventListener('visibilitychange', updateAll);

  reduced.addEventListener('change', updateAll);

  dark.addEventListener('change', () => {
    films.forEach(removePlayer);
    updateAll();
  });

  wide.addEventListener('change', () => {
    const play = document.querySelector('[data-film="play"]');

    if (play) {
      removePlayer(play);
      updateFilm(play);
    }
  });

  films.forEach((film) => observer.observe(film));

  updateAll();
})();
