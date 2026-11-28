import { assetUrl } from '../utils/assetUrl.js';

export const CAPSULE_OI27 = {
  index: '02',
  season: 'O-I 27',
  prefix: null,
  title: 'Coleção Cápsula',
  inspiration: 'Anos 1970 & Diesel',
  conceptParagraphs: [
    'Coleção cápsula desenvolvida em projeto acadêmico de Design de Moda, inspirada na estética dos anos 1970 e na identidade da marca Diesel. A proposta busca reinterpretar elementos característicos da moda setentista, adaptando-os ao contexto contemporâneo e estabelecendo uma conexão entre referências históricas e a moda atual.',
  ],
  swatches: [
    { id: 'oi-1', name: 'Grafite Profundo', hex: '#262626' },
    { id: 'oi-2', name: 'Índigo Noturno', hex: '#1F2C3E' },
    { id: 'oi-3', name: 'Cinza Asfalto', hex: '#666769' },
    { id: 'oi-4', name: 'Jeans Lavado', hex: '#B4B7B8' },
    { id: 'oi-5', name: 'Couro Terroso', hex: '#573A1E' },
    { id: 'oi-6', name: 'Azul Marinho Setentista', hex: '#253458' },
    { id: 'oi-7', name: 'Verde Musgo Escuro', hex: '#313D25' },
    { id: 'oi-8', name: 'Amarelo Ocre', hex: '#CF9F22' },
  ],
  references: [
    {
      src: assetUrl('assets/colecao-oi27/moodboard-diesel.jpg'),
      alt: 'Referência de marca Diesel — For Successful Living para a Coleção Cápsula O-I 27',
      caption: 'Referência de identidade · Diesel',
    },
    {
      src: assetUrl('assets/colecao-oi27/denim-ref.jpg'),
      alt: 'Textura denim índigo escuro de referência para a Coleção Cápsula O-I 27',
      caption: 'Base têxtil · Denim índigo escuro',
    },
  ],
  looks: [
    {
      id: 'oi27-01',
      number: '/01',
      title: 'Gola alta verde-escuro & jeans flare',
      croquiSrc: assetUrl('assets/colecao-oi27/look-01-croqui.png'),
      croquiAlt: 'Croqui colorido do Look /01 O-I 27 com blusa gola alta verde-escuro, calça jeans flare e bolsa transversal em couro',
      tecnicoSrc: assetUrl('assets/colecao-oi27/look-01-tecnico.jpg'),
      tecnicoAlt: 'Desenho técnico frente do Look /01 O-I 27 detalhando gola alta, bolsa transversal e calça flare',
      miniaturaSrc: null,
      miniaturaNote: null,
      swatches: [
        {
          src: assetUrl('assets/colecao-oi27/look-01-tecido-1.jpg'),
          label: '100% couro natural de origem animal',
        },
        {
          src: assetUrl('assets/colecao-oi27/look-01-tecido-2.jpg'),
          label: '98% Algodão, 2% Elastano',
        },
      ],
      composition: ['100% couro natural de origem animal', '98% Algodão, 2% Elastano'],
      description:
        'O look apresenta uma proposta casual sofisticada, composta por blusa de gola alta em verde-escuro e calça jeans de modelagem flare. A bolsa transversal em couro natural complementa a composição, agregando funcionalidade e refinamento ao visual.',
    },
    {
      id: 'oi27-02',
      number: '/02',
      title: 'Macacão preto estruturado',
      croquiSrc: assetUrl('assets/colecao-oi27/look-02-croqui.png'),
      croquiAlt: 'Croqui colorido do Look /02 O-I 27 com macacão preto de mangas longas, decote em V e cintura marcada',
      tecnicoSrc: assetUrl('assets/colecao-oi27/look-02-tecnico.jpg'),
      tecnicoAlt: 'Desenho técnico frente do Look /02 O-I 27 detalhando macacão preto estruturado',
      miniaturaSrc: null,
      miniaturaNote: null,
      swatches: [
        {
          src: assetUrl('assets/colecao-oi27/look-02-tecido-1.jpg'),
          label: '98% Algodão, 2% Elastano',
        },
      ],
      composition: ['98% Algodão, 2% Elastano'],
      description:
        'A composição explora uma estética minimalista e elegante por meio de um macacão preto de mangas longas, decote em V e cintura marcada. A modelagem estruturada valoriza a silhueta e confere versatilidade à peça.',
    },
    {
      id: 'oi27-03',
      number: '/03',
      title: 'Blusa transpassada marinho & flare clara',
      croquiSrc: assetUrl('assets/colecao-oi27/look-03-croqui.png'),
      croquiAlt: 'Croqui colorido do Look /03 O-I 27 com blusa transpassada em azul-marinho de mangas volumosas e calça flare clara',
      tecnicoSrc: assetUrl('assets/colecao-oi27/look-03-tecnico.jpg'),
      tecnicoAlt: 'Desenho técnico frente do Look /03 O-I 27 detalhando blusa transpassada e calça flare',
      miniaturaSrc: null,
      miniaturaNote: null,
      swatches: [
        {
          src: assetUrl('assets/colecao-oi27/look-03-tecido-1.jpg'),
          label: '100% Algodão',
        },
        {
          src: assetUrl('assets/colecao-oi27/look-03-tecido-2.jpg'),
          label: '98% Algodão, 2% Elastano',
        },
      ],
      composition: ['100% Algodão', '98% Algodão, 2% Elastano'],
      description:
        'O design combina elementos clássicos e contemporâneos, destacando a blusa transpassada em azul-marinho, com mangas volumosas, e a calça flare em tonalidade clara. O contraste cromático e a construção da peça superior conferem identidade e sofisticação ao conjunto.',
    },
    {
      id: 'oi27-04',
      number: '/04',
      title: 'Blusa assimétrica ocre & pantalona',
      croquiSrc: assetUrl('assets/colecao-oi27/look-04-croqui.png'),
      croquiAlt: 'Croqui colorido do Look /04 O-I 27 com blusa assimétrica em amarelo-ocre de mangas amplas e calça pantalona',
      tecnicoSrc: null,
      tecnicoAlt: null,
      miniaturaSrc: assetUrl('assets/colecao-oi27/look-04-miniatura.png'),
      miniaturaAlt: 'Protótipo em miniatura confeccionada do Look /04 O-I 27 com top ocre e calça pantalona em denim listrado',
      miniaturaNote: 'Protótipo em miniatura confeccionada (p. 11 do portfólio, sem desenho técnico em traço preto).',
      swatches: [
        {
          src: assetUrl('assets/colecao-oi27/look-04-tecido-1.jpg'),
          label: '100% Algodão',
        },
        {
          src: assetUrl('assets/colecao-oi27/look-04-tecido-2.jpg'),
          label: '98% Algodão, 2% Elastano',
        },
      ],
      composition: ['100% Algodão', '98% Algodão, 2% Elastano'],
      description:
        'A proposta apresenta uma composição de caráter expressivo, com blusa assimétrica em amarelo-ocre, mangas amplas e calça pantalona de cintura alta. A combinação entre volumes, fluidez e contraste de cores resulta em um visual elegante e marcante.',
    },
  ],
};
