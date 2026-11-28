/* ============================================================
   videos.js — рендер видео из /assets/data/videos.json
   - рендерит figure.video-item в .video-track
   - после рендера запускает инициализацию слайдера (только десктоп)
   ============================================================ */
(function () {
  'use strict';

  var CONFIG = {
    jsonUrl: '/assets/data/videos.json',
    trackId: 'video-track'
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function itemHtml(video) {
    return (
      '<figure class="video-item">' +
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
          '<div class="video-progress" data-progress>' +
            '<div class="video-progress-bar"></div>' +
          '</div>' +
        '</div>' +
        (video.caption ? '<figcaption class="video-caption">' + escapeHtml(video.caption) + '</figcaption>' : '') +
      '</figure>'
    );
  }

  function init() {
    var track = document.getElementById(CONFIG.trackId);
    if (!track) return;

    fetch(CONFIG.jsonUrl, { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (videos) {
        track.innerHTML = videos.map(itemHtml).join('');

        // Переинициализируем кастомные плееры (main.js уже отработал по DOMContentLoaded)
        if (window.SHKIT && typeof window.SHKIT.initVideoPlayers === 'function') {
          window.SHKIT.initVideoPlayers();
        }

        // Сообщаем слайдеру, что видео готовы
        document.dispatchEvent(new CustomEvent('videos-ready'));
      })
      .catch(function (err) {
        console.error('Ошибка загрузки видео:', err);
        track.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:rgba(255,255,255,.6);padding:40px 0">Не удалось загрузить видео.</p>';
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
