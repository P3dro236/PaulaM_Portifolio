import { assetUrl } from '../utils/assetUrl.js';

export const ACCESSORIES = {
  index: '05',
  season: '/ 25–26',
  prefix: null,
  title: 'Acessórios de Moda',
  subtitle: 'Projetos sociais (/ 25) e peças autorais (/ 26)',
  items: [
    {
      id: 'alegria-em-cores',
      yearLabel: '/ 25',
      category: 'Impacto Social',
      prefix: '///',
      title: 'Alegria em cores',
      pendingTitleNote: null,
      subtitle: 'Necessaire infantil',
      description:
        'Necessaire infantil desenvolvida em um projeto acadêmico de Design de Moda, com o propósito de doação a uma creche. A peça foi confeccionada com atenção à funcionalidade e à estética infantil, acompanhada de chaveiros personalizados que agregam identidade e delicadeza ao produto, reforçando o caráter social e solidário da proposta.',
      composition: '100% Algodão',
      swatches: [
        {
          src: assetUrl('assets/acessorios/alegria-tecido-1.jpg'),
          label: 'Estampa xadrez vichy vermelho · 100% Algodão',
        },
        {
          src: assetUrl('assets/acessorios/alegria-tecido-2.jpg'),
          label: 'Estampa listrada azul-água · 100% Algodão',
        },
      ],
      productImages: [
        {
          src: assetUrl('assets/acessorios/alegria-ilustra-azul.png'),
          alt: 'Ilustração da necessaire infantil Alegria em cores em algodão listrado azul-água com chaveiro de miçangas',
        },
        {
          src: assetUrl('assets/acessorios/alegria-ilustra-vichy.png'),
          alt: 'Ilustração da necessaire infantil Alegria em cores em xadrez vichy vermelho com flores bordadas e chaveiro',
        },
      ],
      editorialImage: {
        src: assetUrl('assets/acessorios/alegria-entrega-rosto-tampado.jpg'),
        alt: 'Registro da entrega solidária da necessaire Alegria em cores na creche, com rosto da criança preservado',
        privacyProtected: true,
      },
    },
    {
      id: 'bucket-hat',
      yearLabel: '/ 25',
      category: 'Impacto Social',
      prefix: null,
      title: 'Bucket Hat',
      pendingTitleNote: 'Rótulo descritivo mantido conforme PDF (sem título /// próprio).',
      subtitle: 'Doação hospitalar',
      description:
        'Bucket hat desenvolvido em um projeto acadêmico de Design de Moda, destinado à doação a um hospital oncológico. A peça foi confeccionada com o propósito de unir funcionalidade, criatividade e responsabilidade social, contribuindo para uma iniciativa solidária por meio do design e da produção artesanal.',
      composition: '100% Algodão',
      swatches: [
        {
          src: assetUrl('assets/acessorios/bucket-tecido-1.jpg'),
          label: 'Algodão azul-claro · 100% Algodão',
        },
        {
          src: assetUrl('assets/acessorios/bucket-tecido-2.jpg'),
          label: 'Algodão cru · 100% Algodão',
        },
      ],
      productImages: [
        {
          src: assetUrl('assets/acessorios/bucket-manequim.jpg'),
          alt: 'Fotografia do Bucket Hat artesanal confeccionado em 100% algodão no busto/manequim',
        },
      ],
      editorialImage: {
        src: assetUrl('assets/acessorios/bucket-editorial.jpg'),
        alt: 'Fotografia editorial do Bucket Hat em uso diante de mural urbano colorido',
        privacyProtected: false,
      },
    },
    {
      id: 'bolsa-ciao',
      yearLabel: '/ 26',
      category: 'Bolsa Autoral',
      prefix: '///',
      title: 'Bolsa CIAO!',
      pendingTitleNote: null,
      subtitle: 'Pintura à mão · Cultura italiana',
      description:
        'Bolsa autoral inspirada na cultura italiana, desenvolvida a partir de referências estéticas e elementos característicos da identidade cultural do país. A peça apresenta a saudação “Ciao” pintada à mão, valorizando o trabalho artesanal e a expressão artística, em uma proposta que une originalidade, identidade e design.',
      composition: '100% Algodão',
      swatches: [
        {
          src: assetUrl('assets/acessorios/ciao-tecido.jpg'),
          label: 'Algodão listrado preto e branco · 100% Algodão',
        },
      ],
      productImages: [
        {
          src: assetUrl('assets/acessorios/ciao-produto.png'),
          alt: 'Bolsa autoral CIAO! isolada em algodão listrado preto e branco com saudação CIAO! pintada à mão em vermelho',
        },
      ],
      editorialImage: {
        src: assetUrl('assets/acessorios/ciao-editorial.jpg'),
        alt: 'Fotografia editorial da Bolsa CIAO! em uso em espaço expositivo de galeria',
        privacyProtected: false,
      },
    },
    {
      id: 'bolsa-courino',
      yearLabel: '/ 26',
      category: 'Bolsa Autoral',
      prefix: null,
      title: 'Bolsa Autoral em Courino',
      pendingTitleNote: 'Rótulo descritivo mantido conforme PDF (sem título /// próprio).',
      subtitle: 'Modelagem hobo minimalista',
      description:
        'Bolsa autoral confeccionada em courino, desenvolvida a partir de uma proposta minimalista e funcional. A peça valoriza a simplicidade estética, com design versátil e acabamento que reforça sua identidade contemporânea.',
      composition: '100% Poliéster, PU',
      swatches: [
        {
          src: assetUrl('assets/acessorios/courino-tecido.jpg'),
          label: 'Courino preto · 100% Poliéster, PU',
        },
      ],
      productImages: [
        {
          src: assetUrl('assets/acessorios/courino-produto.png'),
          alt: 'Bolsa Autoral em Courino preta de modelagem hobo isolada sobre fundo transparente',
        },
      ],
      editorialImage: {
        src: assetUrl('assets/acessorios/courino-editorial.jpg'),
        alt: 'Fotografia editorial da Bolsa Autoral em Courino preta usada no ombro',
        privacyProtected: false,
      },
    },
  ],
};
