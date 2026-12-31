/* =====================================================================
   Guia rápido: "Qual serviço combina com o meu cabelo?"
   Mini-fluxo de 3 perguntas com sugestão de caminho e envio opcional
   das respostas para o WhatsApp. Sem dependências externas.
   ===================================================================== */
(() => {
  'use strict';

  const app = document.getElementById('guia-app');
  if (!app) return;

  const WHATSAPP = '5562998634371';
  const track = (name, detail) => {
    if (typeof window.StudioTrack === 'function') window.StudioTrack(name, detail);
  };

  const PERGUNTAS = [
    {
      id: 'objetivo',
      titulo: 'Qual é o seu objetivo agora?',
      ajuda: 'Escolha o que mais combina com o que você quer mudar no cabelo.',
      opcoes: [
        { valor: 'iluminar', rotulo: 'Iluminar o visual', desc: 'Mechas, morena iluminada ou um loiro novo.' },
        { valor: 'cor', rotulo: 'Mudar ou renovar a cor', desc: 'Coloração, retoque de raiz ou um tom diferente.' },
        { valor: 'corte', rotulo: 'Cortar ou dar forma', desc: 'Manutenção, camadas ou uma mudança de corte.' },
        { valor: 'tratar', rotulo: 'Recuperar a saúde dos fios', desc: 'Ressecamento, quebra ou falta de brilho.' },
        { valor: 'volume', rotulo: 'Ganhar comprimento ou volume', desc: 'Mega Hair para mais fios e comprimento.' },
        { valor: 'evento', rotulo: 'Produção para um evento', desc: 'Penteado e maquiagem para uma ocasião.' },
      ],
    },
    {
      id: 'historico',
      titulo: 'Como está o histórico do seu cabelo?',
      ajuda: 'Pense no que já foi feito nos fios, não só no que está visível hoje.',
      opcoes: [
        { valor: 'virgem', rotulo: 'Virgem, sem química', desc: 'Nunca passou por tinta, descoloração ou alisamento.' },
        { valor: 'tinta', rotulo: 'Já tenho tinta ou mechas', desc: 'Coloração ou iluminado feito há mais de um mês.' },
        { valor: 'loiro', rotulo: 'Está descolorido ou loiro', desc: 'Fios clareados que precisam de manutenção.' },
        { valor: 'dano', rotulo: 'Química recente ou fios danificados', desc: 'Química nas últimas semanas, quebra ou muito ressecamento.' },
      ],
    },
    {
      id: 'tempo',
      titulo: 'Quanto tempo você tem para o atendimento?',
      ajuda: 'Serve para sugerir um caminho que caiba na sua rotina.',
      opcoes: [
        { valor: 'curto', rotulo: 'Até 1h30', desc: 'Um intervalo curto na agenda.' },
        { valor: 'medio', rotulo: 'Entre 2h e 3h', desc: 'Uma manhã ou o começo da tarde.' },
        { valor: 'longo', rotulo: 'Pode levar o dia todo', desc: 'Tenho folga para um atendimento mais longo.' },
        { valor: 'nao-sei', rotulo: 'Não sei, depende do que for preciso', desc: 'Prefiro a orientação da equipe.' },
      ],
    },
  ];

  const CAMINHOS = {
    iluminar: {
      servico: 'mechas-loiros',
      titulo: 'Mechas e iluminado, com avaliação antes',
      texto: 'Seu objetivo pede um desenho de cor: mechas, morena iluminada ou um loiro mais marcado. A avaliação dos fios define o tom e quantas etapas são necessárias para chegar lá sem comprometer o cabelo.',
      passos: ['Avaliação dos fios e teste de mecha', 'Tratamento de preparação, se os fios pedirem', 'Mechas ou iluminado no ritmo que o cabelo aguentar'],
    },
    cor: {
      servico: 'coloracao',
      titulo: 'Coloração ou retoque de raiz',
      texto: 'Para renovar o tom ou mudar de cor mantendo os fios saudáveis, a avaliação define se basta uma coloração ou se vale combinar com um tratamento.',
      passos: ['Avaliação da cor atual e do histórico dos fios', 'Escolha do tom junto com você', 'Coloração ou retoque de raiz com orientação de manutenção'],
    },
    corte: {
      servico: 'corte',
      titulo: 'Corte pensado para o seu dia a dia',
      texto: 'O corte certo considera o formato do rosto, a textura dos fios e o tempo que você tem para finalizar em casa. Se os fios estiverem ressecados, dá para combinar com um tratamento na mesma visita.',
      passos: ['Conversa sobre comprimento, camadas e rotina', 'Corte na medida do que você consegue manter em casa', 'Orientação de finalização e cuidados'],
    },
    tratar: {
      servico: 'tratamento',
      titulo: 'Tratamento capilar escolhido após avaliação',
      texto: 'Ressecamento, quebra e falta de brilho podem ter causas diferentes. A avaliação identifica o que os seus fios precisam para o tratamento ser eficaz, e não só uma hidratação passageira.',
      passos: ['Diagnóstico dos fios e do couro cabeludo', 'Protocolo de tratamento conforme a necessidade', 'Plano de manutenção em casa e retorno no intervalo combinado'],
    },
    volume: {
      servico: 'mega-hair',
      titulo: 'Mega Hair para mais comprimento ou volume',
      texto: 'O Mega Hair devolve comprimento e volume, mas o resultado depende de uma avaliação cuidadosa dos fios naturais e da manutenção. A equipe explica o método, os cuidados e o investimento antes de você decidir.',
      passos: ['Avaliação dos fios naturais e da rotina', 'Definição de comprimento, volume e método', 'Orientações de manutenção e retorno'],
    },
    evento: {
      servico: 'penteado',
      titulo: 'Penteado e maquiagem para a sua ocasião',
      texto: 'Para noivas, formaturas, eventos e ensaios, o ideal é escolher o visual junto com a equipe a partir das suas referências e da ocasião. Penteado e maquiagem podem ser combinados no mesmo atendimento, se a agenda permitir.',
      passos: ['Envio de referências pelo WhatsApp', 'Escolha do penteado e da maquiagem', 'Solicitação de horário para a ocasião, confirmada pela equipe'],
    },
  };

  const respostas = { objetivo: null, historico: null, tempo: null };
  let passo = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(d, size = 16) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    svg.append(path);
    return svg;
  }

  function optionLabel(perguntaId, valor) {
    const pergunta = PERGUNTAS.find(item => item.id === perguntaId);
    return pergunta?.opcoes.find(opcao => opcao.valor === valor)?.rotulo || '';
  }

  function recomendar() {
    const base = CAMINHOS[respostas.objetivo];
    const passos = [...base.passos];
    let alerta = '';
    let nota = '';

    if (respostas.historico === 'dano' && respostas.objetivo !== 'tratar') {
      passos.unshift('Avaliação cuidadosa antes de qualquer nova química');
    }

    if (respostas.objetivo === 'iluminar' && respostas.historico === 'dano') {
      alerta = 'Existe química recente ou dano nos fios. Por isso, a equipe pode indicar um tratamento antes de clarear: o plano é feito em etapas para não comprometer o cabelo.';
    } else if (respostas.objetivo === 'iluminar' && respostas.historico === 'loiro') {
      alerta = 'Como os fios já estão descoloridos, a avaliação define o que dá para ajustar com segurança, muitas vezes com tratamento e retoque, sem clarear tudo de novo.';
    } else if (respostas.objetivo === 'iluminar' && respostas.historico === 'tinta') {
      alerta = 'Já ter tinta ou mechas não impede um novo iluminado: a equipe avalia o que está nos fios para escolher a técnica e o tom certos.';
    } else if (respostas.objetivo === 'cor' && respostas.historico === 'dano') {
      alerta = 'Com química recente ou fios danificados, a prioridade é recuperar o cabelo. A equipe pode indicar um tratamento antes de colorir de novo.';
    } else if (respostas.objetivo === 'cor' && respostas.historico === 'loiro') {
      alerta = 'Sobre fios descoloridos, a coloração pede atenção extra para não ressecar. A avaliação indica o tom e o cuidado necessários.';
    } else if (respostas.objetivo === 'volume' && respostas.historico === 'dano') {
      alerta = 'Fios danificados pedem uma avaliação criteriosa antes do Mega Hair: a equipe verifica se é possível instalar agora ou se vale fortalecer os fios antes.';
    }

    if (respostas.tempo === 'curto') {
      nota = 'Com até 1h30 na agenda, use a avaliação para definir o primeiro passo. Serviços mais longos podem ser divididos em etapas.';
    } else if (respostas.tempo === 'longo' && respostas.historico !== 'dano' && respostas.objetivo !== 'evento') {
      nota = 'Com o dia mais livre, vale perguntar à equipe se dá para combinar mais de um serviço na mesma visita.';
    } else if (respostas.tempo === 'nao-sei') {
      nota = 'Sem problema não saber o tempo: a duração é confirmada pela equipe pelo WhatsApp depois da avaliação.';
    }

    return { ...base, passos, alerta, nota };
  }

  function progress(current) {
    const bar = el('div', 'quiz-progress');
    bar.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < PERGUNTAS.length; i++) bar.append(el('span', i <= current ? 'is-done' : ''));
    return bar;
  }

  function focusHeading(node) {
    requestAnimationFrame(() => node.focus({ preventScroll: false }));
  }

  function renderQuestion(shouldFocus = false) {
    const pergunta = PERGUNTAS[passo];
    const wrap = el('div', 'quiz-step');
    wrap.append(progress(passo));
    wrap.append(el('p', 'quiz-kicker', `Pergunta ${passo + 1} de ${PERGUNTAS.length}`));
    const heading = el('h3', 'quiz-question', pergunta.titulo);
    heading.id = 'quiz-question';
    heading.tabIndex = -1;
    wrap.append(heading, el('p', 'quiz-help', pergunta.ajuda));

    const options = el('div', 'quiz-options');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-labelledby', 'quiz-question');
    pergunta.opcoes.forEach(opcao => {
      const button = el('button', 'quiz-option');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(respostas[pergunta.id] === opcao.valor));
      button.append(el('strong', '', opcao.rotulo), el('small', '', opcao.desc));
      button.addEventListener('click', () => {
        respostas[pergunta.id] = opcao.valor;
        track('guia_resposta', { pergunta: pergunta.id, resposta: opcao.valor });
        if (passo < PERGUNTAS.length - 1) {
          passo += 1;
          renderQuestion(true);
        } else {
          renderResult();
        }
      });
      options.append(button);
    });
    wrap.append(options);

    if (passo > 0) {
      const back = el('button', 'quiz-back');
      back.type = 'button';
      back.append(icon('M20 12H4m7-7-7 7 7 7', 15), document.createTextNode('Voltar para a pergunta anterior'));
      back.addEventListener('click', () => {
        passo -= 1;
        renderQuestion(true);
      });
      wrap.append(back);
    }

    app.replaceChildren(wrap);
    /* Só move o foco depois de uma interação; no carregamento da página
       isso arrastaria a pessoa para o guia sem ela ter pedido. */
    if (shouldFocus) focusHeading(heading);
  }

  function renderResult() {
    const resultado = recomendar();
    const wrap = el('div', 'quiz-result');
    wrap.append(progress(PERGUNTAS.length));
    wrap.append(el('p', 'quiz-kicker', 'Sugestão do guia'));

    const title = el('h3', 'quiz-result-title', resultado.titulo);
    title.tabIndex = -1;
    wrap.append(title);
    wrap.append(el('p', 'quiz-result-text', resultado.texto));
    wrap.append(el('p', 'quiz-result-sub', 'O que esperar da avaliação'));

    const list = el('ul', 'quiz-result-list');
    resultado.passos.forEach(item => list.append(el('li', '', item)));
    wrap.append(list);

    if (resultado.alerta) wrap.append(el('p', 'quiz-alert', resultado.alerta));
    if (resultado.nota) wrap.append(el('p', 'quiz-note', resultado.nota));

    const resumo = [
      `Objetivo: ${optionLabel('objetivo', respostas.objetivo)}`,
      `Histórico do cabelo: ${optionLabel('historico', respostas.historico)}`,
      `Tempo disponível: ${optionLabel('tempo', respostas.tempo)}`,
    ];
    const answers = el('p', 'quiz-note', `Suas respostas: ${resumo.map(item => item.split(': ')[1]).join('; ')}.`);
    wrap.append(answers);

    const cta = el('div', 'cta-row');
    const book = el('a', 'btn', 'Solicitar horário com esta sugestão');
    book.href = `agendamento.html?servico=${encodeURIComponent(resultado.servico)}`;
    book.append(icon('M5 19 19 5M6 5h13v13'));
    book.addEventListener('click', () => track('guia_solicitar_horario', { servico: resultado.servico }));
    const message = [
      'Oi, Studio JL! Respondi ao guia rápido do site:',
      `• ${resumo[0]}`,
      `• ${resumo[1]}`,
      `• ${resumo[2]}`,
      `Caminho sugerido: ${resultado.titulo}.`,
      'Podem me orientar sobre os próximos passos?',
    ].join('\n');
    const send = el('a', 'btn btn--wa', 'Enviar respostas pelo WhatsApp');
    send.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
    send.target = '_blank';
    send.rel = 'noopener noreferrer';
    send.addEventListener('click', () => track('guia_enviar_whatsapp', { servico: resultado.servico }));
    cta.append(book, send);
    wrap.append(cta);
    wrap.append(el('p', 'builder-note quiz-cta-note', 'A solicitação de horário é uma preferência: a equipe confirma a disponibilidade pelo WhatsApp.'));

    const foot = el('div', 'quiz-result-foot');
    const restart = el('button', 'quiz-restart', 'Refazer o guia');
    restart.type = 'button';
    restart.addEventListener('click', () => {
      respostas.objetivo = null;
      respostas.historico = null;
      respostas.tempo = null;
      passo = 0;
      track('guia_reiniciar');
      renderQuestion(true);
    });
    foot.append(restart);
    wrap.append(foot);

    app.replaceChildren(wrap);
    focusHeading(title);
    if (reduceMotion.matches) wrap.scrollIntoView({ block: 'nearest' });
    track('guia_resultado', { servico: resultado.servico });
  }

  renderQuestion();
})();
