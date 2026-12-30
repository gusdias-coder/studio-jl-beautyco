# Studio JL Beauty&Co. — site

Site estático do Studio JL Beauty&Co. (Setor Morada do Sol, Goiânia-GO), feito em HTML, CSS e JavaScript puros, sem compilação, sem bibliotecas de interface e sem módulos ES. Abra `index.html` no navegador para visualizar ou sirva esta pasta em um servidor local.

## Estrutura

- `index.html`: página principal com seções, metadados, Open Graph, JSON-LD (`HairSalon` + `FAQPage`) e diálogo de ampliação da galeria.
- `agendamento.html`: solicitação de horário em quatro etapas.
- `assets/css/style.css`: identidade visual, componentes, efeito de vidro (barras e botões) e layouts responsivos.
- `assets/css/agendamento.css`: estilos específicos da página de solicitação.
- `assets/js/studio.js`: dados editáveis (`studioContent`, `studioComparacoesDemo`, `STUDIO_SERVICOS`, `STUDIO_LOOKS`) e renderização das seções data-driven.
- `assets/js/mensagem.js`: montador de mensagem para WhatsApp e API `window.StudioMensagem`.
- `assets/js/guia.js`: guia rápido de três perguntas.
- `assets/js/main.js`: menu móvel, filtros da galeria, modal acessível, botão fixo de agendamento e integração "Quero esse resultado".
- `assets/js/agendamento.js`: fluxo de solicitação, calendário, referências e mensagem final.
- `assets/img/`: oito fotografias em WebP e miniaturas 480w em `assets/img/thumbs/`.
- `images/`: fotografias originais em JPG mantidas como acervo.

## Seções e funcionalidades

- **Abertura, faixa de diferenciais e serviços**: nove serviços em três grupos (cor, forma e saúde, produção), com links que levam o serviço ao agendamento.
- **Guia rápido — "Qual serviço combina com o meu cabelo?"**: três perguntas (objetivo, histórico químico e tempo disponível) geram um caminho inicial, alertas conforme o histórico, resumo das respostas e CTAs para agendar ou enviar as respostas pelo WhatsApp. É orientação, não diagnóstico.
- **Galeria com filtros**: oito trabalhos reais do Studio em quatro categorias (Iluminados e loiros, Castanhos e tons quentes, Cortes e tratamentos, Penteado e maquiagem). Os filtros usam `aria-pressed`, contadores recalculados e aviso em `role="status"`. No celular a galeria vira uma tira com rolagem horizontal.
- **Modal da galeria**: construído com `<dialog>`, preload das fotos vizinhas, setas ←/→/Home/End, fechamento por Esc e pelo fundo, swipe no toque, foco preso ao diálogo e devolvido ao card de origem. A navegação percorre apenas os trabalhos visíveis no filtro ativo.
- **"Quero esse resultado"**: presente nos cards, no modal e no comparador. Preenche o montador de mensagem com o serviço e a referência, fecha o modal quando necessário e leva o foco para o montador. Sem JavaScript, o link continua abrindo `agendamento.html?servico=...&ref=...`.
- **Montador de mensagem para WhatsApp**: chips de serviços (múltipla escolha), tira de referências, selects de dia e período, prévia da mensagem em `aria-live`, botão de copiar e envio via `wa.me`. O envio fica desabilitado enquanto não houver serviço ou referência. A mensagem final termina com a pergunta sobre disponibilidade, valor e tempo de atendimento.
- **Antes e depois**: seção data-driven com comparador de barra deslizante (`input[type="range"]` invisível sobre a imagem, rótulos Antes/Depois, `aria-valuetext` e teclado). Fica oculta enquanto não houver comparações reais cadastradas.
- **Equipe, O Studio, avaliações, dúvidas sobre loiro, pós-cuidados, FAQ (8 perguntas), contato e rodapé**: "O Studio" explica o atendimento consultivo em etapas; o FAQ cobre duração, preparo, confirmação, remarcação com 24h de antecedência, tolerância de 15 minutos, segunda-feira (14h–18h somente solicitações pelo WhatsApp) e política de cancelamento; o contato traz mapa, rota, horários e o bloco "Enviar foto de referência".

## Conteúdo editável (`assets/js/studio.js`)

As seções abaixo aparecem somente quando têm registros; nunca exibimos título com grade vazia.

- `studioContent.google`: nota, total de avaliações, `place_id` e link do perfil no Google Maps.
- `studioContent.avaliacoes`: quatro avaliações públicas reais do Google Maps do Studio JL (`place_id ChIJY2nPOfX1XpMRKW5AYSlNcqM`), transcritas sem nomes de autoras e com data. São exibidas como "Avaliação pública no Google", com data e link para a fonte. Ao atualizar, use apenas avaliações públicas reais e confira o texto e o link.
- `studioContent.equipe`: lista de profissionais (`id`, `nome`, `funcao`, `foto`, `instagram`, `whatsapp`). Sem foto, o card mostra as iniciais. Enquanto estiver vazia, a grade de pessoas e o campo de preferência por profissional no agendamento ficam ocultos; a seção "Conheça quem vai cuidar de você" continua visível com três cards de abordagem (escuta antes de indicar, especialização em coloração e mechas, cortes e química com segurança).
- `studioContent.comparacoes`: cada item exige `nome`, `servico`, `antes` e `depois` com fotografias autorizadas **do mesmo atendimento**, além de `descricaoAntes`, `descricaoDepois` e `texto`. Não invente comparações, depoimentos ou equipe.
- `studioComparacoesDemo`: prévia ilustrativa ativada apenas com `?demo=1` na URL (ou `?demo=1#comparacoes`). O "antes" é simulado por filtro CSS na mesma foto real e um banner amarelo explica isso no topo da seção. Sem `?demo=1`, a seção fica oculta se `comparacoes` estiver vazia.
- `STUDIO_SERVICOS`: ids, nomes e descrições curtas dos nove serviços.
- `STUDIO_LOOKS`: os oito trabalhos da galeria (`id`, `nome`, `categoria`, `servico`, `imagem`, `thumb`, `alt`, descrição e legenda do modal).

## Solicitação de agendamento

O formulário em `agendamento.html` roda no navegador e prepara uma mensagem para o WhatsApp. Ele não consulta ocupação em tempo real: a equipe confirma disponibilidade, valor e duração. O botão de envio é um link aberto pela pessoa; há também a opção de copiar a mensagem. Os botões numerados permitem voltar a qualquer etapa já liberada.

- **Referência do Studio**: no passo 1, depois de escolher os serviços, aparecem apenas as referências compatíveis (trabalhos da galeria e comparações cadastradas). A escolha é opcional, pode ser removida e aparece no resumo e na mensagem como "Referência do site: ...". Se o serviço selecionado deixar de ser compatível, a referência é limpa.
- **Parâmetros de URL**: `?servico=<id>&ref=<id>` (usado pelos CTAs "Quero esse resultado"), `?ref=<id>` sozinho (adiciona o serviço da referência), `?comparacao=<nome>` (para comparações) e `?profissional=<id>`.
- **Dica de fotos**: o passo 4 e a mensagem final orientam a anexar no WhatsApp uma foto do cabelo atual e a imagem de referência pelo clipe de anexo.
- **Rascunho**: guardado em `sessionStorage` com a chave `studio-jl-booking-v3` e restaurado ao voltar ao formulário na mesma aba.
- **Dados editáveis**: no topo de `assets/js/agendamento.js`, `DEFAULT_SERVICES` e `CONFIG` (WhatsApp, fuso, antecedência mínima de 2h, janela de 60 dias, expediente de terça a sábado 9h–18h, segunda sem atendimento presencial, bloqueios e serviços). `funcionamento` usa 0 para domingo e 6 para sábado. Durações e preços estão como `null`/`sobConsulta` até a equipe confirmar; com durações preenchidas, o formulário passa a evitar sugestões que ultrapassem o expediente. Os horários mostrados são preferências, não vagas garantidas.

## Estilo e efeito de vidro em barras e botões

A identidade usa fundo `#f4f0e9`, superfícies em tons de areia, texto `#292c27`, destaque `#65543f`, WhatsApp `#1c6b4a`, Cormorant Garamond e Inter, definidos em `:root` no `style.css`. Os estilos são mobile-first e cobrem telas de 320px a 1440px ou mais.

`expo-glass-effect` é uma biblioteca para React Native/Expo (app nativo), portanto não se aplica a este site estático. O mesmo efeito visual foi reproduzido em CSS puro com tokens `--glass-*` (`backdrop-filter: blur(...) saturate(...)`, fundos translúcidos em gradiente, brilho interno, bordas claras e sombras suaves) nas **barras** (cabeçalho fixo do site e do agendamento, painel do menu móvel, barra do modal, botão fixo "Solicitar horário", resumo flutuante do agendamento, rótulos do comparador) e nos **botões** (`.btn`, `.btn--wa`, `.btn--outline`, `.header-book`, `.menu-toggle`, `.filter-btn`, `.chip`, `.quiz-option`, botões do modal, `.look-zoom`, navegação do calendário, horários, etapas do agendamento e "Voltar ao topo" do menu). Há fallback de fundo sólido quando `backdrop-filter` não é suportado e uma regra para `prefers-reduced-transparency: reduce`.

## Acessibilidade e desempenho

Link para pular ao conteúdo, foco visível, estrutura semântica, descrições de imagens em `alt`, menu com `aria-expanded` e fechamento por Escape, foco preso no modal da galeria e devolvido ao abrir/fechar, anúncios em `role="status"` e `aria-live`, suporte a movimento reduzido, conteúdo principal visível sem JavaScript (as seções data-driven dependem de JS, com `<noscript>` onde necessário). Fotografias WebP locais com `width`/`height` reservados, miniaturas 480w, `loading="lazy"` fora da abertura e `decoding="async"`. Fontes externas têm alternativas locais de sistema.

## Reaproveitar para outro salão

1. Troque a marca, serviços e textos no HTML.
2. Substitua telefone em todos os links `wa.me`, no link `tel`, no texto visível, no JSON-LD e em `CONFIG.whatsapp`.
3. Troque cidade, endereço, horários e os destinos do Instagram e Google Maps.
4. Substitua as fotografias, miniaturas, textos alternativos e os dados de `STUDIO_LOOKS`; atualize `studioContent` com conteúdo autorizado.
5. Atualize `title`, `description`, `canonical`, Open Graph e JSON-LD para o domínio e os dados do novo negócio.
6. Ajuste cores, fontes e os tokens de vidro no `:root` do CSS.

As imagens desta versão pertencem ao material do Studio JL e não devem apresentar os trabalhos de outro negócio.

## Origem dos dados

Dados de Goiânia, endereço e fotografias vêm do Studio JL (`https://gusdias-coder.github.io/studio-jl-beautyco/` e acervo local). As avaliações são públicas no Google Maps (`place_id ChIJY2nPOfX1XpMRKW5AYSlNcqM`). Horários, políticas de cancelamento (24h), tolerância de atraso (15min) e durações são valores padrão do modelo e devem ser confirmados pelo salão antes de mudanças comerciais. O site não agenda automaticamente.

## Publicação

Os arquivos desta pasta vão para a raiz do repositório `gusdias-coder/studio-jl-beautyco`. O GitHub Pages publica a branch `main` em `https://gusdias-coder.github.io/studio-jl-beautyco/`. Os arquivos usam cache-busting `?v=studio-v5`; ao alterar CSS ou JS, atualize essa versão em `index.html` e `agendamento.html`. Scripts temporários de verificação não fazem parte do deploy.

## Verificações

Testado em Chrome via `file://` (e publicado no GitHub Pages) com `puppeteer-core`: sem erros de console; sem rolagem horizontal em 1440, 1280, 1024, 980, 768, 560, 390, 360 e 320px (incluindo a tira da galeria no mobile); menu móvel abre e fecha com Escape; filtros, contadores e modal (foco, setas, Home/End, Esc, restauração de foco, navegação restrita ao filtro); "Quero esse resultado" do card e do modal; guia completo e reinício sem roubar foco no carregamento; montador (chips, referências, dia/período, link `wa.me`, cópia e estado vazio); `?demo=1` com banner e barra deslizante; fluxo completo do agendamento com referência, URL parameters e mensagem final; `noscript`; e JSON-LD validado. Antes de adaptar para outro negócio, confira novamente contatos, descrições, serviços, políticas e metadados.
