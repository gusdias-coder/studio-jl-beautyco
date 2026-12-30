/* =====================================================================
   Montador de mensagem para o WhatsApp
   ---------------------------------------------------------------------
   Monta a mensagem a partir dos serviços (window.STUDIO_SERVICOS), de
   uma foto de referência (window.STUDIO_LOOKS) e do dia/período de
   preferência. Expõe window.StudioMensagem.select({ servico, ref })
   para que os botões "Quero esse resultado" preencham o montador.
   ===================================================================== */
(() => {
  'use strict';

  const app = document.getElementById('mensagem-app');
  if (!app) return;

  const WHATSAPP = '5562998634371';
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
  const diaLabel = valor => DIAS.find(item => item[0] === valor)?.[1] || '';
  const periodoLabel = valor => PERIODOS.find(item => item[0] === valor)?.[1] || '';

  const state = {
    servicos: new Set(),
    ref: null,
    dia: '',
    periodo: '',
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

  /* ---------- Estrutura ---------- */
  const form = el('div', 'builder-form');

  const servicesBlock = el('div', 'builder-block');
  servicesBlock.setAttribute('role', 'group');
  servicesBlock.setAttribute('aria-labelledby', 'msg-servicos-label');
  const servicesLabel = el('p', 'builder-label');
  servicesLabel.id = 'msg-servicos-label';
  servicesLabel.append(el('span', 'step', '1'), 'Quais serviços você quer? ', el('small', '', 'pode escolher mais de um'));
  const chips = el('div', 'chip-group');
  const chipButtons = new Map();
  for (const servico of servicos) {
    const button = el('button', 'chip', servico.nome);
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => toggleServico(servico.id));
    chipButtons.set(servico.id, button);
    chips.append(button);
  }
  servicesBlock.append(servicesLabel, chips);

  const refBlock = el('div', 'builder-block');
  refBlock.setAttribute('role', 'group');
  refBlock.setAttribute('aria-labelledby', 'msg-ref-label');
  const refLabel = el('p', 'builder-label');
  refLabel.id = 'msg-ref-label';
  refLabel.append(el('span', 'step', '2'), 'Quer usar uma foto do Studio como referência? ', el('small', '', 'opcional'));
  const refStrip = el('div', 'ref-strip');
  const refButtons = new Map();
  for (const look of looks) {
    const button = el('button', 'ref-option');
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    const image = el('img');
    image.src = look.thumb;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.width = 104;
    image.height = 130;
    button.append(image, el('span', '', look.nome));
    button.addEventListener('click', () => toggleRef(look.id));
    refButtons.set(look.id, button);
    refStrip.append(button);
  }
  const refHint = el('p', 'builder-hint', 'Toque em uma foto para incluir o look na mensagem. Toque de novo para remover. Depois, anexe a imagem da referência na conversa do WhatsApp.');
  refBlock.append(refLabel, refStrip, refHint);

  const whenBlock = el('div', 'builder-block');
  const whenLabel = el('p', 'builder-label');
  whenLabel.append(el('span', 'step', '3'), 'Quando fica melhor para você? ', el('small', '', 'opcional'));
  const row = el('div', 'builder-row');
  const dayField = el('label');
  dayField.htmlFor = 'msg-dia';
  dayField.append('Dia de preferência');
  const daySelect = el('select');
  daySelect.id = 'msg-dia';
  for (const [valor, rotulo] of DIAS) daySelect.add(new Option(rotulo, valor));
  dayField.append(daySelect);
  const periodField = el('label');
  periodField.htmlFor = 'msg-periodo';
  periodField.append('Período');
  const periodSelect = el('select');
  periodSelect.id = 'msg-periodo';
  for (const [valor, rotulo] of PERIODOS) periodSelect.add(new Option(rotulo, valor));
  periodField.append(periodSelect);
  row.append(dayField, periodField);
  whenBlock.append(whenLabel, row, el('p', 'builder-hint', 'Atendimento de terça a sábado, das 9h às 18h, com hora marcada. A equipe confirma o dia e o horário pelo WhatsApp.'));

  form.append(servicesBlock, refBlock, whenBlock);

  const preview = el('div', 'builder-preview');
  const previewKicker = el('p', 'builder-kicker', 'Prévia da mensagem');
  const messageBox = el('p', 'builder-message');
  messageBox.id = 'msg-preview';
  messageBox.setAttribute('aria-live', 'polite');
  const feedback = el('p', 'builder-feedback');
  feedback.id = 'msg-feedback';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  const actions = el('div', 'cta-row');
  const sendLink = el('a', 'btn btn--wa', 'Enviar pelo WhatsApp ');
  sendLink.id = 'msg-send';
  sendLink.target = '_blank';
  sendLink.rel = 'noopener noreferrer';
  sendLink.append(icon(WHATSAPP_PATH, { size: 18, fill: true }));
  const copyButton = el('button', 'btn btn--outline', 'Copiar mensagem');
  copyButton.type = 'button';
  copyButton.id = 'msg-copy';
  actions.append(sendLink, copyButton);
  const note = el('p', 'builder-note', 'Você revisa o texto antes de enviar. O horário só fica reservado quando a equipe confirma a disponibilidade.');
  preview.append(previewKicker, messageBox, feedback, actions, note);

  app.replaceChildren(form, preview);

  /* ---------- Mensagem ---------- */
  function currentMessage() {
    const escolhidos = servicos.filter(item => state.servicos.has(item.id));
    const look = looksPorId.get(state.ref) || null;
    if (!escolhidos.length && !look) return '';

    const lines = ['Oi, Studio JL! Gostaria de solicitar um horário.', ''];
    if (escolhidos.length) {
      lines.push(escolhidos.length === 1 ? 'Serviço de interesse:' : 'Serviços de interesse:');
      for (const servico of escolhidos) lines.push(`• ${servico.nome}`);
    }
    if (look) {
      lines.push('', `Referência: ${look.nome} (foto publicada no site do Studio)`);
    }
    if (state.dia || state.periodo) {
      if (!look) lines.push('');
      if (state.dia) lines.push(`Dia de preferência: ${diaLabel(state.dia)}`);
      if (state.periodo) lines.push(`Período: ${periodoLabel(state.periodo)}`);
    }
    lines.push('', 'Podem confirmar a disponibilidade, o valor e o tempo de atendimento? Agradeço desde já!');
    return lines.join('\n');
  }

  function render() {
    for (const [id, button] of chipButtons) {
      button.setAttribute('aria-pressed', String(state.servicos.has(id)));
    }
    for (const [id, button] of refButtons) {
      button.setAttribute('aria-pressed', String(state.ref === id));
    }
    daySelect.value = state.dia;
    periodSelect.value = state.periodo;

    const text = currentMessage();
    messageBox.textContent = text || 'Escolha ao menos um serviço ou uma referência para montar sua mensagem.';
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
  function toggleServico(id) {
    if (state.servicos.has(id)) {
      state.servicos.delete(id);
      const look = looksPorId.get(state.ref);
      if (look && look.servico === id) state.ref = null;
    } else {
      state.servicos.add(id);
    }
    setFeedback('');
    render();
  }

  function toggleRef(id) {
    if (state.ref === id) {
      state.ref = null;
    } else {
      const look = looksPorId.get(id);
      if (!look) return;
      state.ref = id;
      if (!state.servicos.has(look.servico)) state.servicos.add(look.servico);
    }
    setFeedback('');
    render();
  }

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

  sendLink.addEventListener('click', event => {
    if (!currentMessage()) {
      event.preventDefault();
      setFeedback('Escolha ao menos um serviço ou uma referência para montar a mensagem.');
    }
  });

  copyButton.addEventListener('click', async () => {
    const text = currentMessage();
    if (!text) {
      setFeedback('Escolha ao menos um serviço ou uma referência para montar a mensagem.');
      return;
    }
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      const temporary = document.createElement('textarea');
      temporary.value = text;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.append(temporary);
      temporary.select();
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      temporary.remove();
    }
    setFeedback(copied
      ? 'Mensagem copiada. Abra o WhatsApp e cole na conversa com o Studio.'
      : 'Não foi possível copiar automaticamente. Selecione o texto da prévia ou use o botão de WhatsApp.');
  });

  /* ---------- API usada por "Quero esse resultado" ---------- */
  function select(params = {}) {
    let mudou = false;
    let servicoAdicionado = null;
    let lookSelecionado = null;

    const servico = servicosPorId.get(params.servico);
    if (servico) {
      if (!state.servicos.has(servico.id)) {
        state.servicos.add(servico.id);
        servicoAdicionado = servico;
      }
      mudou = true;
    }
    const look = looksPorId.get(params.ref);
    if (look) {
      state.ref = look.id;
      lookSelecionado = look;
      if (!state.servicos.has(look.servico)) {
        state.servicos.add(look.servico);
        if (!servicoAdicionado) servicoAdicionado = servicosPorId.get(look.servico) || null;
      }
      mudou = true;
    }
    if (DIAS.some(item => item[0] === params.dia)) { state.dia = params.dia; mudou = true; }
    if (PERIODOS.some(item => item[0] === params.periodo)) { state.periodo = params.periodo; mudou = true; }

    render();
    if (mudou) {
      const partes = [];
      if (servicoAdicionado) partes.push(servicoAdicionado.nome);
      else if (servico) partes.push(servico.nome);
      if (lookSelecionado) partes.push(`referência ${lookSelecionado.nome}`);
      setFeedback(`${partes.join(' · ')} na sua mensagem. Revise o texto e envie pelo WhatsApp.`);
    }
    return currentMessage();
  }

  window.StudioMensagem = {
    select,
    getMessage: currentMessage,
  };

  render();
})();
