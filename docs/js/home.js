(function () {
  var S = window.SITE;
  document.getElementById('hero-name').textContent = S.name;

  var hero = document.getElementById('hero');
  var cap = document.getElementById('hero-caption');

  function setCaption(text) {
    cap.classList.add('fade');
    setTimeout(function () { cap.textContent = text; cap.classList.remove('fade'); }, 450);
  }

  /* ---------- 1) Intro videos: 30s intro → demo reel → slideshow ---------- */
  var INTRO = [
    { src: 'assets/intro/intro-30s.mp4', poster: 'assets/intro/intro-30s.jpg', title: 'Intro' },
    { src: 'assets/intro/demo-reel.mp4', poster: 'assets/intro/demo-reel.jpg', title: 'Demo Reel' }
  ];
  var video = document.getElementById('hero-video');
  var soundBtn = document.getElementById('intro-sound');
  var skipBtn = document.getElementById('intro-skip');
  var v = 0, introDone = false;

  function playIntro(k) {
    v = k;
    video.poster = INTRO[k].poster;
    video.src = INTRO[k].src;
    setCaption(INTRO[k].title);
    var p = video.play();
    // If the browser refuses to play (e.g. iPhone low-power mode), go straight to the photos
    if (p && p.catch) p.catch(function () { if (video.muted) endIntro(); });
  }
  function endIntro() {
    if (introDone) return;
    introDone = true;
    hero.classList.remove('intro');
    video.pause();
    setTimeout(function () { video.removeAttribute('src'); video.load(); }, 1200);
    startSlideshow();
  }
  video.addEventListener('ended', function () {
    if (v + 1 < INTRO.length) playIntro(v + 1); else endIntro();
  });
  video.addEventListener('error', endIntro);
  soundBtn.addEventListener('click', function () {
    video.muted = !video.muted;
    if (!video.muted) video.play();
    soundBtn.textContent = video.muted ? 'Sound on' : 'Sound off';
    soundBtn.setAttribute('aria-pressed', String(!video.muted));
  });
  skipBtn.addEventListener('click', endIntro);

  /* ---------- 2) Photo slideshow: all photos, randomized, crossfading ---------- */
  var all = [];
  S.photos.forEach(function (c) { c.photos.forEach(function (p) { all.push(p); }); });
  var order = shuffle(all);
  var layers = [0, 1].map(function () {
    var img = document.createElement('img');
    img.className = 'hero-slide'; img.alt = '';
    hero.insertBefore(img, hero.firstChild);
    return img;
  });
  var i = 0, front = 0;
  function show(p) {
    var next = layers[1 - front];
    var pre = new Image();
    pre.onload = pre.onerror = function () {
      next.src = p.full; next.alt = p.title;
      next.classList.remove('on'); void next.offsetWidth; next.classList.add('on');
      layers[front].classList.remove('on');
      front = 1 - front;
      setCaption(p.title);
    };
    pre.src = p.full;
  }
  function startSlideshow() {
    show(order[0]);
    setInterval(function () {
      i = (i + 1) % order.length;
      if (i === 0) order = shuffle(all);
      show(order[i]);
    }, 4000);
  }

  // Visitors who prefer reduced motion skip the videos
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    introDone = true; startSlideshow();
  } else {
    hero.classList.add('intro');
    playIntro(0);
  }

  /* ---------- Tiles ---------- */
  document.getElementById('tile-photo').src = order[1 % order.length].thumb;
  var vid = S.videos[S.videos.length - 1];
  var tv = document.getElementById('tile-video');
  tv.onerror = function () { ytThumbFallback(tv, vid.yt); };
  tv.src = ytThumb(vid.yt);
  document.getElementById('tile-film').src = S.films[0].poster;
  document.getElementById('tile-music').src = S.cover;

  /* ---------- Contact ---------- */
  var e = document.getElementById('home-email');
  e.href = 'mailto:' + S.email; e.textContent = S.email;
  document.getElementById('home-socials').innerHTML = S.socials.map(function (s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>';
  }).join('');
  document.getElementById('home-fine').textContent = '© ' + new Date().getFullYear() + ' ' + S.name;
})();
