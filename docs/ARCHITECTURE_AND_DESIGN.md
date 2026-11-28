# ARCHITECTURE_AND_DESIGN.md — Esqueleto do Site, Direção Visual e Regras de Desenvolvimento

> **Objetivo do projeto:** Landing page single-page em React (JavaScript + Tailwind CSS) voltada exclusivamente à apresentação do portfólio de Design de Moda de **Paula M. Miotto**.  
> **Orquestração multiagente:** Este documento define as regras arquiteturais, visuais e operacionais que todos os agentes devem obedecer. Nenhuma alteração relevante deve ser concluída sem atualização do log vivo em `docs/PROJECT_STATUS.md`.

---

## 1. Diretriz Obrigatória: Skill `unslop`

Antes de criar componentes, estilos ou ajustes de interface, **todo agente de front-end/design deve obrigatoriamente carregar e aplicar a skill `unslop`** presente no contexto do projeto.

### Tradução concreta do anti-slop para este portfólio
O resultado final **não pode parecer um template genérico de landing page/SaaS ou um portfólio de desenvolvedor reaproveitado**. Ficam explicitamente **proibidos**:
* Gradientes neon/roxo-azulado, glow artificial, glassmorphism genérico em excesso ou fundos "dark tech" sem relação com a cartela da Paula.
* Cards idênticos empilhados em grid 3×3 simétrico com `rounded-2xl shadow-lg` e ícones genéricos de biblioteca.
* Botões "Saiba Mais", badges de métricas inventadas ("+50 projetos", "5 anos de experiência") ou formulários de contato falsos sem backend.
* Textos fictícios (*Lorem ipsum* ou biografias inventadas): qualquer dado ausente deve usar o marcador explícito `[PENDENTE]` conforme `docs/CONTENT.md`.
* Animações gratuitas, carrosséis automáticos ou loops contínuos.

---

## 2. Direção Estética: Excêntrica e Minimalista

A estética nasce da síntese entre **dois referenciais reais**:
1. **Identidade autoral do PDF (`PAULA M.MIOTTO.pdf`):** Papel branco limpo (`#FFFFFF`), tinta marrom-espresso autoral (`#4D403A`), tipografia serifada de alto contraste (`Cormorant Garamond`) pareada com sans-serif limpa (`Barlow`), marcações editoriais com barras (`/01`, `/02`, `/// Fiore D' Estate`, `O-I 27`, `P-V 27`, `I/26`) e monograma `PM`.
2. **Ritmo editorial do site de referência (`Academico (28_11_2026 16:30:51).html` — apenas estrutura e clima, com animações drasticamente reduzidas):** Alternância dramática entre faixas claras e faixas escuras full-bleed, tipografia display em grande escala com quebras assimétricas/fragmentadas, respiro negativo generoso e composição estilo revista/catálogo de moda (sem reproduzir os loops animados nem qualquer texto/conteúdo do site de terceiros).

### 2.1. Paleta e Superfícies (Tokens Semânticos)

| Token | Hex | Uso Arquitetural | Origem Real |
| :--- | :--- | :--- | :--- |
| `--bg-paper` | `#FFFFFF` | Superfície principal (Hero, O-I 27, Acessórios, Contato). | Fundo das 27 páginas do PDF. |
| `--bg-warm` | `#FAF8F5` | Superfície editorial quente (Sobre, Fiore D' Estate, Lookbook). | Derivado de `#EFEBE2` (*Marshmallow*) e `#F9F5E0`. |
| `--bg-obsidian` | `#101820` | Faixa escura de alto contraste (Cartela de Cores I/26 — Clarice Lispector). | **Black 6 C (`#101820`)** da própria cartela da Paula (p. 5). |
| `--bg-earth` | `#1E1714` | Faixa escura terrosa (Look Conceitual `/// Raízes Vivas`). | Derivado de `#3F2B24` da paleta *Raízes Vivas* (p. 21). |
| `--ink-primary` | `#4D403A` | Tinta tipográfica principal em fundos claros (substitui preto puro genérico). | Cor real de todo o texto do PDF. |
| `--ink-deep` | `#231F20` | Contrastes pontuais e títulos display de altíssimo impacto. | Elemento gráfico da p. 4 do PDF. |
| `--ink-muted` | `#7A6E68` | Metadados, índices (`/01`), composições têxteis e legendas. | Tom derivado de `#4D403A` com contraste AA preservado. |
| `--ink-on-dark` | `#EFEBE2` | Texto principal em superfícies escuras (`#101820` e `#1E1714`). | **Marshmallow (`#EFEBE2`)** da cartela da Paula. |
| `--accent-biking` | `#761A29` | Acento curatorial pontual (estado ativo, sublinhados editoriais, detalhe de hover). | **Biking Red (`#761A29`)** da cartela da Paula. |
| `--hairline` | `rgba(77, 64, 58, 0.16)` | Filetes estruturais de `1px` separando seções, índices e fichas técnicas. | Alinhado à estética de ficha de moda / revista impressa. |

> **Regra de cor por coleção:** Cada coleção carrega seus próprios swatches reais extraídos do PDF (`docs/CONTENT.md`). As cores vivas das coleções devem aparecer **nos swatches, nas fotografias e nos croquis**, mantendo a moldura do site minimalista para que o trabalho da Paula seja o protagonista absoluto.

### 2.2. Tipografia

Carregar via Google Fonts (alinhada diretamente às fontes extraídas do PDF):
* **Display / Títulos Editoriais / Monograma `PM`:** `'Cormorant Garamond', Georgia, serif`
  * Pesos: `400`, `600`, `700` + `400 italic`, `600 italic`.
  * Uso: Nome `PAULA M.MIOTTO`, títulos das coleções em escala expressiva (`clamp(2.5rem, 6vw, 5.5rem)`), citações de Clarice Lispector (itálico), índices gigantes (`/01`, `/02`) e monograma `PM`.
  * **Toque excêntrico controlado:** Permitir quebras tipográficas intencionais no Hero e aberturas de capítulo (ex.: alinhamento deslocado entre linhas, mistura de regular romano + itálico na mesma manchete e prefixos `///`), mantendo legibilidade impecável em mobile.
* **Corpo / Descrições / Fichas Técnicas / UI:** `'Barlow', system-ui, sans-serif`
  * Pesos: `300`, `400`, `500`, `600`.
  * Uso: Textos conceituais, justificativa, descrições de looks, navegação e rodapé.
  * **Metadados & Índices:** `Barlow` em `uppercase`, `text-[11px]` a `text-xs`, `tracking-[0.22em]`, `tabular-nums` para numeração de looks (`/01`–`/04`), anos (`I/26`, `O-I 27`, `P-V 27`) e composições têxteis (`98% Algodão, 2% Elastano`).

### 2.3. Layout, Grade e Tratamento Visual
* **Grid assimétrico de 12 colunas** (`max-w-[1440px] mx-auto px-5 md:px-10 lg:px-16`), rompendo simetria óbvia (ex.: texto editorial em 4 colunas + imagem dominante em 7 colunas com 1 coluna vazia de respiro, alternando peso esquerda/direita entre seções).
* **Superfícies sem "cara de card":** Preferir divisões por **filetes finos (`1px`)** e espaço negativo generoso (`py-24 md:py-36`) em vez de caixas fechadas com sombra pesada.
* **Recortes de imagem:** Bordas vivas (`rounded-none`) como padrão editorial para croquis, desenhos técnicos e amostras têxteis. Imagens de croquis PNG com fundo transparente devem pousar diretamente sobre o papel claro (`#FFFFFF` / `#FAF8F5`) sem borda artificial, preservando o silhuetado de moda.
* **Excentricidade com propósito:**
  * Uso real dos elementos gráficos do PDF como contraponto minimalista: marcações `///`, índices verticais/laterais `/01`–`/04`, swatches de tecido em proporções desiguais (sobreposição sutil como nas páginas 8–17 e 21–26 do PDF) e a assinatura `PM` como marca de registro de página.
  * Contraste de escala: croqui em altura generosa contraposto a ficha técnica compacta e precisa.

### 2.4. Movimento e Animações (Reduzido por Requisito)
Atendendo à diretriz explícita de **reduzir a quantidade de animações em relação ao site de referência**:
* **Permitido:**
  * Transições CSS curtas e orgânicas (`180ms–320ms`, `cubic-bezier(0.22, 1, 0.36, 1)`) em hover de links, abertura/fechamento de modal/lightbox e troca de cor ativa na Cartela I/26.
  * Revelação sutil de entrada por seção (`opacity: 0 -> 1` + `translateY(10px -> 0)`) acionada **uma única vez** via `IntersectionObserver` leve (sem biblioteca externa pesada).
* **Proibido:**
  * Animações em loop infinito (como `spin 12s infinite` do site de referência), parallax complexo, scroll-jacking, cursor customizado intrusivo ou animações em cada parágrafo/imagem isolada.
* **Acessibilidade obrigatória:** Respeitar `@media (prefers-reduced-motion: reduce)`, desabilitando deslocamentos e transições não essenciais.

---

## 3. Arquitetura da Landing Page (Single-Page Sem Rotas)

A aplicação é estritamente **single-page** (sem `react-router`). Toda inspeção aprofundada de looks, fichas técnicas e fotos editoriais acontece *in-place* via **Modal / Drawer** e **Lightbox**, mantendo o fluxo contínuo da página e o foco absoluto na obra.

### 3.1. Fluxo de Seções e Alternância de Contraste

| Ordem | Seção / Componente | Fundo | Propósito e Estrutura |
| :-: | :--- | :--- | :--- |
| `00` | `TopNav` | Translúcido / `#FFFFFF/90` com `border-b` hairline | Sticky minimalista (`h-14`): Monograma `PM` (volta ao topo) + links âncora enxutos (`Sobre`, `Cartela`, `O-I 27`, `Fiore`, `Raízes`, `Acessórios`, `Contato`). Em mobile: menu drawer minimalista. |
| `01` | `HeroSection` (`#hero`) | `#FFFFFF` | Abertura editorial excêntrica: assinatura `PAULA M.MIOTTO` em escala monumental com quebra assimétrica, metadados `PORTFÓLIO · DESIGN DE MODA · GOIÂNIA, GO`, monograma `PM`, dupla visual contrastante (**Kaftan real *Raízes Vivas* no manequim + croqui autoral recortado**) e um **Sumário Curatorial Interativo** (01–05) para salto direto. |
| `02` | `AboutSection` (`#sobre`) | `#FAF8F5` | Seção reservada para a biografia da Paula. Renderiza estrutura editorial completa com aviso discreto e honesto `[PENDENTE — Biografia em preenchimento pela autora]` e espaço opcional `[PENDENTE]` para retrato, sem texto fictício. |
| `03` | `ColorPaletteSection` (`#cartela`) | `#101820` *(Dark)* | **Cartela de Cores I/26 — Clarice Lispector.** Faixa dramática de contraste. Coluna esquerda: cabeçalho `I/26`, síntese do projeto, leitor interativo do poema *"Meu Deus, me dê a coragem"* e da *Justificativa* (com expansão limpa para não gerar muro de texto). Coluna direita: grade tátil das **9 cores Pantone reais** (clique/hover destaca nome, código e trecho correspondente da justificativa) + moodboard de Clarice Lispector. |
| `04` | `CapsuleOI27Section` (`#colecao-oi27`) | `#FFFFFF` | **Coleção Cápsula / O-I 27 (Anos 1970 & Diesel).** Abertura com texto conceitual, barra dos 8 swatches reais e referência visual; abaixo, passarela/galeria assimétrica dos 4 looks (`/01` a `/04`) com índice, silhueta e composição resumida. Clique abre `LookDetailModal`. |
| `05` | `FioreEstateSection` (`#fiore-destate`) | `#FAF8F5` | **Coleção Cápsula / P-V 27 `/// Fiore D' Estate` + Lookbook.**<br>**Parte A:** Conceito, 8 swatches, detalhe botânico da flor azul e grade assimétrica dos 4 looks (`/01` a `/04`, clicáveis para `LookDetailModal`).<br>**Parte B (Lookbook):** Divisor editorial `LOOKBOOK /// FIORE D' ESTATE`, capa floral, texto da p. 18 e mosaico assimétrico das 11 fotos editoriais únicas (`01/11`–`11/11`), clicáveis para `EditorialLightbox`. |
| `06` | `RaizesVivasSection` (`#raizes-vivas`) | `#1E1714` *(Dark Terroso)* | **Look Conceitual / 26 `/// Raízes Vivas`.** Contraste quente e ancestral. Texto conceitual, 4 swatches, faixa gráfica com os símbolos culturais/Adinkra e a espiral de raízes, composição `100% Algodão cru` e duelo visual lado a lado: **Croqui Ilustrado × Peça Real no Manequim** (clicáveis para zoom no `EditorialLightbox`). |
| `07` | `AccessoriesSection` (`#acessorios`) | `#FFFFFF` | **Acessórios de Moda / 25–26.** Layout em 4 faixas editoriais alternadas (duas de impacto social `/ 25`: *Alegria em cores* e *Bucket Hat*; duas autorais `/ 26`: *Bolsa CIAO!* e *Bolsa em Courino*). Cada bloco exibe descrição fiel, composição, swatch de tecido sobreposto e fotos de produto + uso editorial. **Privacidade:** rosto da criança em *Alegria em cores* estritamente mantido tampado como no PDF. |
| `08` | `ContactSection` (`#contato`) | `#FAF8F5` | Encerramento sereno: chamada editorial curta, e-mail clicável com ação de copiar (respeitando pendência de conferência `o`/`0`), link direto para Instagram `@di_miotto` e assinatura `Goiânia, GO`. |
| `09` | `Footer` | `#FFFFFF` com `border-t` hairline | Monograma `PM`, `PAULA M.MIOTTO · Design de Moda` e **crédito único e discreto** para o GitHub do desenvolvedor (ver Seção 4). |

### 3.2. Componentes Interativos Compartilhados (Sem Rotas)
* **`LookDetailModal` (`src/components/LookDetailModal.jsx`):**
  * Aberto ao clicar em qualquer look de `O-I 27` (`/01`–`/04`) ou `Fiore D' Estate` (`/01`–`/04`).
  * Exibe: número do look (`/01`), nome da coleção, alternância/visualização lado a lado entre **Croqui**, **Desenho Técnico** (ou **Miniatura confeccionada** no Look `/04` de O-I 27), **Amostras de Tecidos** com rótulos de composição fiel e **Descrição completa**.
  * Controles: botão fechar, setas anterior/próximo look dentro da mesma coleção, fechamento via `Esc` e clique no backdrop, trap de foco acessível (`role="dialog"`, `aria-modal="true"`).
* **`EditorialLightbox` (`src/components/EditorialLightbox.jsx`):**
  * Visualizador limpo de tela cheia para as 11 fotos do Lookbook *Fiore D' Estate*, imagens de *Raízes Vivas* e fotos dos *Acessórios*.
  * Navegação por teclado (`ArrowLeft`, `ArrowRight`, `Escape`), contador discreto (`04 / 11`) e zoom limpo sem distorção.
* **`SwatchBar` (`src/components/SwatchBar.jsx`):**
  * Componente reutilizável para exibir as paletas de cores reais de cada coleção com tooltip/rótulo acessível e opção de copiar hex ou destacar significado (na Cartela I/26).
* **`SectionHeader` (`src/components/SectionHeader.jsx`):**
  * Padroniza a notação autoral do PDF: índice (`01`–`05`), rótulo de temporada (`I/26`, `O-I 27`, `P-V 27`, `/ 26`, `/ 25–26`), prefixo `///` quando aplicável e título display em `Cormorant Garamond`.

---

## 4. Regra Absoluta de Crédito no Footer

* O crédito do desenvolvedor deve aparecer **exclusivamente no componente `Footer`**.
* **URL obrigatória:** `https://github.com/P3dro236`
* **Tratamento visual:** Discreto, secundário, em linha única alinhada à margem oposta da assinatura da Paula (ex.: `Desenvolvido por P3dro236` ou `Código · P3dro236`), em `text-[11px]` / `text-xs`, cor `--ink-muted` com hover para `--ink-primary`, sem ícones chamativos ou destaque competitivo.
* **Atributos obrigatórios do link:** `target="_blank" rel="noopener noreferrer"`.
* **Proibição estrita:** Não mencionar o desenvolvedor nem o GitHub no Hero, na seção Sobre, na seção Contato, na barra de navegação ou em textos de interface fora do `<footer>`.

---

## 5. Convenções Técnicas do Projeto React

### 5.1. Stack Definida
* **Bundler / Framework:** Vite + React (JavaScript — `.jsx` / `.js`, sem TypeScript) + `npm`.
* **Estilização:** Tailwind CSS v4 (`@tailwindcss/vite` com tokens semânticos em `@theme` dentro de `src/index.css`, sem `tailwind.config.js`).
* **Portabilidade de Deploy:** `base: './'` em `vite.config.js` e resolução de mídia via helper `src/utils/assetUrl.js` (`import.meta.env.BASE_URL`), garantindo funcionamento idêntico em Vercel, Netlify ou GitHub Pages.
* **Roteamento:** Nenhum (single-page com âncoras HTML `#id` e estado local/URL hash opcional apenas para acessibilidade).
* **Ícones:** Evitar bibliotecas pesadas; usar SVGs inline minimalistas (setas finas `1px`, fechar `×`, ícone Instagram minimalista e copiar).
* **Performance de mídia:** Lazy loading (`loading="lazy"`) nas imagens abaixo da dobra, `decoding="async"`, dimensões/aspect ratios definidos para evitar CLS e otimização leve (WebP/JPEG de alta qualidade preservando nitidez de croquis e tecidos).
* **Higiene de referências:** Pasta `references/` listada no `.gitignore` (evita versionar HTML de terceiros e PDF bruto); **não** expor download do PDF original no site.

### 5.2. Estrutura de Diretórios Recomendada

```text
.
├── docs/
│   ├── CONTENT.md                    # Conteúdo fiel e mapeamento de mídia
│   ├── ARCHITECTURE_AND_DESIGN.md    # Este documento (plano mestre)
│   └── PROJECT_STATUS.md             # Log vivo atualizado pelos agentes
├── references/
│   └── PAULA M.MIOTTO.pdf            # PDF original para extração de assets
├── scripts/
│   └── extract-pdf-assets.py         # Script de extração e deduplicação de imagens do PDF
├── public/
│   └── assets/
│       ├── cartela-i26/
│       ├── colecao-oi27/
│       ├── fiore-destate/
│       │   └── lookbook/
│       ├── raizes-vivas/
│       └── acessorios/
├── src/
│   ├── components/
│   │   ├── TopNav.jsx
│   │   ├── SectionHeader.jsx
│   │   ├── SwatchBar.jsx
│   │   ├── LookCard.jsx
│   │   ├── LookDetailModal.jsx
│   │   ├── EditorialLightbox.jsx
│   │   ├── PendingNotice.jsx
│   │   └── Footer.jsx
│   ├── sections/
│   │   ├── HeroSection.jsx
│   │   ├── AboutSection.jsx
│   │   ├── ColorPaletteSection.jsx
│   │   ├── CapsuleOI27Section.jsx
│   │   ├── FioreEstateSection.jsx
│   │   ├── RaizesVivasSection.jsx
│   │   ├── AccessoriesSection.jsx
│   │   └── ContactSection.jsx
│   ├── data/
│   │   ├── identity.js               # Nome, monograma, contatos, flags [PENDENTE]
│   │   ├── colorPalette.js           # Cartela I/26 (poema, justificativa, 9 Pantones)
│   │   ├── capsuleOI27.js            # Coleção Diesel/70s + 4 looks
│   │   ├── fioreEstate.js            # Fiore D' Estate + 4 looks + 11 fotos lookbook
│   │   ├── raizesVivas.js            # Look Conceitual / 26
│   │   └── accessories.js            # 4 acessórios (/25 e /26)
│   ├── hooks/
│   │   └── useRevealOnce.js          # IntersectionObserver leve (respeita reduced-motion)
│   ├── utils/
│   │   └── assetUrl.js               # Helper portável baseado em import.meta.env.BASE_URL
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                     # Tailwind v4 (@import "tailwindcss" + @theme)
├── index.html
├── package.json
├── vite.config.js
└── eslint.config.js
```

### 5.3. Convenções de Código e Dados
* **Separação estrita entre dados e UI:** Nenhum texto longo do portfólio deve ficar *hardcoded* dentro de JSX; tudo reside em `src/data/*.js` espelhando fielmente `docs/CONTENT.md`.
* **Marcação de pendências:** Criar um componente dedicado `PendingNotice.jsx` para renderizar a seção Sobre (`[PENDENTE]`) de forma editorial e limpa — facilitando substituição futura em um único ponto (`src/data/identity.js`).
* **Acessibilidade:** Navegação por teclado em modais, lightbox e cartela de cores; contraste mínimo WCAG AA em todos os pares superfície/texto; `alt` descritivo e fiel para cada peça, croqui e tecido.

---

## 6. Divisão Sugerida Entre Agentes & Protocolo do `PROJECT_STATUS.md`

### 6.1. Divisão de Execução (Pós-`/grill-me`)
1. **Agente A — Setup & Extração de Dados/Mídia:** Inicializa Vite + React (JS) + Tailwind, extrai e deduplica todas as imagens de `references/PAULA M.MIOTTO.pdf` para `public/assets/`, gera os módulos em `src/data/*.js` fiéis a `docs/CONTENT.md`.
2. **Agente B — Design System & Shell Editorial:** Configura fontes (`Cormorant Garamond` e `Barlow`), tokens Tailwind/CSS, `TopNav`, `HeroSection`, `AboutSection` (com `[PENDENTE]`), `ContactSection` e `Footer` (com crédito único `github.com/P3dro236`), seguindo `unslop`.
3. **Agente C — Cartela & Coleções Cápsula:** Implementa `ColorPaletteSection` (faixa escura `#101820`), `CapsuleOI27Section`, `FioreEstateSection` (coleção + lookbook), `LookDetailModal`, `EditorialLightbox` e `SwatchBar`.
4. **Agente D — Look Conceitual, Acessórios & QA Final:** Implementa `RaizesVivasSection` (faixa escura terrosa `#1E1714`), `AccessoriesSection` (validando privacidade do rosto tampado em *Alegria em cores*), revisa fidelidade total contra `docs/CONTENT.md`, executa auditoria visual `unslop`, testa responsividade (mobile/tablet/desktop) e `prefers-reduced-motion`, e valida `npm run build`.

### 6.2. Protocolo Obrigatório de Registro em `docs/PROJECT_STATUS.md`
`docs/PROJECT_STATUS.md` inicia **vazio**. Após cada alteração relevante, o agente responsável deve acrescentar (em ordem cronológica) uma entrada no formato abaixo:

```markdown
## [AAAA-MM-DD HH:MM] — <Identificação do Agente / Etapa>
- **O que foi feito:** <resumo objetivo das entregas>
- **Arquivos afetados:** <lista de caminhos criados/modificados>
- **Decisões tomadas:** <decisões técnicas ou de design fechadas>
- **Validações executadas:** <ex.: npm run build, checagem responsiva, checagem de fidelidade contra CONTENT.md>
- **Pendências para o próximo agente:** <bloqueios, tarefas seguintes ou itens [PENDENTE] abertos>
```
