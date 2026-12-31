/* =====================================================================
   Studio JL Beauty & Co. — interações da página inicial
   Menu móvel, galeria com filtros combinados e busca, favoritas,
   histórico da sessão, modal de fotos acessível, montador de mensagem,
   FAQ com busca, checklist de preparo, ajustes de leitura, CTA fixo no
   celular e rastreamento de eventos (window.dataLayer + CustomEvent).
   ===================================================================== */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const track = (name, detail) => {
    if (typeof window.StudioTrack === 'function') window.StudioTrack(name, detail);
  };

  const normalize = value => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const storage = {
    get(key, fallback, area = 'local') {
      try {
        const raw = (area === 'session' ? sessionStorage : localStorage).getItem(key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch { return fallback; }
    },
    set(key, value, area = 'local') {
      try { (area === 'session' ? sessionStorage : localStorage).setItem(key, JSON.stringify(value)); return true; } catch { return false; }
    },
  };

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const temporary = document.createElement('textarea');
      temporary.value = text;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.append(temporary);
      temporary.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      temporary.remove();
      return copied;
    }
  }

  /* ---------- Aviso flutuante (toast) ---------- */
  let toastNode = null;
  let toastTimer = 0;
  function showToast(text) {
    if (!toastNode) {
      toastNode = document.createElement('div');
      toastNode.className = 'toast';
      toastNode.id = 'toast';
      toastNode.setAttribute('role', 'status');
      toastNode.setAttribute('aria-live', 'polite');
      document.body.append(toastNode);
    }
    toastNode.textContent = text;
    toastNode.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastNode.classList.remove('is-visible'), 3600);
  }

  /* ---------- Ano no rodapé ---------- */
  const year = $('ano');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Menu móvel ---------- */
  const header = document.querySelector('.header-inner');
  const toggle = header?.querySelector('.menu-toggle');
  const menu = $('menu');

  if (header && toggle && menu) {
    const mobile = window.matchMedia('(max-width: 980px)');
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.hidden = mobile.matches && !open;
    }

    function closeMenu(returnFocus) {
      if (!isOpen()) return;
      setOpen(false);
      if (returnFocus) toggle.focus();
    }

    function syncMenu() {
      toggle.hidden = !mobile.matches;
      if (mobile.matches && menu.contains(document.activeElement)) toggle.focus();
      setOpen(false);
    }

    toggle.addEventListener('click', () => {
      const open = !isOpen();
      setOpen(open);
      if (open) menu.querySelector('a')?.focus();
    });

    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', event => {
        if (!isOpen() || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const hash = link.getAttribute('href') || '';
        setOpen(false);
        const section = hash.startsWith('#') ? document.querySelector(hash) : null;
        if (section) {
          section.setAttribute('tabindex', '-1');
          section.focus({ preventScroll: true });
        }
      });
    });

    document.addEventListener('click', event => {
      if (isOpen() && !menu.contains(event.target) && !toggle.contains(event.target)) closeMenu(false);
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen()) closeMenu(true);
    });

    header.addEventListener('focusout', event => {
      if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) closeMenu(false);
    });

    if (typeof mobile.addEventListener === 'function') mobile.addEventListener('change', syncMenu);
    else if (typeof mobile.addListener === 'function') mobile.addListener(syncMenu);

    syncMenu();
    header.dataset.menuReady = '';
  }

  /* ---------- CTA fixo no celular ---------- */
  const mobileBook = document.querySelector('.mobile-book');
  const heroCta = document.querySelector('.hero .cta-row .btn');
  if (mobileBook) {
    if ('IntersectionObserver' in window && heroCta) {
      const observer = new IntersectionObserver(([entry]) => {
        mobileBook.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 74;
      }, { rootMargin: '-74px 0px 0px' });
      observer.observe(heroCta);
    } else {
      mobileBook.hidden = false;
    }
  }

  /* ---------- Galeria: filtros combinados + busca ---------- */
  const lookbook = $('lookbook');
  const galleryStatus = $('gallery-status');
  const galleryCount = $('gallery-count');
  const gallerySearch = $('gallery-search');
  const galleryEmpty = $('gallery-empty');
  const galleryReset = $('gallery-reset');
  const galleryEmptyReset = $('gallery-empty-reset');
  const catButtons = $$('.filter-btn[data-filter]');
  const lengthButtons = $$('.chip-btn[data-length]');
  const occasionButtons = $$('.chip-btn[data-ocasiao]');
  const lookNodes = lookbook ? $$('.look', lookbook) : [];
  const lookItems = lookNodes.map(node => ({
    node,
    ref: node.dataset.ref || '',
    categoria: node.dataset.categoria || '',
    comprimento: node.dataset.comprimento || '',
    ocasiao: node.dataset.ocasiao || '',
    busca: normalize(node.dataset.busca || ''),
    texto: normalize(node.textContent || ''),
  }));
  const lookByRef = new Map(lookItems.map(item => [item.ref, item]));
  const gallery = { categoria: 'todos', comprimento: 'todos', ocasiao: 'todos', busca: '' };

  function lookMatches(item, state) {
    if (state.categoria !== 'todos' && item.categoria !== state.categoria) return false;
    if (state.comprimento !== 'todos' && item.comprimento !== state.comprimento) return false;
    if (state.ocasiao !== 'todos' && item.ocasiao !== state.ocasiao) return false;
    const query = normalize(state.busca).trim();
    if (query) {
      const tokens = query.split(/\s+/).filter(Boolean);
      if (!tokens.every(token => item.busca.includes(token) || item.texto.includes(token))) return false;
    }
    return true;
  }

  function galleryIsFiltered() {
    return gallery.categoria !== 'todos' || gallery.comprimento !== 'todos' || gallery.ocasiao !== 'todos' || gallery.busca.trim() !== '';
  }

  function syncGalleryControls() {
    for (const button of catButtons) button.setAttribute('aria-pressed', String(button.dataset.filter === gallery.categoria));
    for (const button of lengthButtons) {
      const active = button.dataset.length === gallery.comprimento;
      button.setAttribute('aria-pressed', String(active));
      const count = lookItems.filter(item => lookMatches(item, { ...gallery, comprimento: button.dataset.length })).length;
      const badge = button.querySelector('[data-length-count]');
      if (badge) badge.textContent = String(count);
      if (button.dataset.length !== 'todos') button.hidden = count === 0 && !active;
    }
    for (const button of occasionButtons) {
      const active = button.dataset.ocasiao === gallery.ocasiao;
      button.setAttribute('aria-pressed', String(active));
      const count = lookItems.filter(item => lookMatches(item, { ...gallery, ocasiao: button.dataset.ocasiao })).length;
      const badge = button.querySelector('[data-ocasiao-count]');
      if (badge) badge.textContent = String(count);
      if (button.dataset.ocasiao !== 'todos') button.hidden = count === 0 && !active;
    }
    for (const button of catButtons) {
      const value = button.dataset.filter;
      const count = lookItems.filter(item => lookMatches(item, { ...gallery, categoria: value })).length;
      const badge = button.querySelector('[data-count]');
      if (badge) badge.textContent = String(count);
    }
    const filtered = galleryIsFiltered();
    if (galleryReset) galleryReset.hidden = !filtered;
    if (gallerySearch && gallerySearch.value !== gallery.busca) gallerySearch.value = gallery.busca;
  }

  function announceGallery(shown, label) {
    if (!galleryStatus) return;
    if (!galleryIsFiltered()) {
      galleryStatus.textContent = `Mostrando todos os ${shown} trabalhos.`;
      return;
    }
    const partes = [];
    if (gallery.categoria !== 'todos' && label) partes.push(label);
    if (gallery.comprimento !== 'todos') partes.push(`comprimento ${gallery.comprimento === 'medio' ? 'médio' : gallery.comprimento}`);
    if (gallery.ocasiao !== 'todos') partes.push('noivas, formaturas e eventos');
    if (gallery.busca.trim()) partes.push(`busca "${gallery.busca.trim()}"`);
    galleryStatus.textContent = `Mostrando ${shown} ${shown === 1 ? 'trabalho' : 'trabalhos'}${partes.length ? `: ${partes.join(', ')}` : ''}.`;
  }

  function applyGallery({ announce = true, label = '', scroll = true } = {}) {
    if (!lookbook || !lookItems.length) return;
    let shown = 0;
    for (const item of lookItems) {
      const visible = lookMatches(item, gallery);
      item.node.hidden = !visible;
      if (visible) shown += 1;
    }
    syncGalleryControls();
    const filtered = galleryIsFiltered();
    if (galleryCount) galleryCount.textContent = filtered
      ? `${shown} ${shown === 1 ? 'trabalho encontrado' : 'trabalhos encontrados'}`
      : `${shown} ${shown === 1 ? 'trabalho' : 'trabalhos'}`;
    if (galleryEmpty) galleryEmpty.hidden = shown > 0;
    if (scroll && typeof lookbook.scrollTo === 'function') {
      lookbook.scrollTo({ left: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
    if (announce) announceGallery(shown, label);
  }

  function resetGallery() {
    gallery.categoria = 'todos';
    gallery.comprimento = 'todos';
    gallery.ocasiao = 'todos';
    gallery.busca = '';
    applyGallery({ label: '' });
    track('limpar_filtros_galeria');
  }

  if (lookbook && lookItems.length) {
    for (const button of catButtons) {
      button.addEventListener('click', () => {
        gallery.categoria = button.dataset.filter || 'todos';
        const label = (button.firstChild?.textContent || '').trim();
        applyGallery({ label });
        track('filtro_galeria', { tipo: 'estilo', valor: gallery.categoria });
      });
    }
    for (const button of lengthButtons) {
      if (!button.dataset.length) continue;
      button.addEventListener('click', () => {
        gallery.comprimento = button.dataset.length;
        applyGallery();
        track('filtro_galeria', { tipo: 'comprimento', valor: gallery.comprimento });
      });
    }
    for (const button of occasionButtons) {
      if (!button.dataset.ocasiao) continue;
      button.addEventListener('click', () => {
        gallery.ocasiao = button.dataset.ocasiao;
        applyGallery();
        track('filtro_galeria', { tipo: 'ocasiao', valor: gallery.ocasiao });
      });
    }
    let searchTimer = 0;
    gallerySearch?.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        gallery.busca = gallerySearch.value || '';
        applyGallery({ scroll: false });
        if (gallery.busca.trim().length >= 3) track('busca_galeria', { termo: gallery.busca.trim().slice(0, 40) });
      }, 130);
    });
    galleryReset?.addEventListener('click', resetGallery);
    galleryEmptyReset?.addEventListener('click', resetGallery);
    applyGallery({ announce: false, scroll: false });
  }

  /* ---------- Favoritas (até 3) e histórico da sessão ---------- */
  const FAV_KEY = 'studio-jl-favoritos-v1';
  const RECENT_KEY = 'studio-jl-recentes-v1';
  const MAX_FAVS = 3;
  const MAX_RECENT = 4;
  let favoritos = (storage.get(FAV_KEY, []) || []).filter(id => lookByRef.has(id)).slice(0, MAX_FAVS);
  let recentes = (storage.get(RECENT_KEY, [], 'session') || []).filter(id => lookByRef.has(id)).slice(0, MAX_RECENT);

  const favBar = $('favoritos');
  const recentBar = $('recentes');

  function saveFavoritos() {
    storage.set(FAV_KEY, favoritos);
    document.dispatchEvent(new CustomEvent('studio:favoritos', { detail: [...favoritos] }));
  }

  function syncFavButtons() {
    for (const button of $$('[data-fav]')) {
      const active = favoritos.includes(button.dataset.fav);
      button.setAttribute('aria-pressed', String(active));
      if (button.id === 'look-fav') {
        button.classList.toggle('is-active', active);
        const label = button.querySelector('[data-fav-label]');
        if (label) label.textContent = active ? 'Favoritada' : 'Favoritar';
        const nome = button.dataset.nome || button.dataset.fav || '';
        if (active) button.setAttribute('aria-label', `Remover referência das favoritas: ${nome}`);
        else button.setAttribute('aria-label', `Favoritar referência: ${nome}`);
      }
    }
  }

  function renderFavBar() {
    if (!favBar) return;
    favBar.replaceChildren();
    favBar.hidden = favoritos.length === 0;
    if (!favoritos.length) return;
    const inner = document.createElement('div');
    inner.className = 'bar-inner';
    const title = document.createElement('p');
    title.className = 'bar-title';
    const strong = document.createElement('strong');
    strong.textContent = 'Suas favoritas';
    const counter = document.createElement('span');
    counter.className = 'filter-count';
    counter.textContent = `${favoritos.length} de ${MAX_FAVS}`;
    title.append(strong, counter);

    const list = document.createElement('ul');
    list.className = 'bar-list';
    for (const id of favoritos) {
      const item = lookByRef.get(id);
      if (!item) continue;
      const li = document.createElement('li');
      li.className = 'bar-pill';
      const name = document.createElement('span');
      name.textContent = item.node.dataset.nome || 'Referência';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'bar-remove';
      remove.dataset.unfav = id;
      remove.setAttribute('aria-label', `Remover ${name.textContent} das favoritas`);
      remove.textContent = '×';
      remove.addEventListener('click', () => toggleFav(id));
      li.append(name, remove);
      list.append(li);
    }

    const actions = document.createElement('div');
    actions.className = 'bar-actions';
    const use = document.createElement('button');
    use.type = 'button';
    use.className = 'btn btn--sm';
    use.dataset.favSend = '';
    use.textContent = 'Usar na mensagem';
    use.addEventListener('click', () => {
      const api = window.StudioMensagem;
      if (!api || typeof api.selectRefs !== 'function') return;
      api.selectRefs([...favoritos]);
      track('usar_favoritas', { refs: [...favoritos] });
      goToBuilder();
      const fb = $('msg-feedback');
      if (fb) fb.textContent = favoritos.length === 1
        ? 'Foto favoritada adicionada à mensagem. Revise o texto e envie pelo WhatsApp.'
        : 'Fotos favoritadas adicionadas à mensagem. Revise o texto e envie pelo WhatsApp.';
    });
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'builder-clear';
    clear.textContent = 'Limpar favoritas';
    clear.addEventListener('click', () => {
      favoritos = [];
      saveFavoritos();
      syncFavButtons();
      renderFavBar();
      showToast('Favoritas removidas.');
      track('limpar_favoritas');
    });
    actions.append(use, clear);

    inner.append(title, list, actions);
    favBar.append(inner);
  }

  function toggleFav(id) {
    if (!lookByRef.has(id)) return;
    const active = favoritos.includes(id);
    if (active) {
      favoritos = favoritos.filter(item => item !== id);
    } else {
      if (favoritos.length >= MAX_FAVS) {
        showToast(`Você pode favoritar até ${MAX_FAVS} fotos. Remova uma para escolher outra.`);
        return;
      }
      favoritos = [...favoritos, id];
    }
    saveFavoritos();
    syncFavButtons();
    renderFavBar();
    track('favoritar_referencia', { ref: id, ativo: !active });
    if (!active) showToast('Foto adicionada às favoritas.');
  }

  function saveRecentes() {
    storage.set(RECENT_KEY, recentes, 'session');
  }

  function pushRecente(id) {
    if (!lookByRef.has(id)) return;
    recentes = [id, ...recentes.filter(item => item !== id)].slice(0, MAX_RECENT);
    saveRecentes();
    renderRecentBar();
  }

  function renderRecentBar() {
    if (!recentBar) return;
    recentBar.replaceChildren();
    recentBar.hidden = recentes.length === 0;
    if (!recentes.length) return;
    const inner = document.createElement('div');
    inner.className = 'bar-inner bar-inner--recent';
    const title = document.createElement('p');
    title.className = 'bar-title';
    const strong = document.createElement('strong');
    strong.textContent = 'Vistos nesta sessão';
    title.append(strong);
    const list = document.createElement('ul');
    list.className = 'bar-list';
    for (const id of recentes) {
      const item = lookByRef.get(id);
      if (!item) continue;
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'bar-chip';
      button.dataset.openRef = id;
      button.textContent = item.node.dataset.nome || 'Referência';
      button.addEventListener('click', () => openLookByRef(id, true));
      li.append(button);
      list.append(li);
    }
    inner.append(title, list);
    recentBar.append(inner);
  }

  /* ---------- Modal de fotos (galeria) ---------- */
  const dialog = $('look-dialog');
  const dialogSupported = Boolean(dialog && typeof dialog.showModal === 'function');
  let dialogPhoto = null;
  let visiblePreviews = [];
  let currentIndex = 0;
  let opener = null;
  let restoreFocus = true;

  const ARROW_UP_RIGHT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 19 19 5M6 5h13v13"/></svg>';
  const HEART = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z"/></svg>';
  const SHARE_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>';

  function preloadImage(src) {
    if (!src) return;
    const image = new Image();
    image.src = src;
  }

  function buildDialog() {
    /* O conteúdo só é criado quando o navegador suporta <dialog> showModal(). */
    dialog.innerHTML = `
      <div class="dialog-bar">
        <span class="look-count" id="look-count"></span>
        <button type="button" class="dialog-close" data-close aria-label="Fechar foto">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>
          <span>Fechar</span>
        </button>
      </div>
      <div class="look-detail">
        <div class="look-photo-wrap">
          <img id="look-photo" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Foto ampliada da galeria" width="1080" height="1350" decoding="async">
        </div>
        <div class="look-story">
          <p class="look-cat" id="look-cat"></p>
          <h2 id="look-title"></h2>
          <p id="look-caption"></p>
          <p class="look-ref-note">Use esta foto como referência na sua mensagem: o serviço sugerido entra automaticamente e você revisa o texto antes de enviar.</p>
          <div class="cta-row">
            <a class="btn" id="look-use" href="#mensagem">Selecionar referência ${ARROW_UP_RIGHT}</a>
            <button type="button" class="btn btn--outline look-fav-btn" id="look-fav" data-fav="" aria-pressed="false">${HEART}<span data-fav-label>Favoritar</span></button>
          </div>
          <div class="look-secondary">
            <button type="button" class="text-link look-share-btn" id="look-share" data-share="">${SHARE_ICON}<span>Compartilhar referência</span></button>
            <a class="text-link" id="look-book" href="agendamento.html">Abrir solicitação de horário ${ARROW_UP_RIGHT}</a>
          </div>
          <div class="look-nav" role="group" aria-label="Navegar entre as fotos">
            <button type="button" data-prev><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 12H4m7-7-7 7 7 7"/></svg> Anterior</button>
            <button type="button" data-next>Próxima <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
          </div>
          <p class="sr-only" id="look-status" role="status" aria-live="polite"></p>
        </div>
      </div>`;
    dialogPhoto = $('look-photo');
  }

  function showLook(index) {
    if (!visiblePreviews.length || !dialogPhoto) return;
    currentIndex = (index + visiblePreviews.length) % visiblePreviews.length;
    const preview = visiblePreviews[currentIndex];
    const card = preview.closest('.look');
    if (!card) return;

    const thumb = preview.querySelector('img');
    const title = card.querySelector('h3')?.textContent.trim() || '';
    const category = card.querySelector('.look-cat')?.textContent.trim() || '';
    const caption = card.querySelector('.look-desc')?.textContent.trim() || '';
    const servico = card.dataset.servico || '';
    const ref = card.dataset.ref || '';
    const nome = card.dataset.nome || title;
    const full = preview.getAttribute('href') || '';

    dialogPhoto.src = full;
    dialogPhoto.alt = thumb?.alt || title;
    $('look-title').textContent = title;
    $('look-cat').textContent = category;
    $('look-caption').textContent = caption;
    $('look-count').textContent = `${currentIndex + 1} de ${visiblePreviews.length}`;

    const params = new URLSearchParams();
    if (servico) params.set('servico', servico);
    if (ref) params.set('ref', ref);
    const fallbackHref = `agendamento.html${params.toString() ? `?${params.toString()}` : ''}`;

    const book = $('look-book');
    if (book) book.href = fallbackHref;
    const use = $('look-use');
    if (use) {
      use.href = fallbackHref;
      use.dataset.servico = servico;
      use.dataset.ref = ref;
      use.dataset.nome = nome;
      use.setAttribute('aria-label', `Selecionar referência: ${nome}`);
    }
    const fav = $('look-fav');
    if (fav) {
      fav.dataset.fav = ref;
      fav.dataset.nome = nome;
      fav.setAttribute('aria-label', `Favoritar referência: ${nome}`);
    }
    const share = $('look-share');
    if (share) {
      share.dataset.share = ref;
      share.setAttribute('aria-label', `Compartilhar referência: ${nome}`);
    }
    syncFavButtons();

    const many = visiblePreviews.length > 1;
    for (const selector of ['[data-prev]', '[data-next]']) {
      const button = dialog.querySelector(selector);
      if (button) {
        button.disabled = !many;
        button.hidden = !many;
      }
    }

    const status = $('look-status');
    if (status) status.textContent = `Foto ${currentIndex + 1} de ${visiblePreviews.length}: ${title}. ${category}.`;
    pushRecente(ref);

    if (many) {
      preloadImage(visiblePreviews[(currentIndex + 1) % visiblePreviews.length].getAttribute('href'));
      preloadImage(visiblePreviews[(currentIndex - 1 + visiblePreviews.length) % visiblePreviews.length].getAttribute('href'));
    }
  }

  function openDialogAt(preview, { fromHash = false } = {}) {
    if (!dialogSupported || !preview) return;
    visiblePreviews = $$('#lookbook .look:not([hidden]) .look-preview');
    const index = visiblePreviews.indexOf(preview);
    if (index < 0) {
      resetGallery();
      visiblePreviews = $$('#lookbook .look:not([hidden]) .look-preview');
    }
    currentIndex = Math.max(0, visiblePreviews.indexOf(preview));
    opener = preview;
    restoreFocus = !fromHash;
    showLook(currentIndex);
    dialog.showModal();
    track('abrir_foto', { ref: preview.closest('.look')?.dataset.ref || '' });
  }

  function openLookByRef(id, fromSession) {
    const item = lookByRef.get(id);
    if (!item) return;
    const preview = item.node.querySelector('.look-preview');
    if (!dialogSupported) {
      item.node.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
      return;
    }
    if (item.node.hidden) resetGallery();
    if (fromSession) {
      const prefer = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('galeria')?.scrollIntoView({ behavior: prefer ? 'auto' : 'smooth', block: 'start' });
    }
    openDialogAt(preview, { fromHash: fromSession });
  }

  if (dialogSupported) {
    buildDialog();
    syncFavButtons();

    document.addEventListener('click', event => {
      const preview = event.target.closest('#lookbook .look-preview');
      if (!preview) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openDialogAt(preview);
    });

    dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
    dialog.querySelector('[data-prev]')?.addEventListener('click', () => showLook(currentIndex - 1));
    dialog.querySelector('[data-next]')?.addEventListener('click', () => showLook(currentIndex + 1));

    /* Clicar no fundo escuro fecha o modal. */
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });

    /* Esc é tratado nativamente pelo <dialog>; aqui ficam as setas. */
    dialog.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showLook(currentIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showLook(currentIndex + 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        showLook(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        showLook(visiblePreviews.length - 1);
      }
    });

    dialog.addEventListener('close', () => {
      if (restoreFocus && opener && document.contains(opener)) opener.focus({ preventScroll: true });
      opener = null;
      restoreFocus = true;
    });

    /* Deslizar com o dedo no celular troca de foto. */
    const photoWrap = dialog.querySelector('.look-photo-wrap');
    let touchStart = null;
    photoWrap?.addEventListener('touchstart', event => {
      const touch = event.changedTouches[0];
      touchStart = touch ? { x: touch.clientX, y: touch.clientY } : null;
    }, { passive: true });
    photoWrap?.addEventListener('touchend', event => {
      if (!touchStart) return;
      const touch = event.changedTouches[0];
      if (!touch) { touchStart = null; return; }
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
      if (visiblePreviews.length > 1) showLook(currentIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* Compartilhar referência (galeria e modal) e favoritar (galeria e modal). */
  async function shareLook(id) {
    const item = lookByRef.get(id);
    if (!item) return;
    const base = location.href.split('#')[0].split('?')[0];
    const url = `${base}?ref=${encodeURIComponent(id)}#galeria`;
    const nome = item.node.dataset.nome || 'Referência do Studio JL';
    const title = `${nome} — Studio JL Beauty & Co.`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text: 'Olha essa referência do Studio JL Beauty & Co.:', url });
        track('compartilhar_referencia', { ref: id, metodo: 'nativo' });
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
      }
    }
    const copied = await copyText(url);
    showToast(copied
      ? `Link de "${nome}" copiado. Envie para quem você quiser.`
      : 'Não foi possível copiar o link automaticamente.');
    if (copied) track('compartilhar_referencia', { ref: id, metodo: 'copiar' });
  }

  document.addEventListener('click', event => {
    const favButton = event.target.closest('[data-fav]');
    if (favButton) {
      const id = favButton.dataset.fav;
      if (id) toggleFav(id);
      return;
    }
    const shareButton = event.target.closest('[data-share]');
    if (shareButton) {
      const id = shareButton.dataset.share;
      if (id) shareLook(id);
    }
  });

  /* Link direto ?ref=id#galeria abre a referência compartilhada. */
  if (dialogSupported && lookByRef.size) {
    const sharedRef = new URLSearchParams(location.search).get('ref');
    if (sharedRef && lookByRef.has(sharedRef)) {
      window.setTimeout(() => openLookByRef(sharedRef, true), 120);
    }
  }

  /* ---------- "Selecionar referência" -> montador de mensagem ---------- */
  function goToBuilder() {
    const section = $('mensagem');
    if (!section) return;
    section.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    const title = $('mensagem-title');
    if (title) title.focus({ preventScroll: true });
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('#look-use, #lookbook .look-cta, .compare-info .use-result');
    if (!trigger || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const conferidor = window.StudioMensagem;
    if (!conferidor || typeof conferidor.select !== 'function') return;

    let servico = trigger.dataset.servico || '';
    let ref = trigger.dataset.ref || '';
    if (!servico) {
      const card = trigger.closest('.look');
      if (card) {
        servico = card.dataset.servico || '';
        ref = card.dataset.ref || '';
      }
    }
    if (!servico) return;

    event.preventDefault();
    if (dialogSupported && dialog.open) {
      restoreFocus = false;
      dialog.close();
    }
    conferidor.select({ servico, ref });
    track('selecionar_referencia', { servico, ref });
    requestAnimationFrame(goToBuilder);
  });

  /* ---------- FAQ: busca + categorias + acordeão ---------- */
  const faqList = $('faq-list');
  if (faqList) {
    const faqSearch = $('faq-search');
    const faqChips = $$('[data-faq-cat]');
    const faqGroups = $$('.faq-group', faqList);
    const faqItems = $$('details', faqList);
    const faqCount = $('faq-count');
    const faqEmpty = $('faq-empty');
    const faqReset = $('faq-reset');
    const faqEmptyReset = $('faq-empty-reset');
    const faqState = { cat: 'todos', busca: '' };
    let faqHadQuery = false;

    const faqItemText = new Map(faqItems.map(item => [item, normalize(item.textContent || '')]));
    const faqItemCat = new Map(faqItems.map(item => [item, item.dataset.cat || '']));
    const catLabel = { agendamento: 'Agendamento', preparo: 'Preparo', clareamento: 'Clareamento', valores: 'Valores' };

    function faqItemMatches(item, query) {
      if (!query) return true;
      const tokens = query.split(/\s+/).filter(Boolean);
      const haystack = faqItemText.get(item) || '';
      return tokens.every(token => haystack.includes(token));
    }

    function applyFaq({ announce = true } = {}) {
      const query = normalize(faqState.busca).trim();
      const searching = query.length > 0;
      let shown = 0;
      const perCat = { todos: 0, agendamento: 0, preparo: 0, clareamento: 0, valores: 0 };

      for (const item of faqItems) {
        const cat = faqItemCat.get(item) || '';
        const matchesQuery = faqItemMatches(item, query);
        if (matchesQuery) perCat[cat] = (perCat[cat] || 0) + 1;
        const visible = matchesQuery && (faqState.cat === 'todos' || cat === faqState.cat);
        item.hidden = !visible;
        if (visible) {
          shown += 1;
          if (searching) item.open = true;
        } else if (searching) {
          item.open = false;
        }
      }
      perCat.todos = faqItems.reduce((total, item) => total + (faqItemMatches(item, query) ? 1 : 0), 0);

      /* Ao limpar a busca, recolhe as respostas abertas automaticamente. */
      if (!searching && faqHadQuery) faqItems.forEach(item => { item.open = false; });
      faqHadQuery = searching;

      for (const group of faqGroups) group.hidden = !$$('details:not([hidden])', group).length;
      for (const chip of faqChips) {
        const value = chip.dataset.faqCat || 'todos';
        chip.setAttribute('aria-pressed', String(value === faqState.cat));
        const badge = chip.querySelector('[data-faq-count]');
        if (badge) badge.textContent = String(perCat[value] ?? 0);
      }

      const filtered = searching || faqState.cat !== 'todos';
      const label = catLabel[faqState.cat] || '';
      if (faqCount) {
        const base = `${shown} ${shown === 1 ? 'pergunta' : 'perguntas'}`;
        const parts = [base];
        if (faqState.cat !== 'todos' && label) parts.push(`em ${label}`);
        if (searching) parts.push(`para "${faqState.busca.trim()}"`);
        faqCount.textContent = filtered ? parts.join(' ') : base;
      }
      if (faqEmpty) faqEmpty.hidden = shown > 0;
      if (faqReset) faqReset.hidden = !filtered;
      if (announce) {
        const status = $('faq-live');
        if (status) status.textContent = `${shown} ${shown === 1 ? 'pergunta encontrada' : 'perguntas encontradas'}.`;
      }
    }

    let faqTimer = 0;
    faqSearch?.addEventListener('input', () => {
      clearTimeout(faqTimer);
      faqTimer = window.setTimeout(() => {
        faqState.busca = faqSearch.value || '';
        applyFaq();
        if (faqState.busca.trim().length >= 3) track('busca_faq', { termo: faqState.busca.trim().slice(0, 40) });
      }, 130);
    });
    for (const chip of faqChips) {
      chip.addEventListener('click', () => {
        faqState.cat = chip.dataset.faqCat || 'todos';
        applyFaq();
        track('filtro_faq', { categoria: faqState.cat });
      });
    }
    const resetFaq = () => {
      faqState.cat = 'todos';
      faqState.busca = '';
      if (faqSearch) faqSearch.value = '';
      applyFaq();
      track('limpar_filtros_faq');
      faqSearch?.focus({ preventScroll: true });
    };
    faqReset?.addEventListener('click', resetFaq);
    faqEmptyReset?.addEventListener('click', resetFaq);
    applyFaq({ announce: false });
  }

  /* ---------- Checklist de preparo ---------- */
  const prepInputs = $$('input[data-prep]');
  if (prepInputs.length) {
    const PREP_KEY = 'studio-jl-prep-v1';
    const prepProgress = $('prep-progress');
    const prepReset = $('prep-reset');
    const savedPrep = storage.get(PREP_KEY, []);
    const prepDone = new Set(Array.isArray(savedPrep) ? savedPrep : []);

    function renderPrep() {
      let done = 0;
      for (const input of prepInputs) {
        input.checked = prepDone.has(input.dataset.prep);
        if (input.checked) done += 1;
      }
      const total = prepInputs.length;
      if (prepProgress) prepProgress.textContent = `${done} de ${total} ${done === 1 ? 'pronto' : 'prontos'}`;
      if (prepReset) prepReset.hidden = done === 0;
    }
    for (const input of prepInputs) {
      input.addEventListener('change', () => {
        if (input.checked) prepDone.add(input.dataset.prep);
        else prepDone.delete(input.dataset.prep);
        storage.set(PREP_KEY, [...prepDone]);
        renderPrep();
        track('checklist_preparo', { item: input.dataset.prep, marcado: input.checked });
      });
    }
    prepReset?.addEventListener('click', () => {
      prepDone.clear();
      storage.set(PREP_KEY, []);
      renderPrep();
      showToast('Checklist limpo.');
      const first = prepInputs[0];
      if (first) first.focus({ preventScroll: true });
      track('limpar_checklist');
    });
    renderPrep();
  }

  /* ---------- Ajustes de leitura: tamanho do texto e alto contraste ---------- */
  const a11y = (() => {
    const root = document.documentElement;
    const A11Y_KEY = 'studio-jl-a11y-v1';
    const panel = $('a11y-panel');
    const toggleBtn = $('a11y-toggle');
    if (!panel || !toggleBtn) return null;

    const fontUp = $('a11y-font-up');
    const fontDown = $('a11y-font-down');
    const fontValue = $('a11y-font-value');
    const contrast = $('a11y-contrast');
    const SCALES = [
      { zoom: 1, label: '100%' },
      { zoom: 1.1, label: '110%' },
      { zoom: 1.2, label: '120%' },
    ];
    const prefs = Object.assign({ fonte: 0, contraste: false }, storage.get(A11Y_KEY, {}));
    const state = {
      fonte: Math.max(0, Math.min(SCALES.length - 1, Number(prefs.fonte) || 0)),
      contraste: prefs.contraste === true,
    };

    function apply() {
      root.dataset.fonte = String(state.fonte);
      root.style.setProperty('--a11y-zoom', String(SCALES[state.fonte].zoom));
      if (state.contraste) root.dataset.contraste = 'alto';
      else delete root.dataset.contraste;
      if (fontValue) fontValue.textContent = SCALES[state.fonte].label;
      if (fontDown) fontDown.disabled = state.fonte === 0;
      if (fontUp) fontUp.disabled = state.fonte === SCALES.length - 1;
      if (contrast) contrast.setAttribute('aria-pressed', String(state.contraste));
      storage.set(A11Y_KEY, state);
    }

    function setPanel(open) {
      toggleBtn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    }

    toggleBtn.addEventListener('click', () => setPanel(panel.hidden));
    document.addEventListener('click', event => {
      if (panel.hidden) return;
      if (panel.contains(event.target) || toggleBtn.contains(event.target)) return;
      setPanel(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) {
        setPanel(false);
        toggleBtn.focus({ preventScroll: true });
      }
    });
    fontUp?.addEventListener('click', () => {
      state.fonte = Math.min(SCALES.length - 1, state.fonte + 1);
      apply();
      track('ajuste_leitura', { tipo: 'fonte', valor: SCALES[state.fonte].label });
    });
    fontDown?.addEventListener('click', () => {
      state.fonte = Math.max(0, state.fonte - 1);
      apply();
      track('ajuste_leitura', { tipo: 'fonte', valor: SCALES[state.fonte].label });
    });
    contrast?.addEventListener('click', () => {
      state.contraste = !state.contraste;
      apply();
      track('ajuste_leitura', { tipo: 'contraste', ativo: state.contraste });
    });

    apply();
    return { state, setPanel };
  })();

  /* ---------- Rastreamento de cliques em CTAs e links externos ---------- */
  document.addEventListener('click', event => {
    const target = event.target.closest('a[href], button[data-track]');
    if (!target) return;
    const href = target.getAttribute('href') || '';
    if (href.includes('wa.me/')) {
      track('abrir_whatsapp', { origem: (target.className || 'link').toString().split(' ')[0], href: href.slice(0, 160) });
    } else if (href.startsWith('agendamento.html')) {
      const servico = new URL(href, location.href).searchParams.get('servico') || '';
      track('iniciar_solicitacao', { servico, origem: (target.className || 'link').toString().split(' ')[0] });
      if (target.closest('.service')) track('interesse_servico', { servico });
    } else if (href.includes('instagram.com')) {
      track('abrir_instagram');
    } else if (href.includes('google.com/maps')) {
      track('abrir_google_maps');
    } else if (href.includes('waze.com')) {
      track('abrir_waze');
    }
  });

  renderFavBar();
  renderRecentBar();
  syncFavButtons();
})();
