# Studio JL Beauty & Co. — site

Site estático do Studio JL Beauty & Co. (Setor Morada do Sol, Goiânia-GO), feito em HTML, CSS e JavaScript puros, sem compilação, sem bibliotecas de interface e sem módulos ES. Abra `index.html` no navegador para visualizar ou sirva esta pasta em um servidor local.

## Estrutura

- `index.html`: página principal com seções, metadados, Open Graph, JSON-LD (`HairSalon` + `FAQPage`) e diálogo de ampliação da galeria.
- `agendamento.html`: solicitação de horário em quatro etapas.
- `assets/css/style.css`: identidade visual, componentes, efeito de vidro, ajustes de leitura (tamanho do texto e alto contraste) e layouts responsivos.
- `assets/css/agendamento.css`: estilos específicos da página de solicitação.
- `assets/js/studio.js`: dados editáveis (`studioContent`, `studioComparacoesDemo`, `STUDIO_SERVICOS`, `STUDIO_LOOKS`), renderização das seções data-driven e `window.StudioTrack`.
- `assets/js/mensagem.js`: montador de mensagem para WhatsApp e API `window.StudioMensagem`.
- `assets/js/guia.js`: guia rápido de três perguntas.
- `assets/js/main.js`: menu móvel, galeria (filtros, busca, contadores, favoritas, vistas recentemente), modal acessível, FAQ com busca e grupos, montador, checklist de preparo, ajustes de leitura, botão fixo de agendamento e rastreamento de eventos.
- `assets/js/agendamento.js`: fluxo de solicitação, calendário, referências, mensagem final, cópia de número e mensagem e lembrete `.ics`.
- `assets/img/`: oito fotografias em WebP e miniaturas 480w em `assets/img/thumbs/`.
- `images/`: fotografias originais em JPG mantidas como acervo.

## Seções e funcionalidades

- **Abertura e caminhos rápidos**: título, selo Google 5,0 (57 avaliações), resumo e três caminhos no topo (agendar, escolher o serviço pelo guia, tirar dúvida sobre química), além de aviso de que o site prepara a solicitação e o horário só fica reservado após confirmação da equipe.
- **Faixa de diferenciais e serviços**: nove serviços em três grupos (cor, forma e saúde, produção), com links que levam o serviço ao agendamento.
- **Guia rápido — "Qual serviço combina com o meu cabelo?"**: três perguntas (objetivo, histórico químico e tempo disponível) geram um caminho inicial, alertas conforme o histórico, resumo das respostas e CTAs para agendar ou enviar as respostas pelo WhatsApp. É orientação, não diagnóstico.
- **Galeria com busca e filtros combinados**: oito trabalhos reais do Studio em quatro categorias (Iluminados e loiros, Castanhos e tons quentes, Cortes e tratamentos, Penteado e maquiagem), comprimento (curto, médio, longo) e ocasião (noivas, formaturas e eventos), com contadores recalculados, `aria-pressed`, aviso em `role="status"` e busca por estilo, cor ou serviço. No celular a galeria vira uma tira com rolagem horizontal.
- **Favoritas e vistas recentemente**: até três referências favoritas salvas em `localStorage` (`studio-jl-favoritos-v1`), com barra de atalhos, botão "Usar na mensagem" e limite explicado por aviso; as últimas quatro vistas ficam em `sessionStorage` (`studio-jl-recentes-v1`). Cada foto do card e do modal pode ser compartilhada (Web Share quando disponível, com cópia do link como alternativa).
- **Modal da galeria**: construído com `<dialog>`, preload das fotos vizinhas, setas ←/→/Home/End, fechamento por Esc e pelo fundo, swipe no toque, foco preso ao diálogo e devolvido ao card de origem. A navegação percorre apenas os trabalhos visíveis no filtro ativo. Controles de navegação e a foto só aparecem quando o diálogo está aberto.
- **"Quero esse resultado"**: presente nos cards, no modal e no comparador. Preenche o montador de mensagem com o serviço e a referência, fecha o modal quando necessário e leva o foco para o montador. Sem JavaScript, o link continua abrindo `agendamento.html?servico=...&ref=...`.
- **Montador de mensagem para WhatsApp**: chips de serviços (múltipla escolha), tira de referências (até três, sincronizada com as favoritas), campos opcionais de nome, comprimento do cabelo, histórico químico, dia/período e evento (com data), prévia local de uma foto do aparelho (sem upload) e prévia da mensagem em `aria-live`. A mensagem sai em tópicos, com botões de abrir o WhatsApp e copiar; o envio fica desabilitado enquanto não houver serviço, referência ou foto.
- **Antes e depois**: seção data-driven com comparador de barra deslizante (`input[type="range"]` invisível sobre a imagem, rótulos Antes/Depois, `aria-valuetext` e teclado). Fica oculta enquanto não houver comparações reais cadastradas.
- **O Studio, equipe e avaliações**: seção "O Studio" com três pilares (escuta antes de indicar, especialização em coloração e mechas, cortes e química com segurança); a grade de profissionais é modular (`studioContent.equipe`) e fica oculta enquanto estiver vazia; as avaliações são as quatro públicas reais do Google, com selo 5,0 unificado.
- **Cuidados com o cabelo**: cartões antes/durante/depois do clareamento, "Dúvidas antes do primeiro loiro ou mechas" (sem prometer resultado que o cabelo não suporta), protocolos de tratamento (hidratação, nutrição e reconstrução), cuidados pós-química e lembrete de retorno (o intervalo ideal varia por serviço e é combinado com a equipe).
- **FAQ (17 perguntas em 4 grupos)**: Agendamento (6), Preparo (5), Clareamento (3) e Valores (3), com busca por palavra-chave, filtro por grupo, contagem de resultados e link para tirar dúvidas no WhatsApp.
- **Contato e rodapé**: endereço, CEP, mapa incorporado, botões para Google Maps, Waze e telefone, horários (terça a sábado, 9h às 18h, com hora marcada; segunda, 14h às 18h, somente solicitações pelo WhatsApp), distinção entre "Dúvida rápida" e "Solicitar horário", perguntas rápidas com links `wa.me` pré-preenchidos, bloco "Enviar foto de referência" (passo a passo, dica de iluminação, formatos e privacidade), checklist de preparo salvo no navegador, ajustes de leitura e rodapé em três colunas.

## Conteúdo editável (`assets/js/studio.js`)

As seções abaixo aparecem somente quando têm registros; nunca exibimos título com grade vazia.

- `studioContent.google`: nota, total de avaliações, `place_id` e link do perfil no Google Maps.
- `studioContent.avaliacoes`: quatro avaliações públicas reais do Google Maps do Studio JL (`place_id ChIJY2nPOfX1XpMRKW5AYSlNcqM`), transcritas sem nomes de autoras e com data. São exibidas como "Avaliação pública no Google", com data e link para a fonte. Ao atualizar, use apenas avaliações públicas reais e confira o texto e o link.
- `studioContent.equipe`: lista de profissionais (`id`, `nome`, `especialidade`, `foto`, `portfolio`). Enquanto estiver vazia, a grade de pessoas e o campo de preferência por profissional no agendamento ficam ocultos; a seção "Conheça quem vai cuidar de você" continua visível com os três pilares.
- `studioContent.comparacoes`: cada item exige `nome`, `servico`, `antes` e `depois` com fotografias autorizadas **do mesmo atendimento**, além das descrições. Não invente comparações, depoimentos ou equipe.
- `studioComparacoesDemo`: prévia ilustrativa ativada apenas com `?demo=1` na URL (ou `?demo=1#comparacoes`). O "antes" é simulado por filtro CSS na mesma foto real e um banner explica isso no topo da seção, sem detalhes técnicos. Sem `?demo=1`, a seção fica oculta se `comparacoes` estiver vazia.
- `STUDIO_SERVICOS`: ids e nomes dos nove serviços.
- `STUDIO_LOOKS`: os oito trabalhos da galeria (`id`, `nome`, `servico`, `categoria`, `comprimento`, `ocasiao`, `descricao`, `thumb`).

### Rastreamento de eventos

`window.StudioTrack(nome, detalhes)` registra eventos em `window.dataLayer`, dispara um `CustomEvent` (`studio:track`) e, se existir, chama `window.gtag`. São usados para interesse em serviço, abertura de referência, favoritas, compartilhamento, uso do guia, etapas e envio do agendamento, cópia da mensagem, download do `.ics` e ajustes de leitura. Nenhum dado é enviado a servidores próprios.

## Solicitação de agendamento

O formulário em `agendamento.html` roda no navegador e prepara uma mensagem para o WhatsApp. Ele não consulta ocupação em tempo real: a equipe confirma disponibilidade, valor e duração. O botão de envio é um link aberto pela pessoa; há também a opção de copiar a mensagem. As etapas (Serviços, Data, Horário, Seus dados) podem ser acessadas pelos indicadores já liberados.

- **Referência do Studio**: no passo 1, depois de escolher os serviços, aparecem apenas as referências compatíveis (trabalhos da galeria e comparações cadastradas), com prévia da foto e nome. A escolha é opcional, pode ser removida e aparece no resumo e na mensagem como "Referência do site: ...".
- **Data e horário**: calendário com navegação por mês e teclado, bloqueio de domingos e dias fora da janela de 60 dias, opção de "primeiro horário disponível" e de "flexibilidade de horário". Terça a sábado, 9h às 18h (atendimento presencial); segunda, 14h às 18h, somente solicitações pelo WhatsApp. Um aviso no topo informa se o Studio está em horário de atendimento e quando a equipe deve responder.
- **Mensagem e confirmação**: a mensagem final vai em tópicos (nome, telefone, data, horário, serviços, referência, profissional, observação e pergunta sobre disponibilidade, valor e duração). Ao clicar em "Abrir WhatsApp", aparece um box de confirmação com "Copiar número e mensagem" (fallback caso o wa.me não abra) e "Adicionar à agenda (.ics)". O arquivo `.ics` é um lembrete da preferência de dia e horário, marcado como "a confirmar", e só é oferecido quando há data escolhida.
- **Parâmetros de URL**: `?servico=<id>&ref=<id>` (usado pelos CTAs "Quero esse resultado"), `?ref=<id>` sozinho (adiciona o serviço da referência), `?comparacao=<nome>` e `?profissional=<id>`.
- **Dica de fotos**: o passo 4 orienta a anexar no WhatsApp uma foto do cabelo atual e a imagem de referência pelo clipe de anexo, com alternativa de enviar só a referência.
- **Rascunho**: guardado em `sessionStorage` com a chave `studio-jl-booking-v3` e restaurado ao voltar ao formulário na mesma aba.
- **Dados editáveis**: no topo de `assets/js/agendamento.js`, `DEFAULT_SERVICES` e `CONFIG` (WhatsApp, fuso `America/Sao_Paulo`, antecedência mínima de 2h, intervalo de 30min, janela de 60 dias, expediente, bloqueios e serviços). `funcionamento` usa 0 para domingo e 6 para sábado; a segunda-feira fica fora do JSON-LD e é tratada apenas nas notas da página. Durações e preços estão como `null`/`sobConsulta` até a equipe confirmar ("A confirmar" no resumo quando não há duração cadastrada). Os horários mostrados são preferências, não vagas garantidas.

## Estilo, bordas e efeito de vidro

A identidade usa fundo `#f4f0e9`, superfícies em tons de areia, texto `#292c27`, destaque `#65543f`, WhatsApp `#1c6b4a`, Cormorant Garamond e Inter, definidos em `:root` no `style.css`. Os estilos são mobile-first e cobrem telas de 320px a 1440px ou mais, com cantos arredondados consistentes via tokens `--r-sm`, `--r-md`, `--r-lg`, `--r-xl` e `--pill`.

`expo-glass-effect` é uma biblioteca para React Native/Expo (app nativo), portanto não se aplica a este site estático. O mesmo efeito visual foi reproduzido em CSS puro com tokens `--glass-*` (`backdrop-filter: blur(...) saturate(...)`, fundos translúcidos em gradiente, brilho interno, bordas claras e sombras suaves) nas **barras** (cabeçalho fixo do site e do agendamento, painel do menu móvel, barra do modal, botão fixo "Solicitar horário", resumo flutuante do agendamento, rótulos do comparador) e nos **botões** (`.btn`, `.btn--wa`, `.btn--outline`, `.header-book`, `.menu-toggle`, `.filter-btn`, `.chip`, `.quiz-option`, botões do modal, `.look-zoom`, navegação do calendário, horários, etapas do agendamento e "Voltar ao topo" do menu). Há fallback de fundo sólido quando `backdrop-filter` não é suportado (`@supports not`), uma regra para `prefers-reduced-transparency: reduce` e respeito a `prefers-reduced-motion: reduce`.

## Acessibilidade e desempenho

Link para pular ao conteúdo, foco visível, estrutura semântica, descrições de imagens em `alt`, menu com `aria-expanded` e fechamento por Escape, foco preso no modal da galeria e devolvido ao abrir/fechar, anúncios em `role="status"` e `aria-live`, suporte a movimento reduzido e conteúdo principal visível sem JavaScript (as seções data-driven dependem de JS, com `<noscript>` onde necessário). O painel "Ajustes de leitura" oferece tamanho do texto (100%, 110% e 120%) e alto contraste (`html[data-contraste="alto"]`), com preferência salva em `localStorage` (`studio-jl-a11y-v1`) e aplicada também na página de agendamento. Fotografias WebP locais com `width`/`height` reservados, miniaturas 480w, `loading="lazy"` fora da abertura e `decoding="async"`. Fontes externas têm alternativas locais de sistema.

## Reaproveitar para outro salão

1. Troque a marca, serviços e textos no HTML.
2. Substitua telefone em todos os links `wa.me`, no link `tel`, no texto visível, no JSON-LD e em `CONFIG.whatsapp`.
3. Troque cidade, endereço, horários e os destinos do Instagram e Google Maps/Waze.
4. Substitua as fotografias, miniaturas, textos alternativos e os dados de `STUDIO_LOOKS`; atualize `studioContent` com conteúdo autorizado.
5. Atualize `title`, `description`, `canonical`, Open Graph e JSON-LD para o domínio e os dados do novo negócio.
6. Ajuste cores, fontes e os tokens de vidro e de raio no `:root` do CSS.

As imagens desta versão pertencem ao material do Studio JL e não devem apresentar os trabalhos de outro negócio.

## Origem dos dados

Dados de Goiânia, endereço e fotografias vêm do Studio JL (`https://gusdias-coder.github.io/studio-jl-beautyco/` e acervo local). As avaliações são públicas no Google Maps (`place_id ChIJY2nPOfX1XpMRKW5AYSlNcqM`). Horários (terça a sábado, 9h–18h; segunda, 14h–18h somente WhatsApp) foram confirmados; antecedência de 24h e tolerância de 15min são orientações "quando possível" e devem ser confirmadas pelo salão. Sinal ou taxa, funcionamento em feriados, acessibilidade do espaço, estacionamento, idade mínima, garantias e ajuste de tom não são afirmados no site: o texto orienta a confirmar pelo WhatsApp. O site não agenda automaticamente.

## Publicação

Os arquivos desta pasta vão para a raiz do repositório `gusdias-coder/studio-jl-beautyco`. O GitHub Pages publica a branch `main` em `https://gusdias-coder.github.io/studio-jl-beautyco/`. Os arquivos usam cache-busting `?v=studio-v6`; ao alterar CSS ou JS, atualize essa versão em `index.html` e `agendamento.html`. Scripts temporários de verificação não fazem parte do deploy.

## Verificações

Testado em Chrome via `file://` com `puppeteer-core`: sem erros de console; sem rolagem horizontal em 1440, 1280, 1024, 980, 820, 768, 560, 390, 360 e 320px (incluindo a tira da galeria no mobile); menu móvel abre e fecha com Escape; filtros, contadores, busca, favoritas (limite de 3), vistas recentemente e modal (foco, setas, Home/End, Esc, restauração de foco, navegação restrita ao filtro); "Quero esse resultado" do card e do modal; guia completo e reinício sem roubar foco no carregamento; FAQ com busca e grupos; montador (chips, referências, campos opcionais, foto local, link `wa.me`, cópia e estado vazio); `?demo=1` com banner e barra deslizante; fluxo completo do agendamento com referência, URL parameters, mensagem final, confirmação, `.ics` e cópia; ajustes de leitura; `noscript`; e JSON-LD `HairSalon` + `FAQPage` (17 perguntas). Antes de adaptar para outro negócio, confira novamente contatos, descrições, serviços, políticas e metadados.
