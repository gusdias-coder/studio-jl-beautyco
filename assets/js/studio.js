/* =====================================================================
   Studio JL Beauty & Co. — conteúdo complementar e dados do catálogo
   ---------------------------------------------------------------------
   Edite somente este arquivo para atualizar equipe, avaliações e
   comparações "antes e depois". Preencha apenas com materiais
   autorizados e identificados pelo Studio.

   Equipe:     { id, nome, especialidade, foto, portfolio }
               "foto" e "portfolio" são opcionais; sem foto o cartão
               mostra as iniciais do nome.

   Avaliação:  { nome, texto, servico, data, fonte }
               "nome", "servico" e "data" são opcionais. "fonte" deve
               apontar para a avaliação pública no Google.

   Comparação: { nome, antes, depois, descricaoAntes, descricaoDepois,
                 cabelo, servico, ref }
               "antes" e "depois" precisam ser fotos autorizadas do
               MESMO atendimento. "ref" é opcional e usa o id de um look.
   ===================================================================== */

const studioContent = {
  // Resumo público do perfil do Studio JL no Google (atualize quando mudar).
  google: {
    nota: 5.0,
    total: 57,
    url: 'https://www.google.com/maps/place?q=place_id:ChIJY2nPOfX1XpMRKW5AYSlNcqM',
  },

  // Preencha com as profissionais do Studio: id, nome, especialidade, foto, portfolio.
  equipe: [],

  // Depoimentos reais publicados no Google (texto integral, de 2025 e 2026).
  avaliacoes: [
    {
      nome: '',
      servico: 'Loiro',
      data: '2026-06-03',
      texto: 'Meninas eu estou encantada com esse salão!!! Lindíssimo, limpinho, muito organizado, os produtos são de excelente qualidade!!! A recepção foi maravilhosa!!!! Me senti muito bem cuidada e valorizada! Valeu cada centavo! E detalhe: o preço é acessível! A profissional Fátima Barros é excelente, já são mais de 20 anos cuidando do meu Loiro!!! O salão JL ganhou meu coração!!! Virei cliente!! Nota 10!!! 😍🥰❤️🤌🏼',
      fonte: 'https://www.google.com/maps/place?q=place_id:ChIJY2nPOfX1XpMRKW5AYSlNcqM',
    },
    {
      nome: '',
      servico: '',
      data: '2026-09-18',
      texto: 'Se você chegou aqui nas avaliações tentando descobrir se o studio é realmente bom… pode parar de procurar! 😂 Você está no lugar certo! Pode marcar seu horário sem medo. Atendimento maravilhoso, ambiente super agradável e um trabalho impecável. 🥰🥰',
      fonte: 'https://www.google.com/maps/place?q=place_id:ChIJY2nPOfX1XpMRKW5AYSlNcqM',
    },
    {
      nome: '',
      servico: '',
      data: '2026-09-19',
      texto: 'Excelente salão e todos os profissionais são ótimos, atendem super bem e ambiente mega agradável. Gosto muito e sempre que posso volto, indico de olhos fechados.',
      fonte: 'https://www.google.com/maps/place?q=place_id:ChIJY2nPOfX1XpMRKW5AYSlNcqM',
    },
    {
      nome: '',
      servico: '',
      data: '2025-12-21',
      texto: 'Atendimento excelente! Fui muito bem atendida, com muito carinho e profissionalismo. Ainda me ofereceram um capuccino delicioso e ganhei um mimo de Natal, o que fez toda a diferença. Recomendo muito❤️👏🏻! ⭐⭐⭐⭐⭐👏',
      fonte: 'https://www.google.com/maps/place?q=place_id:ChIJY2nPOfX1XpMRKW5AYSlNcqM',
    },
  ],

  // Preencha com pares autorizados do mesmo atendimento:
  // comparacoes: [{ nome: 'Morena iluminada', antes: 'assets/img/antes-01.webp', depois: 'assets/img/depois-01.webp', descricaoAntes: '...', descricaoDepois: '...', cabelo: 'Ondulado, médio', servico: 'morena-iluminada', ref: 'avela' }],
  comparacoes: [],
};

/* Prévia ilustrativa do comparador: carregada apenas com ?demo=1 na URL.
   O "antes" é a mesma foto com tratamento visual, e não um antes real. */
const studioComparacoesDemo = [
  {
    nome: 'Morena iluminada',
    antes: 'assets/img/studio-jl-06.webp',
    depois: 'assets/img/studio-jl-06.webp',
    simulado: true,
    descricaoAntes: 'Simulação ilustrativa de fios sem iluminado (não é um antes real).',
    descricaoDepois: 'Ondas amplas com reflexos em avelã sobre base morena.',
    cabelo: 'Ondulado, comprimento médio',
    servico: 'morena-iluminada',
    ref: 'avela',
  },
  {
    nome: 'Cherry brown',
    antes: 'assets/img/studio-jl-09.webp',
    depois: 'assets/img/studio-jl-09.webp',
    simulado: true,
    descricaoAntes: 'Simulação ilustrativa de tom sem reflexos (não é um antes real).',
    descricaoDepois: 'Castanho com reflexos avermelhados e ondas suaves.',
    cabelo: 'Ondulado, comprimento longo',
    servico: 'coloracao',
    ref: 'cherry',
  },
];

/* Catálogo usado pelo montador de mensagem e pelo agendamento.
   Duração e valor não são divulgados: a equipe confirma pelo WhatsApp. */
window.STUDIO_SERVICOS = [
  { id: 'coloracao', nome: 'Coloração' },
  { id: 'mechas-loiros', nome: 'Mechas e loiros' },
  { id: 'morena-iluminada', nome: 'Morena iluminada' },
  { id: 'retoque-raiz', nome: 'Retoque de raiz' },
  { id: 'corte', nome: 'Corte' },
  { id: 'tratamento', nome: 'Tratamento capilar' },
  { id: 'mega-hair', nome: 'Mega Hair' },
  { id: 'penteado', nome: 'Penteado' },
  { id: 'maquiagem', nome: 'Maquiagem' },
];

/* Trabalhos exibidos na galeria da página inicial.
   "comprimento" e "ocasiao" alimentam os filtros combinados. */
window.STUDIO_LOOKS = [
  {
    id: 'avela', nome: 'Morena iluminada', servico: 'morena-iluminada',
    categoria: 'castanhos', categoriaLabel: 'Castanhos e tons quentes',
    comprimento: 'medio', ocasiao: '',
    descricao: 'Ondas amplas com reflexos em avelã sobre uma base morena.',
    thumb: 'assets/img/thumbs/studio-jl-06.webp', full: 'assets/img/studio-jl-06.webp',
  },
  {
    id: 'loiro', nome: 'Loiro iluminado', servico: 'mechas-loiros',
    categoria: 'loiros', categoriaLabel: 'Iluminados e loiros',
    comprimento: 'longo', ocasiao: '',
    descricao: 'Loiro claro com raiz esfumada, franja cortina e ondas soltas.',
    thumb: 'assets/img/thumbs/studio-jl-03.webp', full: 'assets/img/studio-jl-03.webp',
  },
  {
    id: 'cherry', nome: 'Cherry brown', servico: 'coloracao',
    categoria: 'castanhos', categoriaLabel: 'Castanhos e tons quentes',
    comprimento: 'longo', ocasiao: '',
    descricao: 'Castanho com reflexos avermelhados e ondas suaves.',
    thumb: 'assets/img/thumbs/studio-jl-09.webp', full: 'assets/img/studio-jl-09.webp',
  },
  {
    id: 'mel', nome: 'Mel e caramelo', servico: 'coloracao',
    categoria: 'castanhos', categoriaLabel: 'Castanhos e tons quentes',
    comprimento: 'medio', ocasiao: '',
    descricao: 'Ondas médias com reflexos quentes em tons de mel e caramelo.',
    thumb: 'assets/img/thumbs/studio-jl-10.webp', full: 'assets/img/studio-jl-10.webp',
  },
  {
    id: 'loiro-liso', nome: 'Loiro longo e liso', servico: 'mechas-loiros',
    categoria: 'loiros', categoriaLabel: 'Iluminados e loiros',
    comprimento: 'longo', ocasiao: '',
    descricao: 'Loiro dourado, liso e com pontas alinhadas.',
    thumb: 'assets/img/thumbs/studio-jl-01.webp', full: 'assets/img/studio-jl-01.webp',
  },
  {
    id: 'preto-camadas', nome: 'Preto intenso com brilho', servico: 'corte',
    categoria: 'cortes', categoriaLabel: 'Cortes e tratamentos',
    comprimento: 'longo', ocasiao: '',
    descricao: 'Corte longo em camadas discretas, liso e com brilho.',
    thumb: 'assets/img/thumbs/studio-jl-02.webp', full: 'assets/img/studio-jl-02.webp',
  },
  {
    id: 'ondas-brilho', nome: 'Ondas com brilho espelhado', servico: 'tratamento',
    categoria: 'cortes', categoriaLabel: 'Cortes e tratamentos',
    comprimento: 'longo', ocasiao: '',
    descricao: 'Corte longo em camadas com ondas largas e brilho após tratamento.',
    thumb: 'assets/img/thumbs/studio-jl-05.webp', full: 'assets/img/studio-jl-05.webp',
  },
  {
    id: 'tranca', nome: 'Semipreso com trança', servico: 'penteado',
    categoria: 'penteado', categoriaLabel: 'Penteado e maquiagem',
    comprimento: 'longo', ocasiao: 'eventos',
    descricao: 'Trança embutida com ondas soltas, para noivas, formaturas e eventos.',
    thumb: 'assets/img/thumbs/studio-jl-08.webp', full: 'assets/img/studio-jl-08.webp',
  },
];

window.studioContent = studioContent;

/* ---------------------------------------------------------------------
   Rastreamento leve de eventos (sem dependências externas).
   Cada evento entra em window.dataLayer, dispara o CustomEvent
   "studio:track" no document e, se houver Google Analytics (gtag),
   é enviado como evento. Nada sai do navegador por conta própria.
   --------------------------------------------------------------------- */
window.StudioTrack = function studioTrack(name, detail) {
  const payload = Object.assign({ event: name, ts: Date.now() }, detail || {});
  try { (window.dataLayer = window.dataLayer || []).push(payload); } catch { /* ignora */ }
  try { document.dispatchEvent(new CustomEvent('studio:track', { detail: payload })); } catch { /* ignora */ }
  try { if (typeof window.gtag === 'function') window.gtag('event', name, detail || {}); } catch { /* ignora */ }
};

/* ---------------------------------------------------------------------
   Renderização das seções complementares
   --------------------------------------------------------------------- */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null && text !== '') node.textContent = text;
    return node;
  }

  function photo(src, alt, width, height) {
    const image = element('img');
    image.src = src;
    image.alt = alt || '';
    image.loading = 'lazy';
    image.decoding = 'async';
    if (width) image.width = width;
    if (height) image.height = height;
    return image;
  }

  function externalLink(className, label, url) {
    const anchor = element('a', className, label);
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  function arrowIcon() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.6');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M5 19 19 5M6 5h13v13');
    svg.append(path);
    return svg;
  }

  function arrowLink(label, url, external = false) {
    const anchor = element('a', 'text-link', label);
    anchor.href = url;
    if (external) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    anchor.append(arrowIcon());
    return anchor;
  }

  const fmtDate = iso => {
    const date = new Date(`${iso}T12:00:00Z`);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  };

  /* ---------- Antes e depois (barra deslizante) ---------- */
  function renderComparacoes() {
    const section = $('comparacoes');
    if (!section) return;
    const grid = section.querySelector('.compare-grid');
    const banner = section.querySelector('.demo-banner');
    const demo = new URLSearchParams(location.search).has('demo');
    const reais = Array.isArray(studioContent.comparacoes) ? studioContent.comparacoes : [];
    const usarDemo = demo && reais.length === 0;
    const entries = usarDemo ? studioComparacoesDemo : reais;

    grid.replaceChildren();
    if (banner) banner.hidden = !usarDemo;
    section.hidden = entries.length === 0;
    if (!entries.length) return;

    for (const item of entries) {
      const card = element('article', 'compare-card');
      const frame = element('div', 'compare' + (item.simulado ? ' is-simulated' : ''));
      frame.style.setProperty('--split', '50%');

      const after = photo(item.depois, item.descricaoDepois || `Depois: ${item.nome}`, 1080, 1350);
      after.className = 'compare-after';
      const before = photo(item.antes, item.descricaoAntes || `Antes: ${item.nome}`, 1080, 1350);
      before.className = 'compare-before';
      before.loading = 'eager';

      const labelBefore = element('span', 'compare-label compare-label--before', 'Antes');
      const labelAfter = element('span', 'compare-label compare-label--after', 'Depois');
      labelBefore.setAttribute('aria-hidden', 'true');
      labelAfter.setAttribute('aria-hidden', 'true');

      const handle = element('span', 'compare-handle');
      handle.setAttribute('aria-hidden', 'true');
      const grip = element('span', 'compare-grip');
      grip.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"/></svg>';
      handle.append(grip);

      const range = element('input', 'compare-range');
      range.type = 'range';
      range.min = '0';
      range.max = '100';
      range.step = '1';
      range.value = '50';
      range.setAttribute('aria-label', `Comparar antes e depois de ${item.nome}`);
      const syncRange = () => {
        frame.style.setProperty('--split', `${range.value}%`);
        range.setAttribute('aria-valuetext', `${range.value}% do antes visível`);
      };
      range.addEventListener('input', syncRange);
      syncRange();

      frame.append(after, before, labelBefore, labelAfter, handle, range);

      const info = element('div', 'compare-info');
      info.append(element('p', 'look-cat', item.simulado ? 'Prévia ilustrativa' : 'Antes e depois'));
      info.append(element('h3', '', item.nome));
      const text = element('p', 'compare-text');
      text.textContent = item.cabelo ? `${item.descricaoDepois} Tipo de cabelo: ${item.cabelo}.` : (item.descricaoDepois || '');
      info.append(text);
      info.append(element('p', 'compare-hint', 'Arraste a linha sobre a foto ou use as setas do teclado para comparar.'));
      const params = new URLSearchParams({ servico: item.servico });
      if (item.ref) params.set('ref', item.ref);
      else params.set('comparacao', item.nome);
      const useLink = arrowLink('Selecionar referência', `agendamento.html?${params.toString()}`);
      useLink.classList.add('use-result');
      useLink.dataset.servico = item.servico || '';
      if (item.ref) useLink.dataset.ref = item.ref;
      const extra = element('span', 'sr-only', `: ${item.nome}`);
      useLink.insertBefore(extra, useLink.querySelector('svg'));
      info.append(useLink);

      card.append(frame, info);
      grid.append(card);
    }
  }

  /* ---------- Equipe (cartões opcionais dentro da seção "quem cuida") ---------- */
  function renderEquipe() {
    const grid = $('equipe-grid');
    if (!grid) return;
    const entries = Array.isArray(studioContent.equipe) ? studioContent.equipe : [];
    grid.replaceChildren();
    grid.hidden = entries.length === 0;
    for (const item of entries) {
      const card = element('article', 'team-card');
      const media = element('div', 'team-media');
      if (item.foto) {
        media.append(photo(item.foto, `Foto de ${item.nome}`, 540, 675));
      } else {
        const initials = String(item.nome || '')
          .split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
        const avatar = element('span', 'team-initials', initials);
        avatar.setAttribute('aria-hidden', 'true');
        media.append(avatar);
      }
      card.append(media, element('h3', '', item.nome), element('p', 'team-role', item.especialidade));
      const links = element('div', 'team-links');
      if (item.portfolio) links.append(arrowLink(`Ver trabalhos de ${item.nome}`, item.portfolio, true));
      links.append(arrowLink(`Solicitar horário com ${item.nome}`, `agendamento.html?profissional=${encodeURIComponent(item.id)}`));
      card.append(links);
      grid.append(card);
    }
  }

  /* ---------- Avaliações reais do Google ---------- */
  function renderAvaliacoes() {
    const section = $('avaliacoes');
    if (!section) return;
    const entries = Array.isArray(studioContent.avaliacoes) ? studioContent.avaliacoes : [];
    const grid = section.querySelector('.reviews-grid');
    if (!grid) return;
    grid.replaceChildren();
    section.hidden = entries.length === 0;
    if (!entries.length) return;

    const google = studioContent.google || {};
    const rating = section.querySelector('.reviews-rating');
    if (rating && Number.isFinite(google.nota) && google.url) {
      rating.replaceChildren();
      /* Mesmo selo do topo da página: estrela, nota e total de avaliações. */
      const badge = externalLink('hero-rating reviews-badge', '', google.url);
      badge.setAttribute('aria-label', `Nota ${google.nota.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} no Google, em ${google.total} avaliações. Abre em nova aba.`);
      const star = element('span', 'hero-rating-star', '★');
      star.setAttribute('aria-hidden', 'true');
      const copy = element('span', 'hero-rating-copy');
      copy.setAttribute('aria-hidden', 'true');
      copy.append(element('strong', '', `${google.nota.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} no Google`), element('small', '', `${google.total} avaliações`));
      badge.append(star, copy, arrowIcon());
      rating.append(badge);
      rating.hidden = false;
    } else if (rating) {
      rating.hidden = true;
    }

    for (const item of entries) {
      const card = element('figure', 'review');
      const stars = element('p', 'review-stars', '★★★★★');
      stars.setAttribute('role', 'img');
      stars.setAttribute('aria-label', '5 de 5 estrelas');
      card.append(stars);
      const quote = element('blockquote');
      quote.append(element('p', '', item.texto));
      card.append(quote);

      const footer = element('figcaption', 'review-footer');
      if (item.servico) footer.append(element('span', 'review-tag', item.servico));
      if (item.nome) footer.append(element('span', 'review-author', item.nome));
      else footer.append(element('span', 'review-author', 'Avaliação pública no Google'));
      const dateLabel = item.data ? fmtDate(item.data) : '';
      if (dateLabel) {
        const time = element('time', '', dateLabel);
        time.dateTime = item.data;
        footer.append(time);
      }
      if (item.fonte) {
        const link = externalLink('review-link', 'Ver no Google', item.fonte);
        link.setAttribute('aria-label', `Ver avaliação${item.nome ? ' de ' + item.nome : ''} no Google (abre em nova aba)`);
        link.append(arrowIcon());
        footer.append(link);
      }
      card.append(footer);
      grid.append(card);
    }
  }

  renderComparacoes();
  renderEquipe();
  renderAvaliacoes();
})();
