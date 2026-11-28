import { assetUrl } from '../utils/assetUrl.js';

export const FIORE_ESTATE = {
  index: '03',
  season: 'P-V 27',
  prefix: '///',
  title: "Fiore D' Estate",
  subtitle: 'Coleção Cápsula & Lookbook',
  conceptParagraphs: [
    'Desenvolvida em um projeto acadêmico de Design de Moda, a coleção cápsula Fiore D’Estate tem como inspiração o verão europeu, traduzindo sua atmosfera leve e sofisticada por meio de uma paleta de cores quentes e tecidos fluidos. A proposta valoriza a elegância natural, o conforto e a delicadeza, refletindo a essência da estação em uma composição contemporânea e autoral.',
  ],
  swatches: [
    { id: 'fe-1', name: 'Vermelho Solar', hex: '#C50B07' },
    { id: 'fe-2', name: 'Amarelo Limoncello', hex: '#F7EA7D' },
    { id: 'fe-3', name: 'Rosa Antigo', hex: '#B37877' },
    { id: 'fe-4', name: 'Rosa Pétala', hex: '#F7C1C0' },
    { id: 'fe-5', name: 'Creme de Verão', hex: '#F9F5E0' },
    { id: 'fe-6', name: 'Champanhe Suave', hex: '#F1E5BF' },
    { id: 'fe-7', name: 'Azul Mediterrâneo', hex: '#88A5C7' },
    { id: 'fe-8', name: 'Branco Puro', hex: '#FEFEFE' },
  ],
  references: [
    {
      src: assetUrl('assets/fiore-destate/moodboard-verao.jpg'),
      alt: 'Fotografia de viela litorânea mediterrânea com flores inspirando Fiore D’Estate',
      kind: 'moodboard',
      caption: 'Atmosfera mediterrânea · Verão europeu',
    },
    {
      src: assetUrl('assets/fiore-destate/cetim-ref.jpg'),
      alt: 'Textura de cetim champanhe fluido de referência para Fiore D’Estate',
      kind: 'texture',
      caption: 'Fluidez acetinada · Referência têxtil',
    },
    {
      src: assetUrl('assets/fiore-destate/flor-azul.png'),
      alt: 'Ilustração botânica da flor azul que assina a coleção Fiore D’Estate',
      kind: 'botanical',
      caption: 'Elemento botânico · Flor azul',
    },
  ],
  looks: [
    {
      id: 'fiore-01',
      number: '/01',
      title: 'Top vermelho vazado & saia longa amarela',
      croquiSrc: assetUrl('assets/fiore-destate/look-01-croqui.png'),
      croquiAlt: 'Croqui colorido do Look /01 Fiore D’Estate com top vermelho intenso e saia longa amarelo-claro',
      tecnicoSrc: assetUrl('assets/fiore-destate/look-01-tecnico.png'),
      tecnicoAlt: 'Desenho técnico do Look /01 Fiore D’Estate com top vazado, saia longa e bolsa de palha com pingentes',
      miniaturaSrc: null,
      miniaturaNote: null,
      swatches: [
        {
          src: assetUrl('assets/fiore-destate/look-01-tecido-1.jpg'),
          label: '96% Poliéster, 4% Elastano',
        },
        {
          src: assetUrl('assets/fiore-destate/look-01-tecido-2.jpg'),
          label: '100% Poliéster',
        },
      ],
      composition: ['96% Poliéster, 4% Elastano', '100% Poliéster'],
      description:
        'Visual de forte contraste cromático que combina um top vermelho intenso — de alças largas, decote em V acentuado e recorte vazado central estruturado por tira — com uma saia longa em amarelo-claro salpicada por micropontos escuros e caimento fluido até à barra.',
    },
    {
      id: 'fiore-02',
      number: '/02',
      title: 'Corset romântico rosa & saia floral',
      croquiSrc: assetUrl('assets/fiore-destate/look-02-croqui.png'),
      croquiAlt: 'Croqui colorido do Look /02 Fiore D’Estate com top corset rosa-claro, corrente de pérolas e saia longa floral',
      tecnicoSrc: assetUrl('assets/fiore-destate/look-02-tecnico.png'),
      tecnicoAlt: 'Desenho técnico do Look /02 Fiore D’Estate detalhando corset sem alças com aplicação floral e saia longa',
      miniaturaSrc: null,
      miniaturaNote: null,
      swatches: [
        {
          src: assetUrl('assets/fiore-destate/look-02-tecido-1.jpg'),
          label: '100% Poliéster',
        },
        {
          src: assetUrl('assets/fiore-destate/look-02-tecido-2.jpg'),
          label: '100% Linho',
        },
      ],
      composition: ['100% Poliéster', '100% Linho'],
      description:
        'Composição de estética romântica em rosa-claro, estruturada por um top estilo corset sem alças com decote em coração, recortes verticais pespontados que definem a silhueta e aplicação floral na lateral superior, acompanhada por corrente de pérolas na cintura. A saia longa de cintura descida apresenta corte reto com ligeiro evasê na barra e estampa floral com arabescos em tom rosado mais escuro.',
    },
    {
      id: 'fiore-03',
      number: '/03',
      title: 'Conjunto champanhe com paetês & drapeado',
      croquiSrc: assetUrl('assets/fiore-destate/look-03-croqui.png'),
      croquiAlt: 'Croqui colorido do Look /03 Fiore D’Estate em tom champanhe com top de paetês e saia longa acetinada drapeada',
      tecnicoSrc: assetUrl('assets/fiore-destate/look-03-tecnico.png'),
      tecnicoAlt: 'Desenho técnico do Look /03 Fiore D’Estate detalhando top de alças finas drapeado e saia envolvente',
      miniaturaSrc: null,
      miniaturaNote: null,
      swatches: [
        {
          src: assetUrl('assets/fiore-destate/look-03-tecido-1.jpg'),
          label: '100% Poliéster (Cetim rosado)',
        },
        {
          src: assetUrl('assets/fiore-destate/look-03-tecido-2.jpg'),
          label: '100% Poliéster (Cetim champanhe)',
        },
        {
          src: assetUrl('assets/fiore-destate/look-03-tecido-3.jpg'),
          label: '100% Poliéster (Paetês)',
        },
      ],
      composition: ['100% Poliéster'],
      description:
        'Conjunto de inspiração festiva em tom champanhe claro, construído a partir do contraste entre brilho pontual, textura franzida e movimento assimétrico, integrando um top de alças finas com bojos estruturados bordados a paetês e faixa inferior drapeada transpassada. A saia longa acetinada exibe efeito envolvente com nó lateral drapeado e cauda de faixa prolongada.',
    },
    {
      id: 'fiore-04',
      number: '/04',
      title: 'Top halter azul-celeste & saia botânica',
      croquiSrc: assetUrl('assets/fiore-destate/look-04-croqui.png'),
      croquiAlt: 'Croqui colorido do Look /04 Fiore D’Estate com top halter azul-celeste com argola central e saia longa floral azul',
      tecnicoSrc: assetUrl('assets/fiore-destate/look-04-tecnico.png'),
      tecnicoAlt: 'Desenho técnico do Look /04 Fiore D’Estate detalhando top halter com argola e saia longa transpassada',
      miniaturaSrc: null,
      miniaturaNote: null,
      swatches: [
        {
          src: assetUrl('assets/fiore-destate/look-04-tecido-1.jpg'),
          label: 'Estampa botânica azul e branco',
        },
        {
          src: assetUrl('assets/fiore-destate/look-04-tecido-2.jpg'),
          label: '96% Poliéster, 4% Elastano',
        },
      ],
      composition: ['96% Poliéster, 4% Elastano'],
      description:
        'Proposta leve e estival que associa um top azul-celeste liso — de modelagem halter, decote cavado e abertura central unida por argola metálica — a uma saia longa clara com transpasse frontal suave e estampa botânica em aguarela azul de caimento natural.',
    },
  ],
  lookbook: {
    title: "LOOKBOOK /// FIORE D' ESTATE",
    coverSrc: assetUrl('assets/fiore-destate/lookbook/capa.png'),
    coverAlt: "Capa editorial do Lookbook nova coleção FIORE D' ESTATE com ilustração floral azul",
    coverSubtitle: "nova coleção · FIORE D' ESTATE",
    intro:
      'Desenvolvido como um projeto acadêmico de Design de Moda, o lookbook Fiore D’Estate apresenta uma proposta visual inspirada no verão europeu. A composição reúne fotografias editoriais, diferentes poses e detalhes das peças, valorizando a estética da coleção cápsula por meio de uma identidade visual leve, sofisticada e contemporânea.',
    items: Array.from({ length: 11 }, (_, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      return {
        id: `fiore-editorial-${num}`,
        indexLabel: `${num}/11`,
        src: assetUrl(`assets/fiore-destate/lookbook/editorial-${num}.jpg`),
        alt: `Fotografia editorial ${num}/11 do Lookbook Fiore D' Estate`,
        caption: `Lookbook Fiore D' Estate · ${num}/11`,
      };
    }),
  },
};
