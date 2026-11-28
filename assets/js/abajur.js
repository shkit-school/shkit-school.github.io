/* ============================================================
   abajur.js — рендер афиши, видео и отзывов для страницы «Абажур»
   - фильтрует afisha.json по theatre === "abajur"
   - фильтрует videos.json по theatre === "abajur"
   - грузит отзывы из abajur-reviews.json
   ============================================================ */
(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* ---------- АФИША ---------- */
  function renderAfisha(events) {
    var grid = document.getElementById('abajur-afisha-grid');
    if (!grid) return;

    var today = new Date();
    today.setHours(0, 0, 0, 0);

    var upcoming = events
      .filter(function (e) { return e.theatre === 'abajur'; })
      .filter(function (e) { return new Date(e.date) >= today; })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); })
      .slice(0, 6);

    if (!upcoming.length) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--grey);padding:40px 0">Скоро здесь появятся новые события.</p>';
      return;
    }

    grid.innerHTML = upcoming.map(function (event) {
      var buttonHtml;
      if (event.link && event.link.trim() && !event.disabled) {
        buttonHtml = '<a class="btn btn--sm btn--block" href="' + escapeHtml(event.link) + '" target="_blank" rel="noopener">' +
          escapeHtml(event.buttonText || 'Купить билет') + '</a>';
      } else {
        buttonHtml = '<span class="btn btn--sm btn--block" aria-disabled="true" style="pointer-events:none;opacity:0.55;cursor:default;filter:grayscale(0.3)">' +
          escapeHtml(event.buttonText || 'Скоро в продаже') + '</span>';
      }
      return '<article class="event">' +
        '<div class="event-poster">' +
          '<span class="event-date">' +
            '<span class="d">' + escapeHtml(event.day) + '</span>' +
            '<span class="m">' + escapeHtml(event.month) + '</span>' +
          '</span>' +
          '<img src="' + escapeHtml(event.image) + '" alt="' + escapeHtml(event.title) + ' — Абажур" loading="lazy">' +
        '</div>' +
        '<div class="event-body">' +
          '<h3>' +
            '<span style="font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--coral-ink);display:block;">' +
              escapeHtml(event.type) +
            '</span> ' + escapeHtml(event.title) +
          '</h3>' +
          '<div class="e-meta">' +
            [event.dateLabel, event.place, event.time].filter(Boolean).map(escapeHtml).join(', ') +
          '</div>' +
          '<div class="e-short">' + escapeHtml(event.short || '').replace(/\n/g, '<br>') + '</div>' +
          buttonHtml +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- ВИДЕО ---------- */
  function itemHtml(video) {
    return '<figure class="video-item">' +
      '<div class="video-wrap" data-video-wrap>' +
        '<video src="' + escapeHtml(video.src) + '" poster="' + escapeHtml(video.poster) + '" preload="metadata" playsinline>' +
          'Ваш браузер не поддерживает видео.' +
        '</video>' +
        '<button class="video-play" type="button" aria-label="Воспроизвести">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
        '</button>' +
        '<button class="video-pause" type="button" aria-label="Пауза">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>' +
        '</button>' +
        '<div class="video-progress" data-progress><div class="video-progress-bar"></div></div>' +
      '</div>' +
      (video.caption ? '<figcaption class="video-caption">' + escapeHtml(video.caption) + '</figcaption>' : '') +
    '</figure>';
  }

  function renderVideos(videos) {
    var track = document.getElementById('abajur-video-track');
    if (!track) return;
    var filtered = videos.filter(function (v) { return v.theatre === 'abajur'; });
    if (!filtered.length) filtered = videos; // fallback: если не отфильтровалось
    track.innerHTML = filtered.map(itemHtml).join('');

    if (window.SHKIT && typeof window.SHKIT.initVideoPlayers === 'function') {
      window.SHKIT.initVideoPlayers();
    }
    document.dispatchEvent(new CustomEvent('videos-ready'));
  }

  /* ---------- ОТЗЫВЫ ---------- */
  function reviewHtml(r) {
    var mod = r.mod === 'coral' ? ' review--coral' : ' review--dark';
    return '<div class="review-slide">' +
      '<div class="review' + mod + '">' +
        '<span class="quote-mark" aria-hidden="true">”</span>' +
        '<p>' + escapeHtml(r.text) + '</p>' +
        '<div class="review-author">' +
          '<div class="review-ava">' + escapeHtml(r.initial || '?') + '</div>' +
          '<div class="review-who"><b>' + escapeHtml(r.name) + '</b><span>' + escapeHtml(r.meta || '') + '</span></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderReviews(reviews) {
    var track = document.getElementById('abajur-reviews-track');
    if (!track) return;
    track.innerHTML = reviews.map(reviewHtml).join('');
    document.dispatchEvent(new CustomEvent('abajur-reviews-ready'));
  }

  /* ---------- INIT ---------- */
  function init() {
    // Афиша
    fetch('/assets/data/afisha.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(renderAfisha)
      .catch(function (err) { console.error('Афиша Абажура:', err); });

    // Видео
    fetch('/assets/data/videos.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(renderVideos)
      .catch(function (err) { console.error('Видео Абажура:', err); });

    // Отзывы
    fetch('/assets/data/abajur-reviews.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(renderReviews)
      .catch(function (err) { console.error('Отзывы Абажура:', err); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
