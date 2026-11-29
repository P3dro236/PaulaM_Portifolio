# Guia de Remontagem — Seção `#sobre` (Biografia e Retrato)

A seção **Sobre a Autora (`#sobre`)** foi mantida implementada em [`src/sections/AboutSection.jsx`](../src/sections/AboutSection.jsx), mas está **oculta** no site por meio da flag `ABOUT_SECTION_ENABLED = false` em [`src/data/identity.js`](../src/data/identity.js).

Quando a biografia e/ou o retrato estiverem prontos, siga os passos abaixo para reativar a seção.

---

## 1. Reativar a seção e o link no menu

Em [`src/data/identity.js`](../src/data/identity.js):

```js
const ABOUT_SECTION_ENABLED = true;
```

Isso faz automaticamente duas coisas:
1. Renderiza `<AboutSection />` logo após o Hero em [`src/App.jsx`](../src/App.jsx).
2. Reexibe o link **Sobre** (`#sobre`) na barra de navegação desktop e mobile (`IDENTITY.navLinks`).

---

## 2. Preencher a biografia

Ainda em [`src/data/identity.js`](../src/data/identity.js), edite o objeto `IDENTITY.bio`:

```js
bio: {
  pending: false,
  label: '[PENDENTE — Biografia em preenchimento pela autora]',
  note: '',
  paragraphs: [
    'Primeiro parágrafo da trajetória/manifesto da Paula...',
    'Segundo parágrafo (opcional)...',
  ],
},
```

---

## 3. Configurar o retrato pessoal (opcional)

### Opção A — Com foto de retrato
1. Salve a imagem do retrato em `public/assets/` (por exemplo, `public/assets/retrato-paula.jpg`).
2. Em [`src/data/identity.js`](../src/data/identity.js), atualize `IDENTITY.portrait`:

```js
portrait: {
  pending: false,
  showFrame: true,
  label: 'Retrato de Paula M. Miotto',
  note: '',
  src: assetUrl('assets/retrato-paula.jpg'),
},
```

### Opção B — Sem foto (apenas tipografia + monograma `PM`)
Mantenha `showFrame: false` em `IDENTITY.portrait`. O layout de `AboutSection.jsx` expande automaticamente a coluna de texto (`lg:col-span-8`).

---

## 4. Validar após reativar

Execute os comandos de verificação na raiz do projeto:

```bash
npm run lint
npm run build
node tests/e2e/run.mjs
```

> **Observação sobre os testes E2E:** Os testes em `tests/e2e/specs/` atualmente verificam que `#sobre` está oculta. Ao reativar a seção, atualize os casos `T1-F1-04`, `T1-F3-*`, `T2-F1-01`, `T2-F1-09`, `T2-F10-12`, `T2-F10-14`, `T3-08` e `T4-01` para validar o conteúdo real publicado.
