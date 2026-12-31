/**
 * Nordi5ke (N5K-dev) Portfolio — Reactive Frontend Controller (Real Media Edition)
 * =================================================================================
 * Zero dependencies · Bilingual ES/EN · PAPER/INK Themes · Gallery & Index Views
 * Displays real captured images & animated GIFs from each actual project with
 * interactive filmstrips, Cinema Lightbox slide viewer, live GitHub sync,
 * Changelog feed, and Video Editor drawer (zero alert/confirm/prompt).
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    theme: 'n5k_portfolio_theme_v1',
    lang: 'n5k_portfolio_lang_v1',
    view: 'n5k_portfolio_view_v1',
    overrides: 'n5k_portfolio_overrides_v1',
    ghCache: 'n5k_portfolio_gh_cache_v1',
  };

  const GH_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

  /* ==========================================================================
     I18N DICTIONARY (ES default / EN)
     ========================================================================== */
  const I18N = {
    es: {
      'a11y.skip': 'Saltar al catálogo',
      'nav.gallery': 'GALERÍA',
      'nav.index': 'ÍNDICE',
      'nav.about': 'SOBRE MÍ',
      'nav.changelog': 'CHANGELOG',
      'hero.badge': 'CATÁLOGO OPEN-SOURCE',
      'hero.title': 'Todo <em>gratis</em> para tu stream, sin cuotas ni complicaciones.',
      'hero.lead':
        'Overlays y herramientas pensadas para creadores de contenido, streamers y organizadores de torneos que quieren darle a su directo un aspecto profesional en OBS Studio sin gastar un euro.',
      'hero.jumpCatalog': 'Explorar catálogo ↓',
      'hero.jumpAbout': 'Sobre mí →',
      'ledger.flagship': 'BUQUE INSIGNIA',
      'ledger.repos': 'REPOS EN GITHUB',
      'ledger.stars': 'ESTRELLAS GITHUB',
      'ledger.price': 'LICENCIA & COSTE',
      'ledger.priceVal': '100% GRATIS · GPL-3.0',
      'strip.p1': '01 / Gratis para siempre',
      'strip.p2': '02 / Ligero para tu PC',
      'strip.p3': '03 / Listo para OBS Studio',
      'catalog.galleryTitle': 'GALERÍA EDITORIAL',
      'catalog.indexTitle': 'ÍNDICE TÉCNICO',
      'catalog.galleryHint': 'Explora las capturas y GIFs reales o amplía en el visor cinema',
      'catalog.indexHint': 'Pasa el cursor para vista previa real · clic para abrir visor',
      'table.project': 'PROYECTO',
      'table.category': 'CATEGORÍA',
      'table.version': 'VERSIÓN',
      'table.push': 'ÚLTIMO PUSH',
      'table.webapp': 'APP WEB',
      'table.status': 'ESTADO',
      'about.kicker': 'SOBRE MÍ · NORDI5KE (N5K-DEV)',
      'about.headline': 'Llevo años en <em>Twitch</em> mejorando mi directo, y ahora quiero compartirlo contigo.',
      'about.p1Title': '100% Gratis',
      'about.p1Body': 'Sin versiones «Pro» capadas, sin suscripciones obligatorias ni marcas de agua escondidas.',
      'about.p2Title': 'En tu propio PC',
      'about.p2Body': 'Todo funciona en tu ordenador y en tu navegador. Tus ajustes y escenas son siempre tuyos.',
      'about.p3Title': 'Licencia GPL v3.0',
      'about.p3Body': 'Código abierto bajo GNU GPL v3.0 para proteger que las herramientas sigan siendo libres para todos.',
      'about.p4Title': 'Ultra ligero',
      'about.p4Body': 'Pensado para consumir casi nada y no quitarte ni un solo FPS mientras juegas o emites en OBS Studio.',
      'about.body1':
        'Soy Nordi5ke, streamer en Twitch y creador de contenido. Llevo años encendiendo directo, probando ideas nuevas y puliendo poco a poco mi stream para darle un toque único, personal y con un acabado realmente profesional.',
      'about.body2':
        'Con el tiempo me di cuenta de que disfruto tanto haciendo directo como desarrollando cosas que queden guays en pantalla. Ahora que tengo algo más de margen, quería compartir ese trabajo con cualquier persona que haga stream y quiera mejorar su emisión —ya sea con un mando 3D, un teclado con radar o una pantalla de inicio cuidada— sin tener que pagar mensualidades ni complicarse la vida.',
      'about.body3':
        'De esa misma idea nació también mi proyecto más grande hasta la fecha: FGC Open Scorebars. Llevaba tiempo viendo a creadores y organizadores de torneos de juegos de lucha apañándoselas con overlays que dejaban bastante que desear, y quise echar una mano creando una herramienta completa y gratuita que va mucho más allá de un marcador —con pantallas VS, brackets en directo, generador de Top 8 y todo lo necesario para montar una emisión de nivel.',
      'about.body4':
        'Todo lo que ves aquí lo hago de forma 100% gratuita y bajo licencia abierta GNU GPL v3.0. Si alguna de estas herramientas te ha servido y te apetece ayudarme a seguir dedicando tiempo a crear cosas nuevas, una suscripción o cualquier donación en Ko-fi es totalmente bienvenida —y si no, con verla en directo ayudando a tu stream ya merece muchísimo la pena.',
      'about.kofiKicker': 'APOYO OPCIONAL · KO-FI',
      'about.kofiTitle': '¿Te ha servido para tu stream?',
      'about.kofiText':
        'Todas mis herramientas son y serán gratuitas. Si quieres ayudarme a seguir dedicando horas a crear nuevos overlays, actualizaciones y mejoras, puedes apoyarme con una suscripción mensual o con la donación que quieras en Ko-fi.',
      'about.kofiCta': 'Apoyar en Ko-fi (suscripción o donación) ↗',
      'about.channelsKicker': 'DÓNDE ENCONTRARME',
      'about.twitchSub': 'Directos, juegos de lucha y pruebas en vivo de nuevos overlays',
      'about.backToCatalog': '← Ver los 5 proyectos en la galería',
      'footer.note': 'Licencia GNU GPL v3.0 · Todo gratis para OBS Studio',
      'changelog.kicker': 'FEED EN VIVO · GITHUB',
      'changelog.title': 'Historial de Actualizaciones',
      'editor.kicker': 'CONFIGURADOR LOCAL · ZERO BACKEND',
      'editor.title': 'Editar Videos & Enlaces',
      'editor.intro':
        'Pega enlaces de YouTube, MP4/WebM o prueba vídeos locales desde tu PC (sin subir nada). El vídeo se añade como protagonista manteniendo todas las capturas reales del proyecto.',
      'editor.save': 'Guardar cambios',
      'editor.export': 'Exportar JSON',
      'editor.reset': 'Resetear valores',
      'editor.resetConfirm': '¿Confirmar reset?',
      'editor.exportReady': 'JSON LISTO PARA data/projects.config.json',
      'editor.copy': 'Copiar',
      'editor.download': 'Descargar .json',
      // Dynamic UI labels
      toolsForObs: 'HERRAMIENTAS PARA OBS STUDIO',
      flagship: 'FLAGSHIP',
      statusLive: 'LIVE · GITHUB',
      statusLocal: 'LOCAL · PRÓXIMAMENTE',
      formerPrefix: 'antes:',
      openBtn: 'Abrir galería',
      openWebApp: 'Abrir app web ↗',
      openWebShort: 'Abrir app ↗',
      desktopAppLabel: 'App local PC',
      downloadGh: 'Descargar en GitHub ↗',
      comingSoonBtn: 'En preparación · Local',
      changesBtn: 'Ver cambios',
      videoTag: 'VÍDEO',
      gifTag: 'GIF REAL',
      shotTag: 'CAPTURA REAL',
      expandCue: 'AMPLIAR ↗',
      prevShot: 'Captura anterior',
      nextShot: 'Siguiente captura',
      commitLabel: 'Commit',
      updatedLabel: 'Act.',
      licenseLabel: 'Lic.',
      localNoPush: 'Local (sin remoto)',
      githubPending: 'Próximamente',
      openGh: 'GitHub ↗',
      latestRelease: 'ÚLTIMA RELEASE',
      latestActivity: 'ESTADO DEL PROYECTO',
      localReleaseFallback:
        'Herramienta lista en local. En cuanto se publique el repositorio en GitHub, sus releases y commits aparecerán aquí automáticamente.',
      watchTrailer: 'Ver tráiler YouTube ▶',
      backToGallery: 'Volver a capturas reales',
      allProjects: 'Todos',
      releaseBadge: 'RELEASE',
      commitBadge: 'COMMIT',
      viewOnGithub: 'Ver en GitHub ↗',
      emptyChangelog: 'Sin actividad pública en GitHub todavía para este filtro.',
      syncedPrefix: 'SYNCED',
      justNow: 'ahora',
      minAgo: (n) => `hace ${n} min`,
      hourAgo: (n) => `hace ${n} h`,
      dayAgo: (n) => `hace ${n} d`,
      refreshDone: 'Refrescado desde GitHub',
      refreshCached: 'Usando caché local (15 min)',
      refreshFallback: 'Snapshot local activo',
      savedMsg: 'Cambios guardados en localStorage y aplicados.',
      resetDoneMsg: 'Valores restablecidos al snapshot original.',
      exportedMsg: 'JSON generado abajo. Cópialo o descárgalo para data/projects.config.json.',
      copiedMsg: 'JSON copiado al portapapeles.',
      copyFailMsg: 'Selecciona y copia el JSON manualmente desde el recuadro.',
      videoUrlLabel: 'URL de vídeo (YouTube / .mp4 / .webm)',
      videoPlaceholder: 'https://youtu.be/... o https://.../demo.mp4',
      loadLocalVideo: 'Probar vídeo local (PC)',
      clearVideo: 'Usar capturas reales',
      applyTrailer: 'Usar tráiler del README',
      githubUrlLabel: 'URL de GitHub (opcional)',
      statusLabel: 'Estado',
      statusOptLive: 'live (publicado en GitHub)',
      statusOptLocal: 'local (próximamente)',
      localBlobNotice: 'Vídeo local activo en esta sesión',
      videoCaption: 'Vídeo asignado para este proyecto',
      trailerCaption: 'Tráiler oficial de YouTube',
    },
    en: {
      'a11y.skip': 'Skip to catalog',
      'nav.gallery': 'GALLERY',
      'nav.index': 'INDEX',
      'nav.about': 'ABOUT ME',
      'nav.changelog': 'CHANGELOG',
      'hero.badge': 'OPEN-SOURCE CATALOG',
      'hero.title': 'Everything <em>free</em> for your stream, no subscriptions or clutter.',
      'hero.lead':
        'Overlays and broadcast tools made for content creators, streamers, and local tournament organizers who want their OBS Studio stream to look sharp without spending a dime.',
      'hero.jumpCatalog': 'Explore catalog ↓',
      'hero.jumpAbout': 'About me →',
      'ledger.flagship': 'FLAGSHIP SUITE',
      'ledger.repos': 'GITHUB REPOS',
      'ledger.stars': 'GITHUB STARS',
      'ledger.price': 'LICENSE & COST',
      'ledger.priceVal': '100% FREE · GPL-3.0',
      'strip.p1': '01 / Free forever',
      'strip.p2': '02 / Light on your PC',
      'strip.p3': '03 / Ready for OBS Studio',
      'catalog.galleryTitle': 'EDITORIAL GALLERY',
      'catalog.indexTitle': 'SPECIFICATION INDEX',
      'catalog.galleryHint': 'Browse real project captures & GIFs or expand in the cinema viewer',
      'catalog.indexHint': 'Hover any row for real preview · click to open viewer',
      'table.project': 'PROJECT',
      'table.category': 'CATEGORY',
      'table.version': 'VERSION',
      'table.push': 'LAST PUSH',
      'table.webapp': 'WEB APP',
      'table.status': 'STATUS',
      'about.kicker': 'ABOUT ME · NORDI5KE (N5K-DEV)',
      'about.headline': 'Years on <em>Twitch</em> improving my stream — now shared freely with you.',
      'about.p1Title': '100% Free',
      'about.p1Body': 'No locked "Pro" tiers, no mandatory subscriptions, and no hidden watermarks.',
      'about.p2Title': 'Runs on your PC',
      'about.p2Body': 'Everything lives right on your machine and browser. Your setups and scenes stay yours.',
      'about.p3Title': 'GNU GPL v3.0',
      'about.p3Body': 'Open-source under GNU GPL v3.0 so these tools stay free and open for everyone.',
      'about.p4Title': 'Featherlight',
      'about.p4Body': 'Designed to barely use any resources so it never steals FPS while you play or stream in OBS Studio.',
      'about.body1':
        'I am Nordi5ke, a Twitch streamer and content creator. For years I have been going live, experimenting with new ideas, and gradually refining my stream to give it a unique, personal look that feels genuinely polished.',
      'about.body2':
        'Along the way I realized I enjoy building cool things for streams just as much as going live. Now that I have a bit more time, I wanted to share that work with anyone who streams and wants to level up their setup — whether it is a 3D controller, a keyboard & mouse radar, or a clean starting-soon screen — without monthly fees or complicated tools.',
      'about.body3':
        'That same mindset is what led to my biggest project so far: FGC Open Scorebars. After seeing so many fighting game creators and local tournament organizers stuck with rough overlays, I wanted to help by building a free, all-in-one broadcast suite that goes way beyond scorebars — including VS Splash screens, live brackets, a Top 8 generator, and more.',
      'about.body4':
        'Everything here is 100% free and open-source under GNU GPL v3.0. If any of these tools helped your stream and you would like to support me in building more, a Ko-fi membership or any tip is always warmly welcomed — and if not, just seeing it live on your stream is already awesome.',
      'about.kofiKicker': 'OPTIONAL SUPPORT · KO-FI',
      'about.kofiTitle': 'Did this help your stream?',
      'about.kofiText':
        'Every tool here is and will stay free. If you would like to help me keep putting hours into new overlays, updates, and improvements, you can support me with a Ko-fi membership or any tip you like.',
      'about.kofiCta': 'Support on Ko-fi (membership or tip) ↗',
      'about.channelsKicker': 'WHERE TO FIND ME',
      'about.twitchSub': 'Live streams, fighting games, and testing new overlays live on air',
      'about.backToCatalog': '← Browse all 5 projects in the gallery',
      'footer.note': 'GNU GPL v3.0 License · Everything free for OBS Studio',
      'changelog.kicker': 'LIVE FEED · GITHUB',
      'changelog.title': 'Update Changelog',
      'editor.kicker': 'LOCAL CONFIGURATOR · ZERO BACKEND',
      'editor.title': 'Edit Videos & Links',
      'editor.intro':
        'Paste YouTube or MP4/WebM links, or preview local video files from your PC (nothing is uploaded). Assigned video appears first while preserving all real project captures.',
      'editor.save': 'Save changes',
      'editor.export': 'Export JSON',
      'editor.reset': 'Reset defaults',
      'editor.resetConfirm': 'Confirm reset?',
      'editor.exportReady': 'JSON READY FOR data/projects.config.json',
      'editor.copy': 'Copy',
      'editor.download': 'Download .json',
      // Dynamic UI labels
      toolsForObs: 'TOOLS FOR OBS STUDIO',
      flagship: 'FLAGSHIP',
      statusLive: 'LIVE · GITHUB',
      statusLocal: 'LOCAL · COMING SOON',
      formerPrefix: 'formerly:',
      openBtn: 'Open gallery',
      openWebApp: 'Open web app ↗',
      openWebShort: 'Launch ↗',
      desktopAppLabel: 'Local PC app',
      downloadGh: 'Download on GitHub ↗',
      comingSoonBtn: 'Local build · Soon',
      changesBtn: 'Changelog',
      videoTag: 'VIDEO',
      gifTag: 'REAL GIF',
      shotTag: 'REAL CAPTURE',
      expandCue: 'EXPAND ↗',
      prevShot: 'Previous capture',
      nextShot: 'Next capture',
      commitLabel: 'Commit',
      updatedLabel: 'Updated',
      licenseLabel: 'Lic.',
      localNoPush: 'Local (no remote)',
      githubPending: 'Coming soon',
      openGh: 'GitHub ↗',
      latestRelease: 'LATEST RELEASE',
      latestActivity: 'PROJECT STATUS',
      localReleaseFallback:
        'Built and running locally. As soon as the GitHub repository goes public, its releases and commits will sync here automatically.',
      watchTrailer: 'Play YouTube trailer ▶',
      backToGallery: 'Back to real captures',
      allProjects: 'All',
      releaseBadge: 'RELEASE',
      commitBadge: 'COMMIT',
      viewOnGithub: 'View on GitHub ↗',
      emptyChangelog: 'No public GitHub activity yet for this filter.',
      syncedPrefix: 'SYNCED',
      justNow: 'just now',
      minAgo: (n) => `${n}m ago`,
      hourAgo: (n) => `${n}h ago`,
      dayAgo: (n) => `${n}d ago`,
      refreshDone: 'Refreshed from GitHub',
      refreshCached: 'Using local cache (15m)',
      refreshFallback: 'Snapshot active',
      savedMsg: 'Changes saved to localStorage and applied.',
      resetDoneMsg: 'Reset to original portfolio snapshot.',
      exportedMsg: 'JSON generated below. Copy or download for data/projects.config.json.',
      copiedMsg: 'JSON copied to clipboard.',
      copyFailMsg: 'Select and copy the JSON manually from the box.',
      videoUrlLabel: 'Video URL (YouTube / .mp4 / .webm)',
      videoPlaceholder: 'https://youtu.be/... or https://.../demo.mp4',
      loadLocalVideo: 'Test local video (PC)',
      clearVideo: 'Use real captures',
      applyTrailer: 'Use README trailer',
      githubUrlLabel: 'GitHub URL (optional)',
      statusLabel: 'Status',
      statusOptLive: 'live (published on GitHub)',
      statusOptLocal: 'local (coming soon)',
      localBlobNotice: 'Local PC video active for this session',
      videoCaption: 'Assigned video for this project',
      trailerCaption: 'Official YouTube trailer',
    },
  };

  /* ==========================================================================
     SECURITY & UTILITY HELPERS
     ========================================================================== */
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHttpUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    try {
      const u = new URL(trimmed);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch {
      return '';
    }
    return '';
  }

  function safeAssetSrc(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (/^\.\/assets\/[a-zA-Z0-9_./-]+$/.test(trimmed) && !trimmed.includes('..')) {
      return trimmed;
    }
    return safeHttpUrl(trimmed);
  }

  function safeMediaUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('blob:')) return trimmed;
    return safeHttpUrl(trimmed);
  }

  function parseMediaSource(raw) {
    const urlStr = safeMediaUrl(raw);
    if (!urlStr) return null;

    if (urlStr.startsWith('blob:')) {
      return { kind: 'video', src: urlStr };
    }

    try {
      const u = new URL(urlStr);
      const host = u.hostname.replace(/^www\./i, '').toLowerCase();
      let ytId = null;

      if (host === 'youtu.be') {
        ytId = u.pathname.replace(/^\/+/, '').split('/')[0];
      } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        if (u.pathname === '/watch') {
          ytId = u.searchParams.get('v');
        } else if (u.pathname.startsWith('/shorts/')) {
          ytId = u.pathname.split('/')[2];
        } else if (u.pathname.startsWith('/embed/')) {
          ytId = u.pathname.split('/')[2];
        }
      }

      if (ytId && /^[a-zA-Z0-9_-]{6,20}$/.test(ytId)) {
        return {
          kind: 'youtube',
          id: ytId,
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0&modestbranding=1`,
          thumbUrl: `https://img.youtube.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg`,
        };
      }

      return { kind: 'video', src: u.href };
    } catch {
      return null;
    }
  }

  function parseGitHubRepoUrl(raw) {
    const clean = safeHttpUrl(raw);
    if (!clean) return null;
    try {
      const u = new URL(clean);
      if (u.hostname.toLowerCase() !== 'github.com') return null;
      const parts = u.pathname.replace(/^\/+|\/+$/g, '').split('/');
      if (parts.length >= 2 && parts[0] && parts[1]) {
        const cleanRepo = parts[1].replace(/\.git$/i, '');
        return { owner: parts[0], repo: cleanRepo, htmlUrl: `https://github.com/${parts[0]}/${cleanRepo}` };
      }
    } catch {
      return null;
    }
    return null;
  }

  function t(key) {
    const dict = I18N[state.lang] || I18N.es;
    return dict[key] !== undefined ? dict[key] : key;
  }

  function pickLoc(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] || obj.es || obj.en || '';
  }

  function formatRelativeTime(iso) {
    if (!iso) return '—';
    const ts = new Date(iso).getTime();
    if (!Number.isFinite(ts)) return '—';
    const diffMs = Math.max(0, Date.now() - ts);
    const mins = Math.floor(diffMs / 60000);
    const dict = I18N[state.lang] || I18N.es;
    if (mins < 2) return dict.justNow;
    if (mins < 60) return dict.minAgo(mins);
    const hours = Math.floor(mins / 60);
    if (hours < 24) return dict.hourAgo(hours);
    const days = Math.floor(hours / 24);
    if (days < 45) return dict.dayAgo(days);
    return formatShortDate(iso);
  }

  function formatShortDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    try {
      return new Intl.DateTimeFormat(state.lang === 'en' ? 'en-US' : 'es-ES', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
      }).format(d);
    } catch {
      return iso.slice(0, 10);
    }
  }

  function formatMetricValue(val, suffix = '') {
    if (typeof val === 'number') {
      const formatted = val >= 1000 ? val.toLocaleString(state.lang === 'en' ? 'en-US' : 'es-ES') : String(val);
      return `${formatted}${suffix || ''}`;
    }
    return `${val}${suffix || ''}`;
  }

  function loadStorageJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStorageJson(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore */
    }
  }

  /* ==========================================================================
     APPLICATION STATE
     ========================================================================== */
  const state = {
    theme: window.localStorage.getItem(STORAGE_KEYS.theme) || 'paper',
    lang: window.localStorage.getItem(STORAGE_KEYS.lang) || 'es',
    view: window.localStorage.getItem(STORAGE_KEYS.view) || 'gallery',
    data: null,
    overrides: loadStorageJson(STORAGE_KEYS.overrides, {}),
    sessionBlobs: {},
    activeSlideByProject: {}, // projectId -> active slide index on gallery card
    lightboxIndex: -1,
    lightboxSlideIndex: 0,
    lightboxForceTrailer: false,
    changelogFilter: 'all',
    resetConfirmTimer: null,
    cursorHoveredId: null,
  };

  /* ==========================================================================
     DOM REFERENCES
     ========================================================================== */
  const els = {
    metaThemeColor: document.getElementById('metaThemeColor'),
    btnViewGallery: document.getElementById('btnViewGallery'),
    btnViewIndex: document.getElementById('btnViewIndex'),
    btnViewAbout: document.getElementById('btnViewAbout'),
    btnHeroCatalog: document.getElementById('btnHeroCatalog'),
    btnHeroAbout: document.getElementById('btnHeroAbout'),
    btnFooterAbout: document.getElementById('btnFooterAbout'),
    btnAboutBackToGallery: document.getElementById('btnAboutBackToGallery'),
    catalogSection: document.getElementById('catalogSection'),
    aboutView: document.getElementById('aboutView'),
    btnThemePaper: document.getElementById('btnThemePaper'),
    btnThemeInk: document.getElementById('btnThemeInk'),
    btnLangEs: document.getElementById('btnLangEs'),
    btnLangEn: document.getElementById('btnLangEn'),
    btnOpenChangelog: document.getElementById('btnOpenChangelog'),
    btnFooterChangelog: document.getElementById('btnFooterChangelog'),
    changelogCountBadge: document.getElementById('changelogCountBadge'),
    heroCountLabel: document.getElementById('heroCountLabel'),
    syncStatusText: document.getElementById('syncStatusText'),
    btnRefreshLive: document.getElementById('btnRefreshLive'),
    ledgerFlagship: document.getElementById('ledgerFlagship'),
    ledgerRepos: document.getElementById('ledgerRepos'),
    ledgerStars: document.getElementById('ledgerStars'),
    catalogViewHeading: document.getElementById('catalogViewHeading'),
    catalogHint: document.getElementById('catalogHint'),
    galleryView: document.getElementById('galleryView'),
    indexView: document.getElementById('indexView'),
    indexTableBody: document.getElementById('indexTableBody'),
    cursorPreview: document.getElementById('cursorPreview'),
    cursorPreviewStage: document.getElementById('cursorPreviewStage'),
    cursorPreviewIdx: document.getElementById('cursorPreviewIdx'),
    cursorPreviewName: document.getElementById('cursorPreviewName'),
    cursorPreviewVer: document.getElementById('cursorPreviewVer'),
    // Lightbox
    lightboxModal: document.getElementById('lightboxModal'),
    lightboxIndex: document.getElementById('lightboxIndex'),
    lightboxTitle: document.getElementById('lightboxTitle'),
    lightboxFormer: document.getElementById('lightboxFormer'),
    lbCounter: document.getElementById('lbCounter'),
    btnLbPrev: document.getElementById('btnLbPrev'),
    btnLbNext: document.getElementById('btnLbNext'),
    btnLbClose: document.getElementById('btnLbClose'),
    lightboxStage: document.getElementById('lightboxStage'),
    lbSlideTag: document.getElementById('lbSlideTag'),
    lbSlideCaption: document.getElementById('lbSlideCaption'),
    lbSlideCounter: document.getElementById('lbSlideCounter'),
    btnLbSlidePrev: document.getElementById('btnLbSlidePrev'),
    btnLbSlideNext: document.getElementById('btnLbSlideNext'),
    lbFilmstrip: document.getElementById('lbFilmstrip'),
    lightboxMetrics: document.getElementById('lightboxMetrics'),
    lightboxDesc: document.getElementById('lightboxDesc'),
    lightboxHighlights: document.getElementById('lightboxHighlights'),
    lightboxReleaseBox: document.getElementById('lightboxReleaseBox'),
    lightboxActions: document.getElementById('lightboxActions'),
    // Changelog
    changelogDrawer: document.getElementById('changelogDrawer'),
    btnCloseChangelog: document.getElementById('btnCloseChangelog'),
    changelogFilters: document.getElementById('changelogFilters'),
    changelogList: document.getElementById('changelogList'),
  };

  /* ==========================================================================
     EFFECTIVE PROJECTS & REAL MEDIA SLIDES BUILDER
     ========================================================================== */
  function getEffectiveProjects() {
    const list = state.data?.projects || [];
    return list.map((proj) => {
      const ov = state.overrides[proj.id] || {};
      const blobUrl = state.sessionBlobs[proj.id] || '';
      const effectiveVideo = blobUrl || (ov.videoUrl !== undefined ? ov.videoUrl : proj.videoUrl || '');
      const effectiveStatus = ov.status || proj.live?.status || proj.status || 'local';
      const customGh = ov.githubUrl ? parseGitHubRepoUrl(ov.githubUrl) : null;
      const htmlUrl = customGh ? customGh.htmlUrl : proj.live?.htmlUrl || null;
      const downloadUrl = customGh
        ? `${customGh.htmlUrl}/releases`
        : proj.live?.downloadUrl || htmlUrl || null;

      return {
        ...proj,
        effectiveVideo,
        hasLocalBlob: Boolean(blobUrl),
        effectiveStatus,
        effectiveHtmlUrl: htmlUrl,
        effectiveDownloadUrl: downloadUrl,
        effectiveOwner: customGh ? customGh.owner : proj.owner,
        effectiveRepo: customGh ? customGh.repo : proj.repo,
      };
    });
  }

  /**
   * Builds the authentic media slide list for a project:
   * - Optional user-assigned video (YouTube / MP4 / local file) as Slide 0
   * - Followed by all real verified project captures & GIFs from project.media
   */
  function getProjectSlides(project) {
    const slides = [];
    const mediaVid = parseMediaSource(project.effectiveVideo);
    if (mediaVid) {
      slides.push({
        type: mediaVid.kind, // 'youtube' | 'video'
        media: mediaVid,
        thumb: mediaVid.thumbUrl || '',
        tag: t('videoTag'),
        badge: 'VID',
        caption: { es: t('videoCaption'), en: t('videoCaption') },
      });
    }

    const rawList = Array.isArray(project.media) ? project.media : [];
    for (const item of rawList) {
      const src = safeAssetSrc(item.src);
      if (!src) continue;
      slides.push({
        type: item.kind === 'gif' ? 'gif' : 'image',
        src,
        thumb: src,
        tag: item.tag || (item.kind === 'gif' ? t('gifTag') : t('shotTag')),
        badge: item.kind === 'gif' ? 'GIF' : '',
        caption: item.caption || { es: project.name, en: project.name },
      });
    }
    return slides;
  }

  function renderSlideIntoContainer(container, slide, projectName, opts = {}) {
    container.innerHTML = '';
    if (!slide) return;

    if (slide.type === 'youtube' && slide.media) {
      const iframe = document.createElement('iframe');
      iframe.className = 'stage-iframe-el';
      iframe.src = slide.media.embedUrl;
      iframe.title = `${projectName} video`;
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      container.appendChild(iframe);
      if (!opts.interactiveControls) {
        const shield = document.createElement('div');
        shield.className = 'stage-video-click-shield';
        container.appendChild(shield);
      }
      return;
    }

    if (slide.type === 'video' && slide.media) {
      const video = document.createElement('video');
      video.className = 'stage-video-el';
      video.src = slide.media.src;
      video.playsInline = true;
      video.loop = true;
      video.muted = !opts.interactiveControls;
      video.autoplay = true;
      video.controls = Boolean(opts.interactiveControls);
      container.appendChild(video);
      video.play().catch(() => {});
      return;
    }

    const img = document.createElement('img');
    img.className = 'stage-media-img';
    img.src = slide.src;
    img.alt = `${projectName} — ${pickLoc(slide.caption)}`;
    img.decoding = 'async';
    if (!opts.eager) img.loading = 'lazy';
    container.appendChild(img);
  }

  /* ==========================================================================
     THEME, VIEW & I18N
     ========================================================================== */
  function applyStaticI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      if (key) el.innerHTML = t(key);
    });
    els.btnLangEs.classList.toggle('is-active', state.lang === 'es');
    els.btnLangEs.setAttribute('aria-pressed', String(state.lang === 'es'));
    els.btnLangEn.classList.toggle('is-active', state.lang === 'en');
    els.btnLangEn.setAttribute('aria-pressed', String(state.lang === 'en'));
  }

  function applyTheme(nextTheme) {
    state.theme = nextTheme === 'ink' ? 'ink' : 'paper';
    document.documentElement.setAttribute('data-theme', state.theme);
    try { window.localStorage.setItem(STORAGE_KEYS.theme, state.theme); } catch {}
    if (els.metaThemeColor) {
      els.metaThemeColor.setAttribute('content', state.theme === 'ink' ? '#0E0E0D' : '#F5F3EE');
    }
    els.btnThemePaper.classList.toggle('is-active', state.theme === 'paper');
    els.btnThemePaper.setAttribute('aria-pressed', String(state.theme === 'paper'));
    els.btnThemeInk.classList.toggle('is-active', state.theme === 'ink');
    els.btnThemeInk.setAttribute('aria-pressed', String(state.theme === 'ink'));
  }

  function applyView(nextView) {
    state.view = nextView === 'index' || nextView === 'about' ? nextView : 'gallery';
    try { window.localStorage.setItem(STORAGE_KEYS.view, state.view); } catch {}
    const isGallery = state.view === 'gallery';
    const isIndex = state.view === 'index';
    const isAbout = state.view === 'about';

    els.catalogSection.classList.toggle('is-hidden', isAbout);
    els.aboutView.classList.toggle('is-hidden', !isAbout);
    els.galleryView.classList.toggle('is-hidden', !isGallery);
    els.indexView.classList.toggle('is-hidden', !isIndex);

    els.btnViewGallery.classList.toggle('is-active', isGallery);
    els.btnViewGallery.setAttribute('aria-pressed', String(isGallery));
    els.btnViewIndex.classList.toggle('is-active', isIndex);
    els.btnViewIndex.setAttribute('aria-pressed', String(isIndex));
    els.btnViewAbout.classList.toggle('is-active', isAbout);
    els.btnViewAbout.setAttribute('aria-pressed', String(isAbout));

    if (!isIndex) hideCursorPreview();
    if (!isAbout) {
      els.catalogViewHeading.textContent = t(isGallery ? 'catalog.galleryTitle' : 'catalog.indexTitle');
      els.catalogHint.textContent = t(isGallery ? 'catalog.galleryHint' : 'catalog.indexHint');
      renderCatalog();
    }
  }

  /* ==========================================================================
     HERO SUMMARY & SYNC INDICATOR
     ========================================================================== */
  function renderHeroSummary(statusNote = '') {
    const projects = getEffectiveProjects();
    const flagship = projects.find((p) => p.featured) || projects[0];
    const liveCount = projects.filter((p) => p.effectiveStatus === 'live' && p.effectiveHtmlUrl).length;
    const localCount = projects.length - liveCount;
    const totalStars = projects.reduce((sum, p) => sum + (typeof p.live?.stars === 'number' ? p.live.stars : 0), 0);

    const paddedCount = String(projects.length).padStart(2, '0');
    els.heroCountLabel.textContent = `${paddedCount} ${t('toolsForObs')}`;

    const flagVer = flagship?.live?.version || 'v3.1.5';
    els.ledgerFlagship.textContent = `${flagship?.name || 'FGC Open Scorebars'} · ${flagVer}`;
    els.ledgerRepos.textContent = `${liveCount} LIVE / ${localCount} LOCAL`;
    els.ledgerStars.textContent = totalStars > 0 ? `★ ${totalStars}` : '★ —';

    const relTime = formatRelativeTime(state.data?.generatedAt);
    const suffix = statusNote ? ` · ${statusNote}` : '';
    els.syncStatusText.textContent = `${t('syncedPrefix')} · ${relTime} · ${flagVer}${suffix}`;

    const feedCount = (state.data?.activityFeed || []).length;
    els.changelogCountBadge.textContent = String(feedCount);
  }

  /* ==========================================================================
     GALLERY VIEW (REAL IMAGE / GIF STAGES + INTERACTIVE FILMSTRIPS)
     ========================================================================== */
  function renderCatalog() {
    const projects = getEffectiveProjects();
    if (state.view === 'gallery') {
      renderGallery(projects);
    } else {
      renderIndexTable(projects);
    }
  }

  function updateGalleryCardSlide(rowEl, project, slideIndex) {
    const slides = getProjectSlides(project);
    if (!slides.length) return;
    const clamped = ((slideIndex % slides.length) + slides.length) % slides.length;
    state.activeSlideByProject[project.id] = clamped;
    const activeSlide = slides[clamped];

    const mount = rowEl.querySelector('[data-stage-mount]');
    const figTag = rowEl.querySelector('[data-fig-tag]');
    const capText = rowEl.querySelector('[data-caption-text]');
    const capCount = rowEl.querySelector('[data-caption-count]');

    if (mount) renderSlideIntoContainer(mount, activeSlide, project.name, { interactiveControls: false, eager: true });
    if (figTag) {
      figTag.textContent = `FIG. ${project.index} · ${String(clamped + 1).padStart(2, '0')}/${String(slides.length).padStart(2, '0')} — ${activeSlide.tag}`;
    }
    if (capText) capText.textContent = pickLoc(activeSlide.caption);
    if (capCount) capCount.textContent = `${clamped + 1} / ${slides.length}`;

    rowEl.querySelectorAll('[data-thumb-idx]').forEach((btn) => {
      const idx = Number.parseInt(btn.getAttribute('data-thumb-idx'), 10);
      const isAct = idx === clamped;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
  }

  function renderGallery(projects) {
    const frag = document.createDocumentFragment();

    projects.forEach((p, idx) => {
      const live = p.live || {};
      const isLive = p.effectiveStatus === 'live' && Boolean(p.effectiveHtmlUrl);
      const slides = getProjectSlides(p);
      const curSlideIdx = Math.min(state.activeSlideByProject[p.id] || 0, Math.max(0, slides.length - 1));
      state.activeSlideByProject[p.id] = curSlideIdx;
      const activeSlide = slides[curSlideIdx];

      const row = document.createElement('article');
      row.className = `project-row${idx % 2 === 1 ? ' project-row--reversed' : ''}${p.featured ? ' project-row--flagship' : ''}`;
      row.setAttribute('data-project-id', p.id);

      const formerHtml = p.formerName
        ? `<p class="project-former">${escapeHtml(t('formerPrefix'))} “${escapeHtml(p.formerName)}”</p>`
        : '';

      const metaChips = [];
      if (live.version) metaChips.push(`<span class="meta-chip meta-chip--ver"><strong>${escapeHtml(live.version)}</strong></span>`);
      if (live.pushedAt) metaChips.push(`<span class="meta-chip">${escapeHtml(t('updatedLabel'))} <strong>${escapeHtml(formatShortDate(live.pushedAt))}</strong></span>`);
      if (typeof live.stars === 'number' && live.stars > 0) metaChips.push(`<span class="meta-chip">★ <strong>${escapeHtml(live.stars)}</strong></span>`);

      const metricsHtml = (live.metrics || [])
        .map(
          (m) => `
          <span class="metric-pill">
            <span class="metric-pill-val">${escapeHtml(formatMetricValue(m.value, m.suffix))}</span>
            <span class="metric-pill-lbl">${escapeHtml(pickLoc(m.label))}</span>
          </span>`
        )
        .join('');

      const liveAppHref = safeHttpUrl(p.liveAppUrl);
      const webAppBtnHtml = liveAppHref
        ? `<a class="btn-solid" href="${escapeHtml(liveAppHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('openWebApp'))}</a>`
        : '';

      const downloadBtnHtml = isLive
        ? `<a class="btn-outline" href="${escapeHtml(p.effectiveDownloadUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('downloadGh'))}</a>`
        : `<span class="btn-outline is-disabled" aria-disabled="true">${escapeHtml(t('comingSoonBtn'))}</span>`;

      const filmstripHtml = slides
        .map((sl, sIdx) => {
          const thumbInner = sl.thumb
            ? `<img src="${escapeHtml(sl.thumb)}" alt="${escapeHtml(pickLoc(sl.caption))}" loading="lazy" decoding="async" />`
            : `<span class="filmstrip-video-ph">▶ VID</span>`;
          const badge = sl.badge ? `<span class="filmstrip-badge">${escapeHtml(sl.badge)}</span>` : '';
          return `
            <button type="button" class="filmstrip-thumb${sIdx === curSlideIdx ? ' is-active' : ''}" role="option" aria-selected="${sIdx === curSlideIdx}" data-thumb-project="${escapeHtml(p.id)}" data-thumb-idx="${sIdx}" title="${escapeHtml(pickLoc(sl.caption))}">
              ${thumbInner}
              ${badge}
            </button>`;
        })
        .join('');

      row.innerHTML = `
        <div class="project-stage-col">
          <div class="stage-frame">
            <button type="button" class="stage-open-trigger" data-open-lightbox="${idx}" aria-label="${escapeHtml(t('openBtn'))} ${escapeHtml(p.name)}">
              <div class="stage-chrome-top">
                <span class="stage-fig-tag" data-fig-tag>FIG. ${escapeHtml(p.index)} · ${escapeHtml(String(curSlideIdx + 1).padStart(2, '0'))}/${escapeHtml(String(slides.length).padStart(2, '0'))} — ${escapeHtml(activeSlide?.tag || '')}</span>
                <span class="stage-expand-pill">${escapeHtml(t('expandCue'))}</span>
              </div>
              <div class="stage-mount" data-stage-mount></div>
            </button>
            ${slides.length > 1 ? `
              <button type="button" class="stage-nav-btn stage-nav-btn--prev" data-card-prev="${escapeHtml(p.id)}" aria-label="${escapeHtml(t('prevShot'))}">‹</button>
              <button type="button" class="stage-nav-btn stage-nav-btn--next" data-card-next="${escapeHtml(p.id)}" aria-label="${escapeHtml(t('nextShot'))}">›</button>
            ` : ''}
          </div>

          <div class="stage-caption-bar">
            <span class="stage-caption-text" data-caption-text>${escapeHtml(activeSlide ? pickLoc(activeSlide.caption) : p.name)}</span>
            <span class="stage-caption-count" data-caption-count>${curSlideIdx + 1} / ${slides.length}</span>
          </div>

          <div class="filmstrip" role="listbox" aria-label="${escapeHtml(p.name)} — galería real">
            ${filmstripHtml}
          </div>
        </div>

        <div class="project-info-col">
          <div class="project-eyebrow">
            <span class="proj-idx-num">${escapeHtml(p.index)}</span>
            ${p.featured ? `<span class="status-pill status-pill--flagship">${escapeHtml(t('flagship'))}</span>` : ''}
            <span class="status-pill ${isLive ? 'status-pill--live' : 'status-pill--local'}">${escapeHtml(isLive ? t('statusLive') : t('statusLocal'))}</span>
          </div>

          <h3 class="project-name">${escapeHtml(p.name)}</h3>
          ${formerHtml}
          <p class="project-category">${escapeHtml(pickLoc(p.category))}</p>
          <p class="project-desc">${escapeHtml(pickLoc(p.description))}</p>

          <div class="project-meta-strip">${metaChips.join('')}</div>
          ${metricsHtml ? `<div class="metrics-pills">${metricsHtml}</div>` : ''}

          <div class="project-actions">
            ${webAppBtnHtml}
            <button type="button" class="${webAppBtnHtml ? 'btn-outline' : 'btn-solid'}" data-open-lightbox="${idx}">${escapeHtml(t('openBtn'))} (${slides.length})</button>
            ${downloadBtnHtml}
            <button type="button" class="btn-ghost" data-open-changelog="${escapeHtml(p.id)}">${escapeHtml(t('changesBtn'))}</button>
          </div>
        </div>
      `;

      const mountTarget = row.querySelector('[data-stage-mount]');
      renderSlideIntoContainer(mountTarget, activeSlide, p.name, { interactiveControls: false, eager: idx < 2 });

      frag.appendChild(row);
    });

    els.galleryView.innerHTML = '';
    els.galleryView.appendChild(frag);
  }

  /* ==========================================================================
     INDEX VIEW (SWISS TABLE + FLOATING REAL MEDIA CURSOR PREVIEW)
     ========================================================================== */
  function renderIndexTable(projects) {
    const frag = document.createDocumentFragment();

    projects.forEach((p, idx) => {
      const live = p.live || {};
      const isLive = p.effectiveStatus === 'live' && Boolean(p.effectiveHtmlUrl);
      const tr = document.createElement('tr');
      tr.setAttribute('data-index-row', String(idx));
      tr.setAttribute('data-project-id', p.id);
      tr.tabIndex = 0;

      const liveAppHref = safeHttpUrl(p.liveAppUrl);
      const webAppCell = liveAppHref
        ? `<a class="td-gh-link" href="${escapeHtml(liveAppHref)}" target="_blank" rel="noopener noreferrer" data-stop-row>${escapeHtml(t('openWebShort'))}</a>`
        : `<span class="mono-muted">${escapeHtml(t('desktopAppLabel'))}</span>`;

      const ghCell = isLive
        ? `<a class="td-gh-link" href="${escapeHtml(p.effectiveHtmlUrl)}" target="_blank" rel="noopener noreferrer" data-stop-row>${escapeHtml(t('openGh'))}</a>`
        : `<span class="mono-muted">${escapeHtml(t('githubPending'))}</span>`;

      tr.innerHTML = `
        <td class="td-idx">${escapeHtml(p.index)}</td>
        <td>
          <span class="td-name-main">
            ${escapeHtml(p.name)}
            ${p.featured ? `<span class="mono-tag mono-tag--acid">${escapeHtml(t('flagship'))}</span>` : ''}
          </span>
          ${p.formerName ? `<span class="td-name-former">${escapeHtml(t('formerPrefix'))} ${escapeHtml(p.formerName)}</span>` : ''}
        </td>
        <td class="td-mono">${escapeHtml(pickLoc(p.category))}</td>
        <td class="td-mono"><strong>${escapeHtml(live.version || '—')}</strong></td>
        <td class="td-mono">${escapeHtml(live.pushedAt ? formatShortDate(live.pushedAt) : t('localNoPush'))}</td>
        <td>${webAppCell}</td>
        <td>
          <span class="status-pill ${isLive ? 'status-pill--live' : 'status-pill--local'}">${escapeHtml(isLive ? 'LIVE' : 'LOCAL')}</span>
        </td>
        <td>${ghCell}</td>
      `;

      tr.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-row]')) return;
        openLightbox(idx, state.activeSlideByProject[p.id] || 0);
      });
      tr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(idx, state.activeSlideByProject[p.id] || 0);
        }
      });

      tr.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        showCursorPreview(p, e.clientX, e.clientY);
      });
      tr.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        updateCursorTarget(e.clientX, e.clientY);
      });
      tr.addEventListener('pointerleave', () => {
        hideCursorPreview();
      });

      frag.appendChild(tr);
    });

    els.indexTableBody.innerHTML = '';
    els.indexTableBody.appendChild(frag);
  }

  /* ==========================================================================
     SMOOTH FLOATING CURSOR PREVIEW (REAL PROJECT CAPTURE)
     ========================================================================== */
  const cursorAnim = {
    active: false,
    x: -999,
    y: -999,
    tx: -999,
    ty: -999,
    rafId: null,
  };

  function isDesktopPointer() {
    return window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  function clampPreviewCoords(cx, cy) {
    const cardW = 330;
    const cardH = 246;
    const offset = 22;
    let nx = cx + offset;
    let ny = cy - cardH * 0.42;
    if (nx + cardW > window.innerWidth - 14) {
      nx = cx - cardW - offset;
    }
    nx = Math.max(12, nx);
    ny = Math.max(70, Math.min(window.innerHeight - cardH - 14, ny));
    return [nx, ny];
  }

  function updateCursorTarget(cx, cy) {
    const [nx, ny] = clampPreviewCoords(cx, cy);
    cursorAnim.tx = nx;
    cursorAnim.ty = ny;
  }

  function tickCursorPreview() {
    if (!cursorAnim.active) {
      cursorAnim.rafId = null;
      return;
    }
    cursorAnim.x += (cursorAnim.tx - cursorAnim.x) * 0.18;
    cursorAnim.y += (cursorAnim.ty - cursorAnim.y) * 0.18;
    els.cursorPreview.style.transform = `translate3d(${cursorAnim.x.toFixed(1)}px, ${cursorAnim.y.toFixed(1)}px, 0) scale(1)`;
    cursorAnim.rafId = window.requestAnimationFrame(tickCursorPreview);
  }

  function showCursorPreview(project, cx, cy) {
    if (!isDesktopPointer() || state.view !== 'index') return;
    const [nx, ny] = clampPreviewCoords(cx, cy);
    if (!cursorAnim.active) {
      cursorAnim.x = nx;
      cursorAnim.y = ny;
    }
    cursorAnim.tx = nx;
    cursorAnim.ty = ny;
    cursorAnim.active = true;

    if (state.cursorHoveredId !== project.id) {
      state.cursorHoveredId = project.id;
      const slides = getProjectSlides(project);
      const firstVisual = slides.find((s) => s.thumb || s.src) || slides[0];
      els.cursorPreviewIdx.textContent = project.index;
      els.cursorPreviewName.textContent = project.name;
      els.cursorPreviewVer.textContent = `${slides.length} · ${project.live?.version || 'LOCAL'}`;
      els.cursorPreviewStage.innerHTML = '';
      if (firstVisual && (firstVisual.src || firstVisual.thumb)) {
        const img = document.createElement('img');
        img.src = firstVisual.src || firstVisual.thumb;
        img.alt = project.name;
        els.cursorPreviewStage.appendChild(img);
      }
    }

    els.cursorPreview.classList.add('is-visible');
    if (!cursorAnim.rafId) {
      cursorAnim.rafId = window.requestAnimationFrame(tickCursorPreview);
    }
  }

  function hideCursorPreview() {
    cursorAnim.active = false;
    els.cursorPreview.classList.remove('is-visible');
    if (cursorAnim.rafId) {
      window.cancelAnimationFrame(cursorAnim.rafId);
      cursorAnim.rafId = null;
    }
    state.cursorHoveredId = null;
  }

  /* ==========================================================================
     CINEMA LIGHTBOX (FULL REAL SHOWCASE VIEWER)
     ========================================================================== */
  function openLightbox(projectIdx, slideIdx = 0) {
    const projects = getEffectiveProjects();
    if (!projects.length) return;
    hideCursorPreview();
    state.lightboxIndex = ((projectIdx % projects.length) + projects.length) % projects.length;
    const p = projects[state.lightboxIndex];
    const slides = getProjectSlides(p);
    state.lightboxSlideIndex = Math.max(0, Math.min(slideIdx, Math.max(0, slides.length - 1)));
    state.lightboxForceTrailer = false;
    renderLightbox();
    els.lightboxModal.classList.remove('is-hidden');
    document.body.classList.add('has-modal');
    els.btnLbClose.focus();
  }

  function closeLightbox() {
    els.lightboxStage.innerHTML = '';
    els.lightboxModal.classList.add('is-hidden');
    state.lightboxIndex = -1;
    syncBodyModalLock();
  }

  function stepLightboxSlide(delta) {
    const projects = getEffectiveProjects();
    const p = projects[state.lightboxIndex];
    if (!p) return;
    const slides = getProjectSlides(p);
    if (!slides.length) return;
    state.lightboxForceTrailer = false;
    state.lightboxSlideIndex = ((state.lightboxSlideIndex + delta) % slides.length + slides.length) % slides.length;
    renderLightboxMediaOnly(p, slides);
  }

  function renderLightboxMediaOnly(p, slides) {
    const suggestedTrailer = p.live?.suggestedVideoUrl || p.suggestedVideoUrl || '';

    if (state.lightboxForceTrailer && suggestedTrailer) {
      const trailerMedia = parseMediaSource(suggestedTrailer);
      renderSlideIntoContainer(
        els.lightboxStage,
        { type: trailerMedia.kind, media: trailerMedia },
        p.name,
        { interactiveControls: true, eager: true }
      );
      els.lbSlideTag.textContent = 'YOUTUBE';
      els.lbSlideCaption.textContent = t('trailerCaption');
      els.lbSlideCounter.textContent = 'TRAILER';
    } else {
      const activeSlide = slides[state.lightboxSlideIndex] || slides[0];
      renderSlideIntoContainer(els.lightboxStage, activeSlide, p.name, {
        interactiveControls: true,
        eager: true,
      });
      els.lbSlideTag.textContent = activeSlide?.tag || t('shotTag');
      els.lbSlideCaption.textContent = activeSlide ? pickLoc(activeSlide.caption) : '';
      els.lbSlideCounter.textContent = `${state.lightboxSlideIndex + 1} / ${slides.length}`;
    }

    els.lbFilmstrip.querySelectorAll('[data-lb-thumb]').forEach((btn) => {
      const idx = Number.parseInt(btn.getAttribute('data-lb-thumb'), 10);
      const isAct = !state.lightboxForceTrailer && idx === state.lightboxSlideIndex;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
      if (isAct) btn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    });
  }

  function renderLightbox() {
    const projects = getEffectiveProjects();
    const p = projects[state.lightboxIndex];
    if (!p) return;

    const live = p.live || {};
    const isLive = p.effectiveStatus === 'live' && Boolean(p.effectiveHtmlUrl);
    const slides = getProjectSlides(p);
    const suggestedTrailer = live.suggestedVideoUrl || p.suggestedVideoUrl || '';

    els.lightboxIndex.textContent = p.index;
    els.lightboxTitle.textContent = p.name;
    els.lightboxFormer.textContent = p.formerName ? `${t('formerPrefix')} ${p.formerName}` : '';
    els.lbCounter.textContent = `${state.lightboxIndex + 1} / ${projects.length}`;

    // Build lightbox filmstrip
    els.lbFilmstrip.innerHTML = slides
      .map((sl, sIdx) => {
        const thumbInner = sl.thumb
          ? `<img src="${escapeHtml(sl.thumb)}" alt="${escapeHtml(pickLoc(sl.caption))}" loading="lazy" decoding="async" />`
          : `<span class="filmstrip-video-ph">▶ VID</span>`;
        const badge = sl.badge ? `<span class="filmstrip-badge">${escapeHtml(sl.badge)}</span>` : '';
        return `
          <button type="button" class="filmstrip-thumb${!state.lightboxForceTrailer && sIdx === state.lightboxSlideIndex ? ' is-active' : ''}" role="option" aria-selected="${sIdx === state.lightboxSlideIndex}" data-lb-thumb="${sIdx}" title="${escapeHtml(pickLoc(sl.caption))}">
            ${thumbInner}
            ${badge}
          </button>`;
      })
      .join('');

    renderLightboxMediaOnly(p, slides);

    // Metrics & live meta
    const pills = [];
    if (live.version) pills.push({ val: live.version, lbl: 'VER' });
    if (typeof live.stars === 'number' && live.stars > 0) pills.push({ val: `★ ${live.stars}`, lbl: 'STARS' });
    (live.metrics || []).forEach((m) => {
      pills.push({ val: formatMetricValue(m.value, m.suffix), lbl: pickLoc(m.label) });
    });

    els.lightboxMetrics.innerHTML = pills
      .map(
        (item) => `
        <span class="metric-pill">
          <span class="metric-pill-val">${escapeHtml(item.val)}</span>
          <span class="metric-pill-lbl">${escapeHtml(item.lbl)}</span>
        </span>`
      )
      .join('');

    els.lightboxDesc.textContent = pickLoc(p.description);
    els.lightboxHighlights.innerHTML = (pickLoc(p.highlights) || [])
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join('');

    // Latest release / activity box
    const rel = live.latestRelease;
    if (rel && rel.name) {
      els.lightboxReleaseBox.innerHTML = `
        <div class="lb-release-head">${escapeHtml(t('latestRelease'))} · ${escapeHtml(formatShortDate(rel.publishedAt))}</div>
        <div class="lb-release-title">${escapeHtml(rel.name)}</div>
        <p class="lb-release-notes">${escapeHtml(rel.notes || live.lastCommit?.message || '')}</p>
      `;
    } else {
      els.lightboxReleaseBox.innerHTML = `
        <div class="lb-release-head">${escapeHtml(t('latestActivity'))}</div>
        <div class="lb-release-title">${escapeHtml(live.version || 'Local Build')}</div>
        <p class="lb-release-notes">${escapeHtml(t('localReleaseFallback'))}</p>
      `;
    }

    // Sidebar actions
    const actionsHtml = [];
    const liveAppHref = safeHttpUrl(p.liveAppUrl);
    if (liveAppHref) {
      actionsHtml.push(
        `<a class="btn-solid" href="${escapeHtml(liveAppHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('openWebApp'))}</a>`
      );
    }
    if (isLive) {
      actionsHtml.push(
        `<a class="${liveAppHref ? 'btn-outline' : 'btn-solid'}" href="${escapeHtml(p.effectiveDownloadUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('downloadGh'))}</a>`
      );
    } else {
      actionsHtml.push(
        `<span class="btn-outline is-disabled" aria-disabled="true">${escapeHtml(t('comingSoonBtn'))}</span>`
      );
    }
    if (suggestedTrailer && !p.effectiveVideo) {
      actionsHtml.push(
        `<button type="button" class="btn-outline" id="btnLbToggleTrailer">${escapeHtml(state.lightboxForceTrailer ? t('backToGallery') : t('watchTrailer'))}</button>`
      );
    }
    actionsHtml.push(
      `<button type="button" class="btn-outline" data-lb-changelog="${escapeHtml(p.id)}">${escapeHtml(t('changesBtn'))}</button>`
    );

    els.lightboxActions.innerHTML = actionsHtml.join('');

    const toggleTrailerBtn = document.getElementById('btnLbToggleTrailer');
    if (toggleTrailerBtn) {
      toggleTrailerBtn.addEventListener('click', () => {
        state.lightboxForceTrailer = !state.lightboxForceTrailer;
        renderLightbox();
      });
    }
    const lbChgBtn = els.lightboxActions.querySelector('[data-lb-changelog]');
    if (lbChgBtn) {
      lbChgBtn.addEventListener('click', () => {
        const pid = lbChgBtn.getAttribute('data-lb-changelog');
        closeLightbox();
        openChangelog(pid);
      });
    }
  }

  /* ==========================================================================
     CHANGELOG DRAWER (CHRONOLOGICAL LIVE FEED)
     ========================================================================== */
  function openChangelog(filterProjectId = 'all') {
    hideCursorPreview();
    state.changelogFilter = filterProjectId || 'all';
    renderChangelog();
    els.changelogDrawer.classList.remove('is-hidden');
    document.body.classList.add('has-modal');
    els.btnCloseChangelog.focus();
  }

  function closeChangelog() {
    els.changelogDrawer.classList.add('is-hidden');
    syncBodyModalLock();
  }

  function renderChangelog() {
    const projects = getEffectiveProjects();
    const filterItems = [{ id: 'all', label: t('allProjects') }, ...projects.map((p) => ({ id: p.id, label: `${p.index} ${p.name}` }))];

    els.changelogFilters.innerHTML = filterItems
      .map(
        (f) => `
        <button type="button" class="filter-chip${state.changelogFilter === f.id ? ' is-active' : ''}" role="tab" aria-selected="${state.changelogFilter === f.id}" data-chg-filter="${escapeHtml(f.id)}">
          ${escapeHtml(f.label)}
        </button>`
      )
      .join('');

    const feed = (state.data?.activityFeed || []).filter(
      (item) => state.changelogFilter === 'all' || item.projectId === state.changelogFilter
    );

    if (!feed.length) {
      els.changelogList.innerHTML = `<div class="changelog-empty">${escapeHtml(t('emptyChangelog'))}</div>`;
      return;
    }

    els.changelogList.innerHTML = feed
      .map((item) => {
        const isRel = item.type === 'release';
        const badgeCls = isRel ? 'mono-tag mono-tag--acid' : 'mono-tag';
        const badgeTxt = isRel ? `${t('releaseBadge')} ${item.tag || ''}` : `${t('commitBadge')} ${item.sha || ''}`;
        const safeLink = safeHttpUrl(item.url);

        return `
          <article class="changelog-item">
            <div class="changelog-item-top">
              <div class="changelog-badges">
                <span class="${badgeCls}">${escapeHtml(badgeTxt.trim())}</span>
                <span class="mono-muted">${escapeHtml(item.projectIndex || '')} · ${escapeHtml(item.projectName || '')}</span>
              </div>
              <span class="changelog-date">${escapeHtml(formatShortDate(item.date))}</span>
            </div>
            <h3 class="changelog-item-title">${escapeHtml(item.title)}</h3>
            ${item.summary ? `<p class="changelog-item-summary">${escapeHtml(item.summary)}</p>` : ''}
            ${safeLink ? `<a class="changelog-item-link" href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('viewOnGithub'))}</a>` : ''}
          </article>
        `;
      })
      .join('');
  }

  function syncBodyModalLock() {
    const anyOpen =
      !els.lightboxModal.classList.contains('is-hidden') ||
      !els.changelogDrawer.classList.contains('is-hidden');
    document.body.classList.toggle('has-modal', anyOpen);
  }

  /* ==========================================================================
     OPTIONAL LIGHT CLIENT-SIDE GITHUB REFRESH (15-MIN CACHE, GRACEFUL 403)
     ========================================================================== */
  async function refreshFromGitHubPublicApi(manual = false) {
    const cached = loadStorageJson(STORAGE_KEYS.ghCache, null);
    if (cached && cached.fetchedAt && Date.now() - cached.fetchedAt < GH_CACHE_TTL_MS) {
      applyClientGhPatch(cached.repos);
      if (manual) renderHeroSummary(t('refreshCached'));
      return;
    }

    const projects = getEffectiveProjects().filter((p) => p.effectiveOwner && p.effectiveRepo && p.effectiveStatus === 'live');
    if (!projects.length) return;

    els.btnRefreshLive.classList.add('is-spinning');
    try {
      const patch = {};
      let okCount = 0;

      for (const p of projects) {
        const slug = `${p.effectiveOwner}/${p.effectiveRepo}`;
        const res = await fetch(`https://api.github.com/repos/${slug}`, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!res.ok) continue;
        const repoData = await res.json();
        patch[p.id] = {
          stars: repoData.stargazers_count,
          forks: repoData.forks_count,
          openIssues: repoData.open_issues_count,
          pushedAt: repoData.pushed_at,
          license: repoData.license?.spdx_id && repoData.license.spdx_id !== 'NOASSERTION' ? repoData.license.spdx_id : null,
        };
        okCount++;
      }

      if (okCount > 0) {
        saveStorageJson(STORAGE_KEYS.ghCache, { fetchedAt: Date.now(), repos: patch });
        applyClientGhPatch(patch);
        renderHeroSummary(manual ? t('refreshDone') : '');
        renderCatalog();
      } else if (manual) {
        renderHeroSummary(t('refreshFallback'));
      }
    } catch {
      if (manual) renderHeroSummary(t('refreshFallback'));
    } finally {
      els.btnRefreshLive.classList.remove('is-spinning');
    }
  }

  function applyClientGhPatch(patch) {
    if (!patch || !state.data?.projects) return;
    for (const p of state.data.projects) {
      const delta = patch[p.id];
      if (!delta || !p.live) continue;
      if (typeof delta.stars === 'number') p.live.stars = delta.stars;
      if (typeof delta.forks === 'number') p.live.forks = delta.forks;
      if (typeof delta.openIssues === 'number') p.live.openIssues = delta.openIssues;
      if (delta.pushedAt) p.live.pushedAt = delta.pushedAt;
      if (delta.license) p.live.license = delta.license;
    }
  }

  /* ==========================================================================
     EVENT BINDINGS
     ========================================================================== */
  function bindEvents() {
    els.btnViewGallery.addEventListener('click', () => applyView('gallery'));
    els.btnViewIndex.addEventListener('click', () => applyView('index'));
    els.btnViewAbout.addEventListener('click', () => applyView('about'));

    if (els.btnHeroCatalog) {
      els.btnHeroCatalog.addEventListener('click', () => {
        if (state.view === 'about') applyView('gallery');
        els.catalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    if (els.btnHeroAbout) {
      els.btnHeroAbout.addEventListener('click', () => {
        applyView('about');
        els.aboutView.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    if (els.btnFooterAbout) {
      els.btnFooterAbout.addEventListener('click', () => {
        applyView('about');
        els.aboutView.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    if (els.btnAboutBackToGallery) {
      els.btnAboutBackToGallery.addEventListener('click', () => {
        applyView('gallery');
        els.catalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    els.btnThemePaper.addEventListener('click', () => applyTheme('paper'));
    els.btnThemeInk.addEventListener('click', () => applyTheme('ink'));

    const setLang = (lang) => {
      state.lang = lang === 'en' ? 'en' : 'es';
      try { window.localStorage.setItem(STORAGE_KEYS.lang, state.lang); } catch {}
      applyStaticI18n();
      renderHeroSummary();
      renderCatalog();
      if (state.lightboxIndex >= 0) renderLightbox();
      if (!els.changelogDrawer.classList.contains('is-hidden')) renderChangelog();
    };
    els.btnLangEs.addEventListener('click', () => setLang('es'));
    els.btnLangEn.addEventListener('click', () => setLang('en'));

    els.btnRefreshLive.addEventListener('click', () => refreshFromGitHubPublicApi(true));

    // Delegated clicks inside Gallery (open lightbox, slide prev/next, filmstrip thumbnails, changelog)
    els.galleryView.addEventListener('click', (e) => {
      const prevBtn = e.target.closest('[data-card-prev]');
      if (prevBtn) {
        const pid = prevBtn.getAttribute('data-card-prev');
        const proj = getEffectiveProjects().find((x) => x.id === pid);
        const row = prevBtn.closest('.project-row');
        if (proj && row) updateGalleryCardSlide(row, proj, (state.activeSlideByProject[pid] || 0) - 1);
        return;
      }

      const nextBtn = e.target.closest('[data-card-next]');
      if (nextBtn) {
        const pid = nextBtn.getAttribute('data-card-next');
        const proj = getEffectiveProjects().find((x) => x.id === pid);
        const row = nextBtn.closest('.project-row');
        if (proj && row) updateGalleryCardSlide(row, proj, (state.activeSlideByProject[pid] || 0) + 1);
        return;
      }

      const thumbBtn = e.target.closest('[data-thumb-idx]');
      if (thumbBtn) {
        const pid = thumbBtn.getAttribute('data-thumb-project');
        const sIdx = Number.parseInt(thumbBtn.getAttribute('data-thumb-idx'), 10);
        const proj = getEffectiveProjects().find((x) => x.id === pid);
        const row = thumbBtn.closest('.project-row');
        if (proj && row && Number.isFinite(sIdx)) updateGalleryCardSlide(row, proj, sIdx);
        return;
      }

      const openBtn = e.target.closest('[data-open-lightbox]');
      if (openBtn) {
        const idx = Number.parseInt(openBtn.getAttribute('data-open-lightbox'), 10);
        const projects = getEffectiveProjects();
        if (Number.isFinite(idx) && projects[idx]) {
          openLightbox(idx, state.activeSlideByProject[projects[idx].id] || 0);
        }
        return;
      }

      const chgBtn = e.target.closest('[data-open-changelog]');
      if (chgBtn) {
        openChangelog(chgBtn.getAttribute('data-open-changelog'));
      }
    });

    // Lightbox controls (Projects + Slides + Filmstrip)
    els.btnLbPrev.addEventListener('click', () => openLightbox(state.lightboxIndex - 1, 0));
    els.btnLbNext.addEventListener('click', () => openLightbox(state.lightboxIndex + 1, 0));
    els.btnLbSlidePrev.addEventListener('click', () => stepLightboxSlide(-1));
    els.btnLbSlideNext.addEventListener('click', () => stepLightboxSlide(1));
    els.lbFilmstrip.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lb-thumb]');
      if (!btn) return;
      const sIdx = Number.parseInt(btn.getAttribute('data-lb-thumb'), 10);
      const p = getEffectiveProjects()[state.lightboxIndex];
      if (!p || !Number.isFinite(sIdx)) return;
      state.lightboxForceTrailer = false;
      state.lightboxSlideIndex = sIdx;
      renderLightboxMediaOnly(p, getProjectSlides(p));
    });
    els.btnLbClose.addEventListener('click', closeLightbox);
    els.lightboxModal.addEventListener('click', (e) => {
      if (e.target === els.lightboxModal) closeLightbox();
    });

    // Changelog controls
    els.btnOpenChangelog.addEventListener('click', () => openChangelog('all'));
    els.btnFooterChangelog.addEventListener('click', () => openChangelog('all'));
    els.btnCloseChangelog.addEventListener('click', closeChangelog);
    els.changelogDrawer.addEventListener('click', (e) => {
      if (e.target === els.changelogDrawer) closeChangelog();
    });
    els.changelogFilters.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-chg-filter]');
      if (!chip) return;
      state.changelogFilter = chip.getAttribute('data-chg-filter') || 'all';
      renderChangelog();
    });

    // Global Keyboard shortcuts (Esc / Left / Right / Shift+Left / Shift+Right)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.lightboxModal.classList.contains('is-hidden')) { closeLightbox(); return; }
        if (!els.changelogDrawer.classList.contains('is-hidden')) { closeChangelog(); return; }
      }
      if (!els.lightboxModal.classList.contains('is-hidden')) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (e.shiftKey) openLightbox(state.lightboxIndex - 1, 0);
          else stepLightboxSlide(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (e.shiftKey) openLightbox(state.lightboxIndex + 1, 0);
          else stepLightboxSlide(1);
        }
      }
    });
  }

  /* ==========================================================================
     BOOTSTRAP
     ========================================================================== */
  async function boot() {
    applyTheme(state.theme);
    applyStaticI18n();
    bindEvents();

    if (window.__N5K_PORTFOLIO_FALLBACK__) {
      state.data = JSON.parse(JSON.stringify(window.__N5K_PORTFOLIO_FALLBACK__));
      const cached = loadStorageJson(STORAGE_KEYS.ghCache, null);
      if (cached && cached.fetchedAt && Date.now() - cached.fetchedAt < GH_CACHE_TTL_MS) {
        applyClientGhPatch(cached.repos);
      }
      renderHeroSummary();
      applyView(state.view);
    }

    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      try {
        const res = await fetch('./data/portfolio-live.json', { cache: 'no-cache' });
        if (res.ok) {
          const fresh = await res.json();
          if (fresh && Array.isArray(fresh.projects)) {
            state.data = fresh;
            const cached = loadStorageJson(STORAGE_KEYS.ghCache, null);
            if (cached && cached.fetchedAt && Date.now() - cached.fetchedAt < GH_CACHE_TTL_MS) {
              applyClientGhPatch(cached.repos);
            }
            renderHeroSummary();
            applyView(state.view);
          }
        }
      } catch {
        /* fallback already rendered cleanly */
      }
    } else if (!state.data) {
      renderHeroSummary(t('refreshFallback'));
      applyView(state.view);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
