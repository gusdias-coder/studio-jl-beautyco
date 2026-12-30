/* =====================================================================
   Studio JL Beauty&Co. — interações da página inicial
   Menu móvel, filtros da galeria, modal de fotos acessível, CTA fixo
   no celular e integração dos botões "Quero esse resultado" com o
   montador de mensagem (assets/js/mensagem.js).
   ===================================================================== */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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

  /* ---------- Galeria: filtros por categoria ---------- */
  const lookbook = $('lookbook');
  const filterButtons = [...document.querySelectorAll('.filter-btn[data-filter]')];
  const looks = lookbook ? [...lookbook.querySelectorAll('.look')] : [];
  const galleryStatus = $('gallery-status');

  if (lookbook && filterButtons.length && looks.length) {
    const counts = { todos: looks.length };
    for (const look of looks) {
      const categoria = look.dataset.categoria || '';
      if (categoria) counts[categoria] = (counts[categoria] || 0) + 1;
    }
    for (const button of filterButtons) {
      const counter = button.querySelector('[data-count]');
      if (counter && Number.isFinite(counts[button.dataset.filter])) {
        counter.textContent = String(counts[button.dataset.filter]);
      }
    }

    filterButtons.forEach(button => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        for (const other of filterButtons) other.setAttribute('aria-pressed', String(other === button));

        let shown = 0;
        for (const look of looks) {
          const visible = filter === 'todos' || look.dataset.categoria === filter;
          look.hidden = !visible;
          if (visible) shown += 1;
        }

        if (typeof lookbook.scrollTo === 'function') {
          lookbook.scrollTo({ left: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        }

        if (galleryStatus) {
          const label = (button.firstChild?.textContent || '').trim();
          galleryStatus.textContent = filter === 'todos'
            ? `Mostrando todos os ${shown} trabalhos.`
            : `Mostrando ${shown} ${shown === 1 ? 'trabalho' : 'trabalhos'} em ${label}.`;
        }
      });
    });
  }

  /* ---------- Modal de fotos (galeria) ---------- */
  const dialog = $('look-dialog');
  const dialogPhoto = $('look-photo');
  let visiblePreviews = [];
  let currentIndex = 0;
  let opener = null;
  let restoreFocus = true;

  function preloadImage(src) {
    if (!src) return;
    const image = new Image();
    image.src = src;
  }

  function showLook(index) {
    if (!visiblePreviews.length) return;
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
    dialogPhoto.alt = thumb?.alt || '';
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
    }

    const status = $('look-status');
    if (status) status.textContent = `Foto ${currentIndex + 1} de ${visiblePreviews.length}: ${title}. ${category}.`;

    if (visiblePreviews.length > 1) {
      preloadImage(visiblePreviews[(currentIndex + 1) % visiblePreviews.length].getAttribute('href'));
      preloadImage(visiblePreviews[(currentIndex - 1 + visiblePreviews.length) % visiblePreviews.length].getAttribute('href'));
    }
  }

  if (dialog && typeof dialog.showModal === 'function' && dialogPhoto) {
    document.addEventListener('click', event => {
      const preview = event.target.closest('#lookbook .look-preview');
      if (!preview) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      visiblePreviews = [...document.querySelectorAll('#lookbook .look:not([hidden]) .look-preview')];
      currentIndex = Math.max(0, visiblePreviews.indexOf(preview));
      opener = preview;
      restoreFocus = true;
      showLook(currentIndex);
      dialog.showModal();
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
      showLook(currentIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------- "Quero esse resultado" -> montador de mensagem ---------- */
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
    if (dialog && dialog.open) {
      restoreFocus = false;
      dialog.close();
    }
    conferidor.select({ servico, ref });
    requestAnimationFrame(goToBuilder);
  });
})();
