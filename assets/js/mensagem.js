/* =====================================================================
   Montador de mensagem para o WhatsApp
   ---------------------------------------------------------------------
   Monta a mensagem em tópicos a partir dos serviços (window.STUDIO_SERVICOS),
   das referências do Studio (window.STUDIO_LOOKS) e de dados opcionais
   (nome, comprimento, histórico químico, dia/período, evento e foto local).
   Expõe window.StudioMensagem.select({ servico, ref }) para que os botões
   "Selecionar referência" preencham o montador.
   ===================================================================== */
(() => {
  'use strict';

  const app = document.getElementById('mensagem-app');
  if (!app) return;

  const WHATSAPP = '5562998634371';
  const WHATSAPP_DISPLAY = '(62) 99863-4371';
  const MAX_REFS = 3;
  const MAX_FOTO_BYTES = 16 * 1024 * 1024; // limite de arquivo do WhatsApp
  const FAVORITOS_KEY = 'studio-jl-favoritos-v1';

  const track = (name, detail) => {
    if (typeof window.StudioTrack === 'function') window.StudioTrack(name, detail);
  };

  const servicos = Array.isArray(window.STUDIO_SERVICOS) ? window.STUDIO_SERVICOS : [];
  const looks = Array.isArray(window.STUDIO_LOOKS) ? window.STUDIO_LOOKS : [];
  const servicosPorId = new Map(servicos.map(item => [item.id, item]));
  const looksPorId = new Map(looks.map(item => [item.id, item]));

  const DIAS = [
    ['', 'Tenho flexibilidade'],
    ['terça-feira', 'Terça-feira'],
    ['quarta-feira', 'Quarta-feira'],
    ['quinta-feira', 'Quinta-feira'],
    ['sexta-feira', 'Sexta-feira'],
    ['sábado', 'Sábado'],
  ];
  const PERIODOS = [
    ['', 'Qualquer período'],
    ['Manhã (9h às 12h)', 'Manhã (9h às 12h)'],
    ['Tarde (13h às 18h)', 'Tarde (13h às 18h)'],
  ];
  const COMPRIMENTOS = [
    ['', 'Prefiro não informar'],
    ['curto', 'Curto'],
    ['medio', 'Médio'],
    ['longo', 'Longo'],
  ];
  const HISTORICOS = [
    ['', 'Prefiro não informar'],
    ['sem-quimica', 'Sem química'],
    ['tintura', 'Tintura ou coloração'],
    ['mechas', 'Mechas ou luzes'],
    ['alisamento', 'Progressiva ou alisamento'],
    ['hene', 'Henê ou tintura metálica'],
    ['varias', 'Várias químicas'],
  ];
  const labelDe = (lista, valor) => lista.find(item => item[0] === valor)?.[1] || '';

  const state = {
    servicos: new Set(),
    refs: [],
    nome: '',
    comprimento: '',
    historico: '',
    dia: '',
    periodo: '',
    eventoFlag: false,
    eventoData: '',
    foto: null,
  };

  const svgNS = 'http://www.w3.org/2000/svg';

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null && text !== '') node.textContent = text;
    return node;
  }

  function icon(pathData, { size = 16, fill = false } = {}) {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', fill ? 'currentColor' : 'none');
    if (!fill) {
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.7');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
    }
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', pathData);
    svg.append(path);
    return svg;
  }

  const WHATSAPP_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

  /* ---------- Estrutura: serviços ---------- */
  const form = el('div', 'builder-form');

  const servicesBlock = el('div', 'builder-block');
  servicesBlock.setAttribute('role', 'group');
  servicesBlock.setAttribute('aria-labelledby', 'msg-servicos-label');
  const servicesLabel = el('p', 'builder-label');
  servicesLabel.id = 'msg-servicos-label';
  servicesLabel.append('Quais serviços você quer? ', el('small', '', 'pode escolher mais de um'));
  const chips = el('div', 'chip-group');
  const chipButtons = new Map();
  for (const servico of servicos) {
    const button = el('button', 'chip', servico.nome);
    button.type = 'button';
    button.dataset.service = servico.id;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => toggleServico(servico.id));
    chipButtons.set(servico.id, button);
    chips.append(button);
  }
  const picked = el('div', 'builder-picked');
  const pickedText = el('span', 'builder-picked-text', 'Nenhum serviço selecionado');
  pickedText.id = 'msg-picked-count';
  pickedText.setAttribute('role', 'status');
  pickedText.setAttribute('aria-live', 'polite');
  const clearServices = el('button', 'builder-clear', 'Limpar serviços');
  clearServices.type = 'button';
  clearServices.hidden = true;
  clearServices.addEventListener('click', clearServicos);
  picked.append(pickedText, clearServices);
  servicesBlock.append(servicesLabel, chips, picked);

  /* ---------- Estrutura: referências ---------- */
  const refBlock = el('div', 'builder-block');
  refBlock.setAttribute('role', 'group');
  refBlock.setAttribute('aria-labelledby', 'msg-ref-label');
  const refLabel = el('p', 'builder-label');
  refLabel.id = 'msg-ref-label';
  refLabel.append('Quer usar fotos do Studio como referência? ', el('small', '', `opcional, até ${MAX_REFS}`));
  const refStrip = el('div', 'ref-strip');
  const refButtons = new Map();
  for (const look of looks) {
    const button = el('button', 'ref-option');
    button.type = 'button';
    button.dataset.ref = look.id;
    button.setAttribute('aria-pressed', 'false');
    const image = el('img');
    image.src = look.thumb;
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.width = 104;
    image.height = 130;
    button.append(image, el('span', '', look.nome));
    button.addEventListener('click', () => toggleRef(look.id));
    refButtons.set(look.id, button);
    refStrip.append(button);
  }
  const refHint = el('p', 'builder-hint', 'Toque nas fotos que combinam com você (até 3). Para incluir a imagem na conversa, anexe-a no WhatsApp depois de abrir a mensagem.');
  const favHint = el('div', 'builder-fav-hint');
  favHint.id = 'msg-fav-hint';
  favHint.hidden = true;
  refBlock.append(refLabel, refStrip, refHint, favHint);

  /* ---------- Estrutura: dados opcionais ---------- */
  const detailsBlock = el('div', 'builder-block');
  const detailsLabel = el('p', 'builder-label');
  detailsLabel.id = 'msg-detalhes-label';
  detailsLabel.append('Conte um pouco do seu cabelo ', el('small', '', 'opcional'));

  const rowA = el('div', 'builder-row');
  const nameField = el('label');
  nameField.htmlFor = 'msg-nome';
  nameField.append('Seu nome ou como quer ser chamada');
  const nameInput = el('input');
  nameInput.id = 'msg-nome';
  nameInput.type = 'text';
  nameInput.maxLength = 60;
  nameInput.autocomplete = 'given-name';
  nameInput.placeholder = 'Ex.: Ana';
  nameField.append(nameInput);

  const lengthField = el('label');
  lengthField.htmlFor = 'msg-comprimento';
  lengthField.append('Comprimento do cabelo');
  const lengthSelect = el('select');
  lengthSelect.id = 'msg-comprimento';
  for (const [valor, rotulo] of COMPRIMENTOS) lengthSelect.add(new Option(rotulo, valor));
  lengthField.append(lengthSelect);
  rowA.append(nameField, lengthField);

  const rowB = el('div', 'builder-row');
  const historyField = el('label');
  historyField.htmlFor = 'msg-historico';
  historyField.append('Histórico químico');
  const historySelect = el('select');
  historySelect.id = 'msg-historico';
  historySelect.setAttribute('aria-describedby', 'msg-historico-hint');
  for (const [valor, rotulo] of HISTORICOS) historySelect.add(new Option(rotulo, valor));
  historyField.append(historySelect);

  const dayField = el('label');
  dayField.htmlFor = 'msg-dia';
  dayField.append('Dia de preferência');
  const daySelect = el('select');
  daySelect.id = 'msg-dia';
  for (const [valor, rotulo] of DIAS) daySelect.add(new Option(rotulo, valor));
  dayField.append(daySelect);
  rowB.append(historyField, dayField);
  const historyHint = el('p', 'builder-hint');
  historyHint.id = 'msg-historico-hint';
  historyHint.textContent = 'Henê, tinturas metálicas e progressivas mudam o que é possível fazer na química. Contar o histórico ajuda a equipe a se preparar.';

  const rowC = el('div', 'builder-row');
  const periodField = el('label');
  periodField.htmlFor = 'msg-periodo';
  periodField.append('Período');
  const periodSelect = el('select');
  periodSelect.id = 'msg-periodo';
  for (const [valor, rotulo] of PERIODOS) periodSelect.add(new Option(rotulo, valor));
  periodField.append(periodSelect);

  const eventField = el('div', 'builder-event');
  const eventCheckLabel = el('label', 'builder-check');
  const eventCheck = el('input');
  eventCheck.type = 'checkbox';
  eventCheck.id = 'msg-evento-flag';
  eventCheckLabel.append(eventCheck, el('span', '', 'É para um evento ou data comemorativa?'));
  const eventDateWrap = el('label', 'builder-event-date');
  eventDateWrap.htmlFor = 'msg-evento';
  eventDateWrap.hidden = true;
  eventDateWrap.append('Data do evento');
  const eventDate = el('input');
  eventDate.type = 'date';
  eventDate.id = 'msg-evento';
  eventDateWrap.append(eventDate);
  eventField.append(eventCheckLabel, eventDateWrap);
  rowC.append(periodField, eventField);

  const whenHint = el('p', 'builder-hint', 'Atendimento de terça a sábado, das 9h às 18h, com hora marcada. A equipe confirma o dia e o horário pelo WhatsApp.');
  detailsBlock.append(detailsLabel, rowA, rowB, historyHint, rowC, whenHint);

  /* ---------- Estrutura: foto local ---------- */
  const photoBlock = el('div', 'builder-block');
  const photoLabel = el('p', 'builder-label');
  photoLabel.id = 'msg-foto-label';
  photoLabel.append('Quer anexar uma foto do seu cabelo atual? ', el('small', '', 'opcional'));
  const photoHint = el('p', 'builder-hint');
  photoHint.id = 'msg-foto-hint';
  photoHint.textContent = 'A foto fica só no seu aparelho e serve para você conferir se está nítida: o envio acontece na conversa do WhatsApp. Tire a foto em luz natural, sem filtro, com o cabelo solto e seco. Sem foto atual? Tudo bem: envie só a referência.';
  const photoInput = el('input', 'photo-input');
  photoInput.type = 'file';
  photoInput.id = 'msg-foto';
  photoInput.accept = 'image/jpeg,image/png,image/webp,image/heic,image/heif';
  photoInput.setAttribute('aria-labelledby', 'msg-foto-label');
  photoInput.setAttribute('aria-describedby', 'msg-foto-hint');
  const photoPreview = el('div', 'photo-preview');
  photoPreview.id = 'msg-foto-preview';
  photoPreview.hidden = true;
  const PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const photoImg = el('img');
  photoImg.id = 'msg-foto-img';
  photoImg.src = PLACEHOLDER;
  photoImg.alt = '';
  photoImg.width = 96;
  photoImg.height = 120;
  photoImg.decoding = 'async';
  const photoCopy = el('div', 'photo-preview-copy');
  const photoName = el('strong');
  photoName.id = 'msg-foto-name';
  const photoMeta = el('span', 'photo-preview-meta');
  photoMeta.id = 'msg-foto-meta';
  const photoRemove = el('button', 'builder-clear', 'Remover foto');
  photoRemove.type = 'button';
  photoRemove.id = 'msg-foto-remove';
  photoCopy.append(photoName, photoMeta, photoRemove);
  photoPreview.append(photoImg, photoCopy);
  photoBlock.append(photoLabel, photoHint, photoInput, photoPreview);

  form.append(servicesBlock, refBlock, detailsBlock, photoBlock);

  /* ---------- Estrutura: prévia ---------- */
  const preview = el('aside', 'builder-preview');
  preview.setAttribute('aria-label', 'Prévia da mensagem para o WhatsApp');
  const previewKicker = el('p', 'builder-kicker', 'Prévia da mensagem');
  const messageBox = el('p', 'builder-message');
  messageBox.id = 'msg-preview';
  messageBox.setAttribute('aria-live', 'polite');
  const feedback = el('p', 'builder-feedback');
  feedback.id = 'msg-feedback';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  const actions = el('div', 'cta-row');
  const sendLink = el('a', 'btn btn--wa', 'Abrir WhatsApp ');
  sendLink.id = 'msg-send';
  sendLink.target = '_blank';
  sendLink.rel = 'noopener noreferrer';
  sendLink.append(icon(WHATSAPP_PATH, { size: 18, fill: true }));
  const copyButton = el('button', 'btn btn--outline', 'Copiar mensagem');
  copyButton.type = 'button';
  copyButton.id = 'msg-copy';
  actions.append(sendLink, copyButton);

  const confirmBox = el('div', 'builder-confirm');
  confirmBox.id = 'msg-confirm';
  confirmBox.hidden = true;
  const confirmText = el('p', '', `Mensagem gerada. Se o WhatsApp não abrir em outra aba, copie o número e a mensagem e envie para ${WHATSAPP_DISPLAY}, ou toque em "Copiar mensagem" e cole na conversa.`);
  const confirmActions = el('div', 'builder-confirm-actions');
  const copyAll = el('button', 'btn btn--sm builder-confirm-btn', `Copiar número e mensagem`);
  copyAll.type = 'button';
  copyAll.id = 'msg-copy-all';
  confirmActions.append(copyAll);
  confirmBox.append(confirmText, confirmActions);

  const note = el('p', 'builder-note', 'Você revisa o texto antes de enviar. O horário só fica reservado quando a equipe confirma a disponibilidade pelo WhatsApp.');
  preview.append(previewKicker, messageBox, feedback, actions, confirmBox, note);

  app.replaceChildren(form, preview);

  /* ---------- Mensagem ---------- */
  const formatarData = iso => {
    const [ano, mes, dia] = String(iso).split('-');
    return ano && mes && dia ? `${dia}/${mes}/${ano}` : '';
  };

  function currentMessage() {
    const escolhidos = servicos.filter(item => state.servicos.has(item.id));
    const refs = state.refs.map(id => looksPorId.get(id)).filter(Boolean);
    if (!escolhidos.length && !refs.length && !state.foto) return '';

    const nome = state.nome.trim();
    const lines = [nome
      ? `Oi, Studio JL! Meu nome é ${nome} e gostaria de solicitar um horário.`
      : 'Oi, Studio JL! Gostaria de solicitar um horário.', ''];
    if (escolhidos.length) {
      lines.push(`• ${escolhidos.length === 1 ? 'Serviço de interesse' : 'Serviços de interesse'}: ${escolhidos.map(item => item.nome).join('; ')}`);
    }
    if (refs.length) {
      lines.push(`• ${refs.length === 1 ? 'Referência do site' : 'Referências do site'}: ${refs.map(item => item.nome).join('; ')} (vou anexar ${refs.length === 1 ? 'a foto' : 'as fotos'} na conversa)`);
    }
    if (state.comprimento) lines.push(`• Comprimento do cabelo: ${labelDe(COMPRIMENTOS, state.comprimento)}`);
    if (state.historico) lines.push(`• Histórico químico: ${labelDe(HISTORICOS, state.historico)}`);
    if (state.dia) lines.push(`• Dia de preferência: ${labelDe(DIAS, state.dia)}`);
    if (state.periodo) lines.push(`• Período: ${labelDe(PERIODOS, state.periodo)}`);
    if (state.eventoFlag) lines.push(`• Evento: ${state.eventoData ? formatarData(state.eventoData) : 'data a combinar'}`);
    if (state.foto) lines.push('• Foto do cabelo atual: vou anexar na conversa do WhatsApp');
    lines.push('', 'Podem confirmar a disponibilidade, o valor e o tempo de atendimento? Agradeço desde já!');
    return lines.join('\n');
  }

  function renderPicked() {
    const total = state.servicos.size;
    pickedText.textContent = total === 0
      ? 'Nenhum serviço selecionado'
      : `${total} ${total === 1 ? 'serviço selecionado' : 'serviços selecionados'}`;
    clearServices.hidden = total === 0;
  }

  function render() {
    for (const [id, button] of chipButtons) {
      button.setAttribute('aria-pressed', String(state.servicos.has(id)));
    }
    for (const [id, button] of refButtons) {
      button.setAttribute('aria-pressed', String(state.refs.includes(id)));
    }
    nameInput.value = state.nome;
    lengthSelect.value = state.comprimento;
    historySelect.value = state.historico;
    daySelect.value = state.dia;
    periodSelect.value = state.periodo;
    eventCheck.checked = state.eventoFlag;
    eventDateWrap.hidden = !state.eventoFlag;
    eventDate.value = state.eventoData;
    renderPicked();

    const text = currentMessage();
    messageBox.textContent = text || 'Escolha ao menos um serviço, uma referência ou uma foto para montar sua mensagem.';
    messageBox.classList.toggle('is-empty', !text);
    if (text) {
      sendLink.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
      sendLink.removeAttribute('aria-disabled');
    } else {
      sendLink.removeAttribute('href');
      sendLink.setAttribute('aria-disabled', 'true');
    }
  }

  function setFeedback(text) {
    feedback.textContent = text || '';
  }

  /* ---------- Interações ---------- */
  function clearServicos() {
    state.servicos.clear();
    setFeedback('Serviços removidos da mensagem.');
    render();
    chipButtons.values().next().value?.focus({ preventScroll: true });
  }

  function toggleServico(id) {
    if (state.servicos.has(id)) {
      state.servicos.delete(id);
    } else {
      state.servicos.add(id);
    }
    confirmBox.hidden = true;
    setFeedback('');
    render();
  }

  function addRef(id) {
    if (!looksPorId.has(id) || state.refs.includes(id)) return false;
    if (state.refs.length >= MAX_REFS) {
      setFeedback(`Você pode incluir até ${MAX_REFS} referências na mensagem. Remova uma para escolher outra.`);
      return false;
    }
    state.refs.push(id);
    const look = looksPorId.get(id);
    if (look && !state.servicos.has(look.servico)) state.servicos.add(look.servico);
    return true;
  }

  function toggleRef(id) {
    if (state.refs.includes(id)) {
      state.refs = state.refs.filter(item => item !== id);
    } else {
      if (!addRef(id)) {
        render();
        return;
      }
    }
    confirmBox.hidden = true;
    setFeedback('');
    render();
  }

  nameInput.addEventListener('input', () => {
    state.nome = nameInput.value.slice(0, 60);
    setFeedback('');
    render();
  });
  lengthSelect.addEventListener('change', () => {
    state.comprimento = COMPRIMENTOS.some(item => item[0] === lengthSelect.value) ? lengthSelect.value : '';
    setFeedback('');
    render();
  });
  historySelect.addEventListener('change', () => {
    state.historico = HISTORICOS.some(item => item[0] === historySelect.value) ? historySelect.value : '';
    setFeedback('');
    render();
  });
  daySelect.addEventListener('change', () => {
    state.dia = DIAS.some(item => item[0] === daySelect.value) ? daySelect.value : '';
    setFeedback('');
    render();
  });
  periodSelect.addEventListener('change', () => {
    state.periodo = PERIODOS.some(item => item[0] === periodSelect.value) ? periodSelect.value : '';
    setFeedback('');
    render();
  });
  eventCheck.addEventListener('change', () => {
    state.eventoFlag = eventCheck.checked;
    if (!state.eventoFlag) state.eventoData = '';
    if (state.eventoFlag) {
      const hoje = new Date();
      const iso = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
      eventDate.min = iso;
    }
    setFeedback('');
    render();
    if (state.eventoFlag) eventDate.focus({ preventScroll: true });
  });
  eventDate.addEventListener('change', () => {
    state.eventoData = eventDate.value || '';
    setFeedback('');
    render();
  });

  /* ---------- Foto local (pré-visualização, sem upload) ---------- */
  function formatBytes(bytes) {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  function clearFoto(message) {
    if (state.foto?.url) {
      try { URL.revokeObjectURL(state.foto.url); } catch { /* ignora */ }
    }
    state.foto = null;
    photoInput.value = '';
    photoPreview.hidden = true;
    photoImg.src = PLACEHOLDER;
    photoImg.alt = '';
    photoName.textContent = '';
    photoMeta.textContent = '';
    setFeedback(message || '');
    render();
  }

  function handleFoto(file) {
    if (!file) { clearFoto(); return; }
    if (file.type && !file.type.startsWith('image/')) {
      clearFoto('Escolha um arquivo de imagem (JPG, PNG, WebP ou HEIC).');
      return;
    }
    if (file.size > MAX_FOTO_BYTES) {
      clearFoto(`A foto "${file.name}" tem ${formatBytes(file.size)} e passa do limite de 16 MB do WhatsApp. Escolha uma imagem menor para conferir a prévia.`);
      return;
    }
    if (state.foto?.url) {
      try { URL.revokeObjectURL(state.foto.url); } catch { /* ignora */ }
    }
    const url = URL.createObjectURL(file);
    state.foto = { name: file.name, size: file.size, url };
    photoImg.src = url;
    photoImg.alt = `Prévia da foto do cabelo atual: ${file.name}`;
    photoName.textContent = 'Foto escolhida';
    photoMeta.textContent = `${file.name} — ${formatBytes(file.size)}. Confira se está nítida; o envio é feito na conversa do WhatsApp.`;
    photoPreview.hidden = false;
    confirmBox.hidden = true;
    setFeedback(file.size > 5 * 1024 * 1024
      ? 'A foto é maior que 5 MB: o WhatsApp pode comprimir a imagem. Se possível, use uma foto um pouco menor.'
      : 'Foto pronta para conferir. Ela fica só no seu aparelho até você anexar na conversa.');
    track('selecionar_foto_local', { tamanho: file.size });
    render();
  }

  photoInput.addEventListener('change', () => handleFoto(photoInput.files?.[0] || null));
  photoRemove.addEventListener('click', () => {
    clearFoto('Foto removida.');
    photoInput.focus({ preventScroll: true });
  });

  /* ---------- Favoritas da galeria ---------- */
  function favoritosSalvos() {
    try {
      const list = JSON.parse(localStorage.getItem(FAVORITOS_KEY) || '[]');
      return Array.isArray(list) ? list.filter(id => looksPorId.has(id)).slice(0, MAX_REFS) : [];
    } catch { return []; }
  }

  function renderFavHint() {
    const favoritos = favoritosSalvos();
    const pendentes = favoritos.filter(id => !state.refs.includes(id));
    favHint.replaceChildren();
    if (!pendentes.length) {
      favHint.hidden = true;
      return;
    }
    favHint.hidden = false;
    const text = el('span', '', `${favoritos.length} ${favoritos.length === 1 ? 'foto favoritada' : 'fotos favoritadas'} na galeria.`);
    const button = el('button', 'builder-clear', 'Usar favoritas na mensagem');
    button.type = 'button';
    button.addEventListener('click', () => {
      selectRefs(favoritos);
      setFeedback(favoritos.length === 1 ? 'Foto favoritada adicionada à mensagem.' : 'Fotos favoritadas adicionadas à mensagem.');
    });
    favHint.append(text, button);
  }
  document.addEventListener('studio:favoritos', renderFavHint);

  /* ---------- Copiar ---------- */
  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      const temporary = document.createElement('textarea');
      temporary.value = texto;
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

  sendLink.addEventListener('click', event => {
    const text = currentMessage();
    if (!text) {
      event.preventDefault();
      setFeedback('Escolha ao menos um serviço, uma referência ou uma foto para montar a mensagem.');
      return;
    }
    confirmBox.hidden = false;
    setFeedback('Mensagem gerada. Abrimos o WhatsApp em outra aba; se ele não abrir, use "Copiar número e mensagem".');
    track('abrir_whatsapp_mensagem', {
      servicos: servicos.filter(item => state.servicos.has(item.id)).map(item => item.id),
      referencias: [...state.refs],
      foto_local: Boolean(state.foto),
      evento: state.eventoFlag,
    });
  });

  copyButton.addEventListener('click', async () => {
    const text = currentMessage();
    if (!text) {
      setFeedback('Escolha ao menos um serviço, uma referência ou uma foto para montar a mensagem.');
      return;
    }
    const copied = await copiar(text);
    setFeedback(copied
      ? 'Mensagem copiada. Abra o WhatsApp e cole na conversa com o Studio.'
      : 'Não foi possível copiar automaticamente. Selecione o texto da prévia ou use o botão de WhatsApp.');
    if (copied) track('copiar_mensagem');
  });

  copyAll.addEventListener('click', async () => {
    const text = currentMessage();
    if (!text) return;
    const copied = await copiar(`${WHATSAPP_DISPLAY}\n\n${text}`);
    setFeedback(copied
      ? `Número e mensagem copiados. Abra o WhatsApp, procure ${WHATSAPP_DISPLAY} e cole na conversa.`
      : 'Não foi possível copiar automaticamente. Anote o número (62) 99863-4371 e copie a mensagem pelo botão acima.');
    if (copied) track('copiar_numero_e_mensagem');
  });

  /* ---------- API usada por "Selecionar referência" e favoritas ---------- */
  function select(params = {}) {
    let mudou = false;
    const servico = servicosPorId.get(params.servico);
    if (servico) {
      state.servicos.add(servico.id);
      mudou = true;
    }
    if (params.ref) {
      const look = looksPorId.get(params.ref);
      if (look && !state.refs.includes(look.id)) {
        if (state.refs.length >= MAX_REFS) state.refs.shift();
        state.refs.push(look.id);
        if (!state.servicos.has(look.servico)) state.servicos.add(look.servico);
        mudou = true;
      }
    }
    if (DIAS.some(item => item[0] === params.dia)) { state.dia = params.dia; mudou = true; }
    if (PERIODOS.some(item => item[0] === params.periodo)) { state.periodo = params.periodo; mudou = true; }

    confirmBox.hidden = true;
    render();
    renderFavHint();
    if (mudou) {
      const partes = [];
      if (servico) partes.push(servico.nome);
      const look = looksPorId.get(params.ref);
      if (look) partes.push(`referência ${look.nome}`);
      setFeedback(`${partes.join(', ')} na sua mensagem. Revise o texto e envie pelo WhatsApp.`);
    }
    return currentMessage();
  }

  function selectRefs(ids) {
    const validos = (Array.isArray(ids) ? ids : []).filter(id => looksPorId.has(id)).slice(0, MAX_REFS);
    state.refs = [...new Set(validos)];
    for (const id of state.refs) {
      const look = looksPorId.get(id);
      if (look && !state.servicos.has(look.servico)) state.servicos.add(look.servico);
    }
    confirmBox.hidden = true;
    render();
    renderFavHint();
    return currentMessage();
  }

  window.StudioMensagem = {
    select,
    selectRefs,
    getMessage: currentMessage,
    getSelectedRefs: () => [...state.refs],
  };

  render();
  renderFavHint();
  window.addEventListener('beforeunload', () => {
    if (state.foto?.url) {
      try { URL.revokeObjectURL(state.foto.url); } catch { /* ignora */ }
    }
  });
})();
