/* Os horários são preferências; sem banco de dados, a equipe confirma pelo WhatsApp. */
const DEFAULT_SERVICES = [
  { id: 'coloracao', nome: 'Coloração', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
  { id: 'mechas-loiros', nome: 'Mechas e loiros', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
  { id: 'morena-iluminada', nome: 'Morena iluminada', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
  { id: 'corte', nome: 'Corte', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
  { id: 'tratamento', nome: 'Tratamento capilar', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
  { id: 'retoque-raiz', nome: 'Retoque de raiz', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
  { id: 'mega-hair', nome: 'Mega Hair', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
  { id: 'penteado', nome: 'Penteado', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
  { id: 'maquiagem', nome: 'Maquiagem', preco: null, tipoPreco: 'sobConsulta', duracaoMin: null },
];
const CONFIG = {
  empresa: 'Studio JL Beauty & Co.',
  whatsapp: '5562998634371',
  whatsappExibicao: '(62) 99863-4371',
  fusoHorario: 'America/Sao_Paulo',
  intervaloSlotMin: 30,
  antecedenciaMinHoras: 2,
  janelaMaxDias: 60,
  funcionamento: {
    0: null,
    1: null, // Segunda: somente solicitações pelo WhatsApp (14h às 18h), sem atendimento presencial.
    2: [{ inicio: '09:00', fim: '18:00' }],
    3: [{ inicio: '09:00', fim: '18:00' }],
    4: [{ inicio: '09:00', fim: '18:00' }],
    5: [{ inicio: '09:00', fim: '18:00' }],
    6: [{ inicio: '09:00', fim: '18:00' }],
  },
  diasBloqueados: [],
  horariosBloqueados: {},
  // Atualize preços e durações quando o salão confirmar os dados.
  servicos: DEFAULT_SERVICES,
};

(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const track = (name, detail) => {
    if (typeof window.StudioTrack === 'function') window.StudioTrack(name, detail);
  };
  const content = window.studioContent || { equipe: [], comparacoes: [] };
  const equipe = Array.isArray(content.equipe) ? content.equipe : [];
  const comparacoes = Array.isArray(content.comparacoes) ? content.comparacoes : [];

  const panels = [...document.querySelectorAll('[data-step]')];
  const indicators = [...document.querySelectorAll('[data-step-indicator]')];
  const serviceList = $('service-list');
  const calendarDays = $('calendar-days');
  const slotsContainer = $('time-slots');
  const feedback = $('booking-feedback');
  const nameInput = $('client-name');
  const phoneInput = $('client-phone');
  const noteInput = $('client-note');
  const sendLink = $('send-whatsapp');
  const copyButton = $('copy-message');
  const confirmBox = $('booking-confirm');
  const copyAllButton = $('booking-copy-all');
  const icsButton = $('booking-ics');
  const openNote = $('booking-open-note');
  const referenceField = $('reference-field');
  const referenceList = $('reference-list');
  const referencePreview = $('reference-preview');
  const referencePreviewImg = $('reference-preview-img');
  const referencePreviewName = $('reference-preview-name');
  const referenceClear = $('reference-clear');
  const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const storageKey = 'studio-jl-booking-v3';
  const state = { step: 0, selected: new Set(), date: null, time: null, flexibleDate: false, flexibleTime: false, reference: null };
  /* Referências = trabalhos da galeria (window.STUDIO_LOOKS) + comparações reais autorizadas. */
  const references = new Map();
  if (Array.isArray(window.STUDIO_LOOKS)) {
    for (const look of window.STUDIO_LOOKS) {
      references.set(look.id, {
        name: look.nome,
        service: look.servico,
        image: look.thumb,
        imageAlt: look.descricao || `Referência: ${look.nome}`,
      });
    }
  }
  for (const item of comparacoes) {
    references.set('comparacao-' + item.nome, {
      name: item.nome,
      service: item.servico,
      image: item.depois || '',
      imageAlt: item.descricaoDepois || '',
    });
  }
  const professional = $('professional');
  for (const item of equipe) professional.add(new Option(item.nome, item.id));
  $('professional-field').hidden = !equipe.length;
  professional.addEventListener('change', () => { render(); });
  const selectedProfessional = () => equipe.find(item => item.id === professional.value);
  const selectedReference = () => references.get(state.reference);
  const dateLabel = () => state.flexibleDate ? 'Primeiro dia disponível' : state.date ? prettyDate(state.date) : 'A escolher';
  const timeLabel = () => state.flexibleTime ? 'Horário flexível' : state.time || 'A escolher';
  const hasService = () => state.selected.size > 0;
  const hasDuration = () => hasService() && selectedServices().every(service => Number.isFinite(service.duracaoMin) && service.duracaoMin > 0);

  const zonedNow = () => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: CONFIG.fusoHorario, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date());
    const data = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return {
      date: `${data.year}-${data.month}-${data.day}`,
      minutes: Number(data.hour) * 60 + Number(data.minute),
    };
  };
  const dateParts = key => key.split('-').map(Number);
  const ordinal = key => {
    const [year, month, day] = dateParts(key);
    return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  };
  const dateKey = (year, month, day) => `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const dateFromOrdinal = number => new Date(number * 86400000).toISOString().slice(0, 10);
  const weekday = key => {
    const [year, month, day] = dateParts(key);
    return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  };
  const dateObject = key => {
    const [year, month, day] = dateParts(key);
    return new Date(Date.UTC(year, month - 1, day, 12));
  };
  const prettyDate = key => new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(dateObject(key));
  const monthTitle = (year, month) => {
    const title = new Intl.DateTimeFormat('pt-BR', {
      month: 'long', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, 1, 12)));
    return title.charAt(0).toUpperCase() + title.slice(1);
  };
  const toMinutes = time => {
    const [hour, minute] = time.split(':').map(Number);
    return hour * 60 + minute;
  };
  const toTime = minutes => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  const durationText = minutes => {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return [hours ? `${hours}h` : '', rest ? `${rest}min` : ''].filter(Boolean).join('') || '0min';
  };
  const selectedServices = () => CONFIG.servicos.filter(service => state.selected.has(service.id));
  const totalDuration = () => selectedServices().reduce((total, service) => total + (service.duracaoMin || 0), 0);
  const servicePrice = service => service.preco == null
    ? 'Sob consulta'
    : service.tipoPreco === 'aPartirDe'
      ? `A partir de ${currency.format(service.preco)}`
      : currency.format(service.preco);
  const totalPrice = () => {
    const services = selectedServices();
    const priced = services.filter(service => service.preco != null);
    if (!priced.length) return '';
    const total = priced.reduce((sum, service) => sum + service.preco, 0);
    const prefix = services.some(service => service.tipoPreco === 'aPartirDe') ? 'A partir de ' : '';
    const suffix = services.some(service => service.preco == null) ? ' + itens sob consulta' : '';
    return `${prefix}${currency.format(total)}${suffix}`;
  };

  /* Horário de atendimento: terça a sábado, 9h às 18h; segunda, 14h às 18h somente WhatsApp. */
  const DAY_NAMES = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const OPEN_WINDOWS = {
    1: { inicio: 14 * 60, fim: 18 * 60, whatsapp: true },
    2: { inicio: 9 * 60, fim: 18 * 60, whatsapp: false },
    3: { inicio: 9 * 60, fim: 18 * 60, whatsapp: false },
    4: { inicio: 9 * 60, fim: 18 * 60, whatsapp: false },
    5: { inicio: 9 * 60, fim: 18 * 60, whatsapp: false },
    6: { inicio: 9 * 60, fim: 18 * 60, whatsapp: false },
  };
  function nextOpening(now) {
    const todayWeekday = weekday(now.date);
    for (let offset = 0; offset <= 8; offset++) {
      const day = (todayWeekday + offset) % 7;
      const window = OPEN_WINDOWS[day];
      if (!window) continue;
      if (offset === 0) {
        if (now.minutes >= window.inicio && now.minutes < window.fim) {
          return { open: true, whatsapp: window.whatsapp };
        }
        if (now.minutes < window.inicio) {
          return { open: false, label: `hoje, a partir das ${Math.floor(window.inicio / 60)}h`, whatsapp: window.whatsapp };
        }
        continue;
      }
      const when = offset === 1 ? 'amanhã' : DAY_NAMES[day];
      return { open: false, label: `${when}, a partir das ${Math.floor(window.inicio / 60)}h`, whatsapp: window.whatsapp };
    }
    return { open: false, label: 'terça-feira, a partir das 9h', whatsapp: false };
  }
  function updateOpenNote() {
    if (!openNote) return;
    const info = nextOpening(zonedNow());
    if (info.open) {
      openNote.textContent = info.whatsapp
        ? 'Agora, segunda-feira das 14h às 18h: a equipe está disponível somente para solicitações pelo WhatsApp, sem atendimento presencial.'
        : 'O Studio está em horário de atendimento agora (terça a sábado, das 9h às 18h). A resposta pelo WhatsApp pode levar alguns minutos.';
      return;
    }
    const suffix = info.whatsapp ? ' (segunda-feira, somente pelo WhatsApp)' : '';
    openNote.textContent = `Fora do horário de atendimento no momento. A equipe responde as mensagens recebidas ${info.label}${suffix}. Você pode enviar sua mensagem agora: ela será respondida no próximo horário de atendimento.`;
  }

  const isSelectableDay = key => {
    if (!key) return false;
    const today = zonedNow().date;
    const distance = ordinal(key) - ordinal(today);
    return distance >= 0 && distance <= CONFIG.janelaMaxDias
      && Array.isArray(CONFIG.funcionamento[weekday(key)])
      && CONFIG.funcionamento[weekday(key)].length > 0
      && !CONFIG.diasBloqueados.includes(key);
  };
  const availableSlots = key => {
    if (!key || !isSelectableDay(key) || !hasService()) return [];
    const now = zonedNow();
    const distance = ordinal(key) - ordinal(now.date);
    const minNotice = CONFIG.antecedenciaMinHoras * 60;
    const blocked = (CONFIG.horariosBloqueados[key] || []).map(toMinutes);
    const slots = [];
    for (const period of CONFIG.funcionamento[weekday(key)]) {
      const start = toMinutes(period.inicio);
      const end = toMinutes(period.fim);
      // Sem duração confirmada, cada início é apenas uma preferência, nunca uma vaga garantida.
      const requiredMinutes = hasDuration() ? totalDuration() : CONFIG.intervaloSlotMin;
      for (let minute = start; minute + requiredMinutes <= end; minute += CONFIG.intervaloSlotMin) {
        if (distance * 1440 + minute - now.minutes < minNotice) continue;
        if (blocked.some(block => minute < block + CONFIG.intervaloSlotMin && minute + requiredMinutes > block)) continue;
        slots.push(toTime(minute));
      }
    }
    return [...new Set(slots)];
  };
  const setFeedback = message => { feedback.textContent = message; };
  const monthState = (() => {
    const [year, month] = dateParts(zonedNow().date);
    return { year, month };
  })();

  const maxUnlockedStep = () => !hasService() ? 0
    : state.flexibleDate ? 3
    : !isSelectableDay(state.date) ? 1
      : !state.flexibleTime && !availableSlots(state.date).includes(state.time) ? 2 : 3;

  function saveDraft() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        step: state.step,
        selected: [...state.selected],
        reference: state.reference,
        professional: professional.value,
        flexibleDate: state.flexibleDate,
        flexibleTime: state.flexibleTime,
        date: state.date,
        time: state.time,
        name: nameInput.value,
        phone: phoneInput.value,
        note: noteInput.value,
      }));
    } catch { /* O formulário continua funcional se o navegador bloquear o armazenamento. */ }
  }

  function restoreDraft() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      if (!saved || typeof saved !== 'object') return;
      const validIds = new Set(CONFIG.servicos.map(service => service.id));
      state.selected = new Set(Array.isArray(saved.selected) ? saved.selected.filter(id => validIds.has(id)) : []);
      state.date = typeof saved.date === 'string' && isSelectableDay(saved.date) ? saved.date : null;
      state.time = typeof saved.time === 'string' && availableSlots(state.date).includes(saved.time) ? saved.time : null;
      state.flexibleDate = saved.flexibleDate === true;
      state.flexibleTime = state.flexibleDate || saved.flexibleTime === true;
      state.reference = state.selected.has(references.get(saved.reference)?.service) ? saved.reference : null;
      professional.value = equipe.some(item => item.id === saved.professional) ? saved.professional : '';
      if (state.date) [monthState.year, monthState.month] = dateParts(state.date);
      nameInput.value = typeof saved.name === 'string' ? saved.name.slice(0, 80) : '';
      phoneInput.value = typeof saved.phone === 'string' ? formatPhone(saved.phone) : '';
      noteInput.value = typeof saved.note === 'string' ? saved.note.slice(0, 300) : '';
      state.step = Number.isInteger(saved.step) ? Math.max(0, Math.min(saved.step, maxUnlockedStep())) : 0;
    } catch { /* Um rascunho inválido não impede uma nova solicitação. */ }
  }

  function renderServices() {
    serviceList.replaceChildren();
    for (const service of CONFIG.servicos) {
      const label = document.createElement('label');
      label.className = 'service-option';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = service.id;
      input.checked = state.selected.has(service.id);
      const copy = document.createElement('span');
      copy.className = 'service-option-copy';
      const title = document.createElement('strong');
      title.textContent = service.nome;
      copy.append(title);
      if (Number.isFinite(service.duracaoMin) && service.duracaoMin > 0) {
        const duration = document.createElement('small');
        duration.textContent = `Duração estimada: ${durationText(service.duracaoMin)}`;
        copy.append(duration);
      }
      const side = document.createElement('span');
      side.className = 'service-option-side';
      const price = document.createElement('span');
      price.textContent = servicePrice(service);
      const check = document.createElement('span');
      check.className = 'service-check';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';
      side.append(price, check);
      label.append(input, copy, side);
      serviceList.append(label);
    }
  }

  function renderCalendar() {
    const { year, month } = monthState;
    $('calendar-month').textContent = monthTitle(year, month);
    calendarDays.replaceChildren();
    const firstDayOffset = (weekday(dateKey(year, month, 1)) + 6) % 7;
    for (let index = 0; index < firstDayOffset; index++) {
      const blank = document.createElement('span');
      blank.className = 'calendar-blank';
      calendarDays.append(blank);
    }
    const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const today = zonedNow().date;
    for (let day = 1; day <= count; day++) {
      const key = dateKey(year, month, day);
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.date = key;
      button.textContent = String(day);
      button.setAttribute('aria-label', prettyDate(key));
      button.setAttribute('aria-pressed', String(state.date === key));
      button.disabled = !isSelectableDay(key) || (key === today && availableSlots(key).length === 0);
      calendarDays.append(button);
    }
    const now = zonedNow().date;
    const firstCurrentMonth = ordinal(dateKey(...dateParts(now).slice(0, 2), 1));
    const lastMonth = dateFromOrdinal(ordinal(now) + CONFIG.janelaMaxDias).slice(0, 7);
    $('previous-month').disabled = ordinal(dateKey(year, month, 1)) <= firstCurrentMonth;
    $('next-month').disabled = `${year}-${String(month).padStart(2, '0')}` >= lastMonth;
  }

  function renderSlots() {
    slotsContainer.replaceChildren();
    $('selected-day-label').textContent = state.date
      ? `Data escolhida: ${prettyDate(state.date)}. ${hasDuration() ? 'Horários sugeridos conforme a duração estimada.' : 'Escolha um horário de preferência; a equipe confirma a disponibilidade e a duração.'}`
      : '';
    const slots = availableSlots(state.date);
    $('no-slots').hidden = slots.length > 0;
    for (const time of slots) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.time = time;
      button.textContent = time;
      button.setAttribute('aria-pressed', String(state.time === time));
      slotsContainer.append(button);
    }
    if (state.time && !slots.includes(state.time)) state.time = null;
  }

  function renderReferences() {
    if (!referenceField) return;
    if (state.reference && !(state.selected.has(references.get(state.reference)?.service))) {
      state.reference = null;
    }
    const compatible = [...references.entries()].filter(([, reference]) => state.selected.has(reference.service));
    referenceField.hidden = compatible.length === 0;
    referenceList.replaceChildren();

    for (const [id, reference] of compatible) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'reference-option';
      button.dataset.reference = id;
      button.setAttribute('aria-pressed', String(state.reference === id));
      if (reference.image) {
        const image = document.createElement('img');
        image.src = reference.image;
        image.alt = '';
        image.width = 104;
        image.height = 130;
        image.loading = 'lazy';
        image.decoding = 'async';
        button.append(image);
      }
      const label = document.createElement('span');
      label.textContent = reference.name;
      button.append(label);
      button.addEventListener('click', () => {
        state.reference = state.reference === id ? null : id;
        setFeedback('');
        render();
        const buttons = [...referenceList.querySelectorAll('.reference-option')];
        (buttons.find(item => item.dataset.reference === id) || buttons[0])?.focus({ preventScroll: true });
      });
      referenceList.append(button);
    }

    const current = selectedReference();
    referencePreview.hidden = !current;
    if (current) {
      referencePreviewName.textContent = current.name;
      if (current.image) {
        referencePreviewImg.src = current.image;
        referencePreviewImg.alt = current.imageAlt || `Referência: ${current.name}`;
        referencePreviewImg.hidden = false;
      } else {
        referencePreviewImg.removeAttribute('src');
        referencePreviewImg.hidden = true;
      }
    }
  }

  function renderSummary() {
    const services = selectedServices();
    const reference = selectedReference();
    $('summary-ref-row').hidden = !reference;
    $('summary-ref').textContent = reference ? reference.name : '—';
    const summary = $('summary-services');
    summary.replaceChildren();
    if (services.length) {
      const list = document.createElement('ul');
      for (const service of services) {
        const item = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = service.nome;
        const price = document.createElement('span');
        price.textContent = servicePrice(service);
        item.append(name, price);
        list.append(item);
      }
      summary.append(list);
    } else {
      const empty = document.createElement('p');
      empty.textContent = 'Escolha seus serviços para começar.';
      summary.append(empty);
    }
    $('summary-date').textContent = dateLabel();
    $('summary-time').textContent = timeLabel();
    $('summary-duration').textContent = hasDuration() ? durationText(totalDuration()) : 'A confirmar';
    $('summary-price-row').hidden = !totalPrice();
    $('summary-price').textContent = totalPrice();
    $('mobile-summary-text').textContent = services.length
      ? `${services.length} ${services.length === 1 ? 'serviço selecionado' : 'serviços selecionados'}${hasDuration() ? ` (${durationText(totalDuration())})` : ''}`
      : 'Escolha os serviços';
    $('mobile-summary-value').textContent = totalPrice();
  }

  function renderReview() {
    const review = $('final-review');
    review.replaceChildren();
    const heading = document.createElement('strong');
    heading.textContent = 'Sua escolha';
    review.append(heading);
    const services = selectedServices();
    const reference = selectedReference();
    const prof = selectedProfessional();
    const rows = [];
    if (services.length) rows.push(`Serviços: ${services.map(service => service.nome).join(', ')}`);
    if (reference) rows.push(`Referência: ${reference.name}`);
    if (prof) rows.push(`Profissional: ${prof.nome}`);
    rows.push(`Data: ${dateLabel()}`);
    rows.push(state.flexibleTime
      ? 'Horário: flexível (a equipe sugere o melhor horário disponível)'
      : state.time ? `Horário: ${state.time} (preferência; a equipe confirma a disponibilidade)` : 'Horário: a escolher');
    rows.push(hasDuration() ? `Duração estimada: ${durationText(totalDuration())}` : 'Duração: a confirmar com a equipe');
    rows.push(totalPrice() ? `Valor: ${totalPrice()}` : 'Valor: a confirmar pelo WhatsApp');
    for (const text of rows) {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      review.append(paragraph);
    }
  }

  const digits = value => value.replace(/\D/g, '');
  const validName = () => nameInput.value.trim().length >= 2;
  const validPhone = () => digits(phoneInput.value).length === 11;
  function formatPhone(value) {
    const rawDigits = digits(value);
    const valueDigits = (rawDigits.length === 13 && rawDigits.startsWith('55') ? rawDigits.slice(2) : rawDigits).slice(0, 11);
    if (valueDigits.length <= 2) return valueDigits ? `(${valueDigits}` : '';
    if (valueDigits.length <= 7) return `(${valueDigits.slice(0, 2)}) ${valueDigits.slice(2)}`;
    return `(${valueDigits.slice(0, 2)}) ${valueDigits.slice(2, 7)}-${valueDigits.slice(7)}`;
  }

  function timePreferenceText() {
    if (state.flexibleTime) return 'flexível (a equipe sugere o melhor horário disponível)';
    if (state.time) return `${state.time} (horário de preferência; a equipe confirma a disponibilidade)`;
    return 'a combinar';
  }

  function messageText() {
    const prof = selectedProfessional();
    const reference = selectedReference();
    const lines = [
      'Oi, Studio JL! Gostaria de solicitar um horário.',
      '',
      `Nome: ${nameInput.value.trim()}`,
      `Telefone: ${phoneInput.value.trim()}`,
      `Data de preferência: ${dateLabel()}`,
      `Horário de preferência: ${timePreferenceText()}`,
    ];
    if (hasDuration()) lines.push(`Duração estimada dos serviços: ${durationText(totalDuration())}`);
    lines.push(
      '',
      'Serviços desejados:',
      ...selectedServices().map(service => `• ${service.nome}: ${servicePrice(service)}`),
    );
    if (prof) lines.push(`Preferência de profissional: ${prof.nome}`);
    if (reference) lines.push(`Referência do site: ${reference.name} (vou anexar a foto junto no WhatsApp)`);
    if (totalPrice()) lines.push('', `Valor indicado: ${totalPrice()}`);
    if (noteInput.value.trim()) lines.push('', `Observação: ${noteInput.value.trim()}`);
    lines.push('', 'Vocês conseguem confirmar a disponibilidade e me orientar sobre o valor e a duração? Agradeço!');
    return lines.join('\n');
  }

  function validBooking() {
    return hasService()
      && maxUnlockedStep() === 3
      && validName() && validPhone();
  }

  function updateSendLink() {
    const valid = validBooking();
    sendLink.setAttribute('aria-disabled', String(!valid));
    if (valid) {
      sendLink.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(messageText())}`;
      sendLink.tabIndex = 0;
    } else {
      sendLink.removeAttribute('href');
      sendLink.tabIndex = -1;
    }
    copyButton.disabled = !valid;
    if (copyAllButton) copyAllButton.disabled = !valid;
    if (!valid && confirmBox) confirmBox.hidden = true;
    if (icsButton) icsButton.hidden = !(valid && Boolean(state.date) && !state.flexibleDate);
  }

  function render() {
    renderCalendar();
    renderSlots();
    renderReferences();
    renderSummary();
    renderReview();
    updateSendLink();
    updateOpenNote();
    state.step = Math.min(state.step, maxUnlockedStep());
    panels.forEach((panel, index) => { panel.hidden = index !== state.step; });
    indicators.forEach((indicator, index) => {
      if (index === state.step) indicator.setAttribute('aria-current', 'step');
      else indicator.removeAttribute('aria-current');
      indicator.classList.toggle('is-complete', index < state.step);
      indicator.querySelector('button').disabled = index > maxUnlockedStep();
    });
    panels.forEach((panel, index) => {
      const button = panel.querySelector('[data-next]');
      if (button) button.disabled = index === 0 && !hasService()
        || index === 1 && !state.date
        || index === 2 && !state.time;
    });
    saveDraft();
  }

  referenceClear?.addEventListener('click', () => {
    state.reference = null;
    setFeedback('');
    render();
    referenceList.querySelector('.reference-option')?.focus({ preventScroll: true });
  });
  $('flexible-date').addEventListener('click', () => {
    state.date = null;
    state.time = null;
    state.flexibleDate = true;
    state.flexibleTime = true;
    track('agendamento_data', { data: 'flexivel' });
    changeStep(3);
  });
  $('flexible-time').addEventListener('click', () => {
    state.time = null;
    state.flexibleTime = true;
    track('agendamento_horario', { horario: 'flexivel' });
    changeStep(3);
  });
  function changeStep(next) {
    if (next === 2 && state.flexibleDate) next = 1;
    if (next < 0 || next >= panels.length) return;
    const changed = next !== state.step;
    state.step = next;
    setFeedback('');
    render();
    if (changed) track('agendamento_etapa', { etapa: next + 1 });
    panels[next].querySelector('h2').focus({ preventScroll: true });
    panels[next].scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }

  document.querySelectorAll('[data-step-target]').forEach(button => button.addEventListener('click', () => {
    if (!button.disabled) changeStep(Number(button.dataset.stepTarget));
  }));
  serviceList.addEventListener('change', event => {
    if (!event.target.matches('input[type="checkbox"]')) return;
    if (event.target.checked) state.selected.add(event.target.value);
    else state.selected.delete(event.target.value);
    if (!state.selected.has(selectedReference()?.service)) state.reference = null;
    const hadTime = Boolean(state.time);
    if (state.time && !availableSlots(state.date).includes(state.time)) state.time = null;
    setFeedback(hadTime && !state.time ? 'Os serviços mudaram. Escolha outro horário.' : '');
    track('agendamento_servico', { servicos: [...state.selected] });
    render();
  });
  calendarDays.addEventListener('click', event => {
    const button = event.target.closest('button[data-date]');
    if (!button || button.disabled) return;
    state.flexibleDate = false;
    state.flexibleTime = false;
    state.date = button.dataset.date;
    state.time = null;
    setFeedback('');
    track('agendamento_data', { data: state.date });
    render();
    calendarDays.querySelector(`button[data-date="${state.date}"]`).focus({ preventScroll: true });
  });
  calendarDays.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    const current = document.activeElement;
    if (!current.matches('button[data-date]')) return;
    event.preventDefault();
    const enabled = [...calendarDays.querySelectorAll('button[data-date]:not(:disabled)')];
    if (event.key === 'Home') return enabled[0]?.focus();
    if (event.key === 'End') return enabled.at(-1)?.focus();
    const movement = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    let target = ordinal(current.dataset.date) + movement;
    for (let attempt = 0; attempt < 31; attempt++, target += movement) {
      const next = calendarDays.querySelector(`button[data-date="${dateFromOrdinal(target)}"]`);
      if (!next) break;
      if (!next.disabled) { next.focus(); break; }
    }
  });
  for (const [id, delta] of [['previous-month', -1], ['next-month', 1]]) {
    $(id).addEventListener('click', () => {
      const monthStart = new Date(Date.UTC(monthState.year, monthState.month - 1 + delta, 1));
      monthState.year = monthStart.getUTCFullYear();
      monthState.month = monthStart.getUTCMonth() + 1;
      renderCalendar();
    });
  }
  slotsContainer.addEventListener('click', event => {
    const button = event.target.closest('button[data-time]');
    if (!button) return;
    state.flexibleTime = false;
    state.time = button.dataset.time;
    setFeedback('');
    track('agendamento_horario', { horario: state.time });
    render();
    slotsContainer.querySelector(`button[data-time="${state.time}"]`).focus({ preventScroll: true });
  });
  document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => {
    if (state.step === 0 && !hasService()) return setFeedback('Selecione ao menos um serviço.');
    if (state.step === 1 && !state.date) return setFeedback('Escolha uma data.');
    if (state.step === 2 && !state.time) return setFeedback('Escolha um horário.');
    changeStep(state.step + 1);
  }));
  document.querySelectorAll('[data-previous]').forEach(button => button.addEventListener('click', () => changeStep(state.step - 1)));
  phoneInput.addEventListener('input', () => {
    phoneInput.value = formatPhone(phoneInput.value);
    updateSendLink();
    saveDraft();
  });
  for (const [field, valid, hint] of [[nameInput, validName, 'Informe seu nome completo.'], [phoneInput, validPhone, 'Digite seu número de celular com DDD.']]) {
    field.addEventListener('blur', () => {
      field.setAttribute('aria-invalid', String(!valid()));
      setFeedback(valid() ? '' : hint);
    });
    field.addEventListener('input', () => {
      field.removeAttribute('aria-invalid');
      setFeedback('');
    });
  }
  nameInput.addEventListener('input', () => { updateSendLink(); saveDraft(); });
  noteInput.addEventListener('input', () => { updateSendLink(); saveDraft(); });

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* tenta o método antigo abaixo */ }
    try {
      const temporary = document.createElement('textarea');
      temporary.value = text;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.append(temporary);
      temporary.select();
      const copied = document.execCommand('copy');
      temporary.remove();
      return copied;
    } catch { return false; }
  }

  copyButton.addEventListener('click', async () => {
    if (!validBooking()) return;
    const ok = await copyToClipboard(messageText());
    if (!ok) {
      return setFeedback(`Não foi possível copiar. Anote o número ${CONFIG.whatsappExibicao} ou use o botão de WhatsApp.`);
    }
    setFeedback('Mensagem copiada. Abra o WhatsApp e cole na conversa com o Studio.');
    track('agendamento_copiar', { tipo: 'mensagem' });
  });
  copyAllButton?.addEventListener('click', async () => {
    if (!validBooking()) return;
    const ok = await copyToClipboard(`${CONFIG.whatsappExibicao}\n\n${messageText()}`);
    if (!ok) {
      return setFeedback(`Não foi possível copiar. Anote o número ${CONFIG.whatsappExibicao} e use “Copiar mensagem”.`);
    }
    setFeedback('Número e mensagem copiados. Abra o WhatsApp, procure a conversa com o Studio e cole.');
    track('agendamento_copiar', { tipo: 'numero_e_mensagem' });
  });
  sendLink.addEventListener('click', event => {
    if (!validBooking()) {
      event.preventDefault();
      return;
    }
    if (confirmBox) confirmBox.hidden = false;
    setFeedback('');
    track('agendamento_whatsapp', {
      servicos: [...state.selected],
      data: state.flexibleDate ? 'flexivel' : state.date,
      horario: state.flexibleTime ? 'flexivel' : state.time,
    });
  });

  /* Arquivo .ics: lembrete da preferência de data/horário, marcado como "a confirmar". */
  const pad2 = number => String(number).padStart(2, '0');
  const icsEscape = value => String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
  function buildIcs() {
    if (!state.date) return '';
    const [year, month, day] = dateParts(state.date);
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Studio JL Beauty & Co.//Solicitacao de horario//PT-BR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:solicitacao-${state.date}-${Date.now()}@studio-jl-beautyco`,
      `DTSTAMP:${stamp}`,
    ];
    const title = 'Solicitação de horário — Studio JL Beauty & Co. (a confirmar)';
    const hasTime = Boolean(state.time) && !state.flexibleTime;
    if (hasTime) {
      const [hour, minute] = state.time.split(':').map(Number);
      const endTotal = hour * 60 + minute + 30;
      const start = `${year}${pad2(month)}${pad2(day)}T${pad2(hour)}${pad2(minute)}00`;
      const end = `${year}${pad2(month)}${pad2(day)}T${pad2(Math.floor(endTotal / 60))}${pad2(endTotal % 60)}00`;
      lines.push(`DTSTART;TZID=${CONFIG.fusoHorario}:${start}`, `DTEND;TZID=${CONFIG.fusoHorario}:${end}`);
    } else {
      const next = new Date(Date.UTC(year, month - 1, day + 1));
      lines.push(
        `DTSTART;VALUE=DATE:${year}${pad2(month)}${pad2(day)}`,
        `DTEND;VALUE=DATE:${next.getUTCFullYear()}${pad2(next.getUTCMonth() + 1)}${pad2(next.getUTCDate())}`,
      );
    }
    const description = [
      'Lembrete da sua preferência de dia e horário.',
      'O horário só fica reservado quando a equipe do Studio confirmar pelo WhatsApp.',
      '',
      messageText(),
    ].join('\n');
    lines.push(
      `SUMMARY:${icsEscape(title)}`,
      `DESCRIPTION:${icsEscape(description)}`,
      `LOCATION:${icsEscape('Av. Mangalô, 1182, Setor Morada do Sol, Goiânia, GO')}`,
    );
    if (hasTime) {
      lines.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:-PT2H',
        `DESCRIPTION:${icsEscape('Lembrete: sua solicitação de horário no Studio JL é uma preferência. Confirme pelo WhatsApp.')}`,
        'END:VALARM',
      );
    }
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }
  icsButton?.addEventListener('click', () => {
    if (!validBooking() || !state.date || state.flexibleDate) return;
    const blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `studio-jl-solicitacao-${state.date}.ics`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    setFeedback('Lembrete .ics baixado. Abra o arquivo para adicionar à sua agenda; o horário continua sujeito à confirmação da equipe.');
    track('agendamento_ics', { data: state.date, horario: state.flexibleTime ? 'flexivel' : state.time });
  });

  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  $('booking-year').textContent = new Date().getFullYear();
  if (CONFIG.servicos.length) {
    const ids = CONFIG.servicos.map(service => service.id);
    if (new Set(ids).size !== ids.length || CONFIG.servicos.some(service => service.duracaoMin != null && (!Number.isFinite(service.duracaoMin) || service.duracaoMin <= 0))) {
      throw new Error('CONFIG.servicos: IDs únicos e duração positiva quando informada são obrigatórios.');
    }
  }
  restoreDraft();
  const entry = new URL(location.href);
  const professionalId = entry.searchParams.get('profissional');
  if (equipe.some(item => item.id === professionalId)) {
    professional.value = professionalId;
    state.step = 0;
    entry.searchParams.delete('profissional');
    history.replaceState(null, '', entry);
  }
  const serviceId = entry.searchParams.get('servico');
  const referenceParam = entry.searchParams.has('comparacao')
    ? 'comparacao-' + entry.searchParams.get('comparacao') : entry.searchParams.get('ref');
  const referenceEntry = references.get(referenceParam);
  if (CONFIG.servicos.some(service => service.id === serviceId)) {
    state.selected.add(serviceId);
    state.step = 0;
    entry.searchParams.delete('comparacao');
    state.reference = referenceEntry?.service === serviceId ? referenceParam : null;
    if (state.time && !availableSlots(state.date).includes(state.time)) state.time = null;
    entry.searchParams.delete('servico');
    entry.searchParams.delete('ref');
    history.replaceState(null, '', entry);
  } else if (referenceEntry && CONFIG.servicos.some(service => service.id === referenceEntry.service)) {
    state.selected.add(referenceEntry.service);
    state.reference = referenceParam;
    state.step = 0;
    if (state.time && !availableSlots(state.date).includes(state.time)) state.time = null;
    entry.searchParams.delete('comparacao');
    entry.searchParams.delete('ref');
    history.replaceState(null, '', entry);
  }
  if (state.selected.size) {
    track('agendamento_entrada', { servicos: [...state.selected], referencia: state.reference || '' });
  }
  renderServices();
  render();
})();
