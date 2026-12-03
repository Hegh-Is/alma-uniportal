/* ==========================================================================
   ՀՀ ԲՈՒՀ Պորտալ — Պարալաքս, Մենյուի էֆեկտներ, Լոգո և Վիդեո կառավարում (effects.js)
   Առանձին JS մոդուլ՝ կապված բոլոր HTML էջերի հետ
   ========================================================================== */

window.UniPortalEffects = (function () {
  var STORAGE_MEDIA = 'uniportal_vscode_media_v1';

  function loadMedia() {
    try {
      var raw = localStorage.getItem(STORAGE_MEDIA);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // ignore
    }
    return { logoUrl: '', videoUrl: '', videoTitle: '' };
  }

  function saveMedia(cfg) {
    try {
      localStorage.setItem(
        STORAGE_MEDIA,
        JSON.stringify({
          logoUrl: cfg.logoUrl || '',
          videoUrl: cfg.videoUrl && cfg.videoUrl.indexOf('blob:') === 0 ? '' : cfg.videoUrl || '',
          videoTitle: cfg.videoTitle || '',
        })
      );
    } catch (e) {
      // ignore
    }
  }

  function parseVideo(url) {
    var trimmed = (url || '').trim();
    if (!trimmed) return { kind: 'none', src: '' };
    if (trimmed.indexOf('blob:') === 0 || trimmed.indexOf('data:video/') === 0) {
      return { kind: 'video', src: trimmed };
    }
    var yt = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (yt && yt[1]) {
      return { kind: 'iframe', src: 'https://www.youtube.com/embed/' + yt[1] };
    }
    var vm = trimmed.match(/vimeo\.com\/(\d+)/);
    if (vm && vm[1]) {
      return { kind: 'iframe', src: 'https://player.vimeo.com/video/' + vm[1] };
    }
    return { kind: 'video', src: trimmed };
  }

  function applyHeaderScrollEffect() {
    var header = document.getElementById('site-header');
    if (!header) return;
    function update() {
      if (window.scrollY > 12) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  function applyHeroParallax() {
    var section = document.getElementById('hero-3d-section');
    var bgLayer = document.getElementById('hero-3d-bg');
    var gridLayer = document.getElementById('hero-3d-grid');
    var cardLayer = document.getElementById('hero-3d-card');
    var catalogBg = document.getElementById('catalog-bg-parallax');

    if (!section || !bgLayer) return;

    var tiltX = 0;
    var tiltY = 0;

    function updateTransform() {
      var sy = Math.min(window.scrollY, 650);
      bgLayer.style.transform =
        'perspective(1200px) rotateX(' +
        (-tiltY * 0.35).toFixed(2) +
        'deg) rotateY(' +
        (tiltX * 0.35).toFixed(2) +
        'deg) translate3d(' +
        (-tiltX * 1.35).toFixed(1) +
        'px, ' +
        (sy * 0.22 - tiltY * 1.15).toFixed(1) +
        'px, -40px) scale(1.18)';

      if (gridLayer) {
        gridLayer.style.transform =
          'perspective(1200px) rotateX(' +
          (-tiltY * 0.16).toFixed(2) +
          'deg) rotateY(' +
          (tiltX * 0.16).toFixed(2) +
          'deg) translate3d(' +
          (tiltX * 0.55).toFixed(1) +
          'px, ' +
          (sy * 0.1 + tiltY * 0.45).toFixed(1) +
          'px, 10px) scale(1.06)';
      }

      if (cardLayer) {
        cardLayer.style.transform =
          'perspective(1200px) rotateX(' +
          (tiltY * 0.45).toFixed(2) +
          'deg) rotateY(' +
          (-tiltX * 0.45).toFixed(2) +
          'deg) translate3d(' +
          (tiltX * 0.9).toFixed(1) +
          'px, ' +
          (-sy * 0.05 + tiltY * 0.8).toFixed(1) +
          'px, 28px)';
      }

      if (catalogBg) {
        catalogBg.style.transform =
          'translate3d(0, ' + (Math.max(sy - 180, 0) * 0.09).toFixed(1) + 'px, 0) scale(1.08)';
      }
    }

    updateTransform();
    window.addEventListener('scroll', updateTransform, { passive: true });
    section.addEventListener('mousemove', function (e) {
      var rect = section.getBoundingClientRect();
      tiltX = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
      tiltY = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
      updateTransform();
    });
    section.addEventListener('mouseleave', function () {
      tiltX = 0;
      tiltY = 0;
      updateTransform();
    });
  }

  function applyCustomLogoAndVideo(media) {
    var logoImg = document.getElementById('custom-logo-img');
    var badge = document.getElementById('default-logo-badge');
    if (logoImg && badge) {
      var logoUrl = media.logoUrl || logoImg.getAttribute('data-default-src');
      if (logoUrl) {
        logoImg.src = logoUrl;
        logoImg.classList.add('visible');
        badge.style.display = 'none';
      } else {
        logoImg.removeAttribute('src');
        logoImg.classList.remove('visible');
        badge.style.display = 'inline-flex';
      }
    }

    var videoContainer = document.getElementById('video-player-slot');
    var videoHeading = document.getElementById('video-showcase-title');
    if (videoHeading && media.videoTitle) {
      videoHeading.textContent = media.videoTitle;
    }
    if (videoContainer) {
      var parsed = parseVideo(media.videoUrl);
      if (parsed.kind === 'iframe') {
        videoContainer.innerHTML =
          '<iframe src="' + parsed.src + '" title="Campus Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
      } else if (parsed.kind === 'video') {
        videoContainer.innerHTML =
          '<video src="' + parsed.src + '" controls poster="assets/images/hero_campus_yerevan.jpg"></video>';
      }
    }
  }

  function openMediaCustomizerModal(openModalFn, closeModalFn) {
    var media = loadMedia();
    var html =
      '<div class="modal-header">' +
        '<div>' +
          '<div style="font-size:12px;font-weight:700;color:var(--blue-700)">Մեդիա և Բրենդ</div>' +
          '<h2 style="margin:6px 0 0;font-size:20px;color:var(--blue-950)">Լոգոյի և Տեսանյութի տեղադրում</h2>' +
        '</div>' +
        '<button type="button" class="btn btn-outline btn-sm" data-close-modal>✕</button>' +
      '</div>' +
      '<form id="media-customizer-form" style="margin-top:16px;display:flex;flex-direction:column;gap:16px">' +
        '<div style="padding:14px;border-radius:10px;background:var(--blue-50);border:1px solid var(--blue-200)">' +
          '<label class="filter-label">Կայքի Լոգո (URL կամ ընտրել նկար համակարգչից)</label>' +
          '<input id="mc-logo-url" class="input" type="text" placeholder="assets/images/logo.png կամ https://..." value="' + (media.logoUrl || '') + '" />' +
          '<input id="mc-logo-file" type="file" accept="image/*" style="margin-top:8px;font-size:12px" />' +
        '</div>' +
        '<div style="padding:14px;border-radius:10px;background:var(--blue-50);border:1px solid var(--blue-200)">' +
          '<label class="filter-label">Տեսանյութի վերնագիր</label>' +
          '<input id="mc-video-title" class="input" type="text" placeholder="Օրինակ՝ Կամպուսի տեսաշրջայց" value="' + (media.videoTitle || '') + '" />' +
          '<label class="filter-label" style="margin-top:10px">Տեսանյութ (MP4 ֆայլ կամ YouTube հղում)</label>' +
          '<input id="mc-video-url" class="input" type="text" placeholder="https://www.youtube.com/watch?v=... կամ assets/video/campus.mp4" value="' + (media.videoUrl || '') + '" />' +
          '<input id="mc-video-file" type="file" accept="video/*" style="margin-top:8px;font-size:12px" />' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;gap:10px">' +
          '<button type="button" id="mc-reset-btn" class="btn btn-outline btn-sm">Վերականգնել սկզբնականը</button>' +
          '<button type="submit" class="btn btn-primary btn-sm">Կիրառել կայքում</button>' +
        '</div>' +
      '</form>';

    openModalFn(html, false);

    var liveLogo = media.logoUrl || '';
    var liveVideo = media.videoUrl || '';

    document.getElementById('mc-logo-file').onchange = function (e) {
      var f = e.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        liveLogo = r.result;
        document.getElementById('mc-logo-url').value = liveLogo;
      };
      r.readAsDataURL(f);
    };

    document.getElementById('mc-video-file').onchange = function (e) {
      var f = e.target.files[0];
      if (!f) return;
      liveVideo = URL.createObjectURL(f);
      document.getElementById('mc-video-url').value = liveVideo;
    };

    document.getElementById('mc-reset-btn').onclick = function () {
      var empty = { logoUrl: '', videoUrl: '', videoTitle: '' };
      saveMedia(empty);
      applyCustomLogoAndVideo(empty);
      closeModalFn();
      window.location.reload();
    };

    document.getElementById('media-customizer-form').onsubmit = function (e) {
      e.preventDefault();
      var next = {
        logoUrl: document.getElementById('mc-logo-url').value.trim(),
        videoUrl: document.getElementById('mc-video-url').value.trim(),
        videoTitle: document.getElementById('mc-video-title').value.trim(),
      };
      saveMedia(next);
      applyCustomLogoAndVideo(next);
      closeModalFn();
    };
  }

  function applyHeroVideoStage() {
    var stageVideo = document.getElementById('hero-stage-video');
    var stagePoster = document.getElementById('hero-stage-poster');
    var emptyOverlay = document.getElementById('hero-video-empty-overlay');
    var toolbar = document.getElementById('hero-video-toolbar');
    var fileInput = document.getElementById('hero-video-file-input');
    var pickBtn = document.getElementById('hero-video-pick-btn');
    var changeBtn = document.getElementById('hero-video-change-btn');
    var bgToggleBtn = document.getElementById('hero-video-bg-toggle');
    var clearBtn = document.getElementById('hero-video-clear-btn');
    var bgImg = document.getElementById('hero-3d-bg-img');
    var bgVideo = document.getElementById('hero-3d-bg-video');

    if (!stageVideo || !fileInput) return;

    var currentUrl = '';
    var useAsBg = false;

    function renderState() {
      if (currentUrl) {
        stageVideo.src = currentUrl;
        stageVideo.style.display = 'block';
        if (stagePoster) stagePoster.style.display = 'none';
        if (emptyOverlay) emptyOverlay.style.display = 'none';
        if (toolbar) toolbar.classList.add('visible');
      } else {
        stageVideo.pause();
        stageVideo.removeAttribute('src');
        stageVideo.style.display = 'none';
        if (stagePoster) stagePoster.style.display = 'block';
        if (emptyOverlay) emptyOverlay.style.display = 'flex';
        if (toolbar) toolbar.classList.remove('visible');
        useAsBg = false;
      }

      if (bgVideo && bgImg) {
        if (currentUrl && useAsBg) {
          bgVideo.src = currentUrl;
          bgVideo.style.display = 'block';
          bgImg.style.display = 'none';
        } else {
          bgVideo.pause();
          bgVideo.removeAttribute('src');
          bgVideo.style.display = 'none';
          bgImg.style.display = 'block';
        }
      }

      if (bgToggleBtn) {
        if (useAsBg) bgToggleBtn.classList.add('active');
        else bgToggleBtn.classList.remove('active');
      }
    }

    if (window.location.protocol !== 'file:' && typeof fetch === 'function') {
      fetch('assets/video/campus.mp4', { method: 'HEAD' })
        .then(function (res) {
          var ct = res.headers.get('content-type') || '';
          if (res.ok && ct.indexOf('video/') === 0) {
            currentUrl = 'assets/video/campus.mp4';
            renderState();
          }
        })
        .catch(function () {
          // ignore if no campus.mp4 file exists yet
        });
    }

    function openPicker() {
      fileInput.click();
    }

    if (pickBtn) pickBtn.addEventListener('click', openPicker);
    if (changeBtn) changeBtn.addEventListener('click', openPicker);

    fileInput.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (currentUrl && currentUrl.indexOf('blob:') === 0) {
        URL.revokeObjectURL(currentUrl);
      }
      currentUrl = URL.createObjectURL(file);
      renderState();
      fileInput.value = '';
    });

    if (bgToggleBtn) {
      bgToggleBtn.addEventListener('click', function () {
        useAsBg = !useAsBg;
        renderState();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (currentUrl && currentUrl.indexOf('blob:') === 0) {
          URL.revokeObjectURL(currentUrl);
        }
        currentUrl = '';
        renderState();
      });
    }
  }

  function init() {
    applyHeaderScrollEffect();
    applyHeroParallax();
    applyHeroVideoStage();
    applyCustomLogoAndVideo(loadMedia());
  }

  return {
    init: init,
    openMediaCustomizerModal: openMediaCustomizerModal,
    applyCustomLogoAndVideo: applyCustomLogoAndVideo,
    loadMedia: loadMedia,
  };
})();
