import { assetUrl } from '../utils/assetUrl.js';

export const RAIZES_VIVAS = {
  index: '04',
  season: '/ 26',
  prefix: '///',
  title: 'Raízes Vivas',
  subtitle: 'Look Conceitual',
  conceptParagraphs: [
    'Look conceitual desenvolvido em um projeto acadêmico de Design de Moda, inspirado na cultura afro-brasileira. A peça consiste em um kaftan que incorpora símbolos culturais em sua composição, valorizando a ancestralidade, a identidade e a preservação das tradições por meio da expressão artística e do vestuário.',
  ],
  swatches: [
    { id: 'rv-1', name: 'Marrom Terra', hex: '#3F2B24' },
    { id: 'rv-2', name: 'Marrom Chocolate', hex: '#573622' },
    { id: 'rv-3', name: 'Algodão Cru', hex: '#D2CAAE' },
    { id: 'rv-4', name: 'Branco Natural', hex: '#FEFEFE' },
  ],
  composition: '100% Algodão cru',
  graphicAssets: [
    {
      id: 'ref-editorial',
      src: assetUrl('assets/raizes-vivas/ref-editorial.jpg'),
      alt: 'Fotografia conceitual de referência afro-brasileira do projeto Raízes Vivas',
      caption: 'Referência conceitual',
    },
    {
      id: 'grafismo-terracota',
      src: assetUrl('assets/raizes-vivas/grafismo-terracota.jpg'),
      alt: 'Textura geométrica em terracota e preto inspirando os grafismos de Raízes Vivas',
      caption: 'Grafismo geométrico',
    },
    {
      id: 'simbolos-adinkra',
      src: assetUrl('assets/raizes-vivas/simbolos-adinkra.png'),
      alt: 'Coluna de cinco símbolos culturais e Adinkra aplicados nos barrados do kaftan Raízes Vivas',
      caption: 'Símbolos culturais · Adinkra',
    },
    {
      id: 'arvore-espiral',
      src: assetUrl('assets/raizes-vivas/arvore-espiral.png'),
      alt: 'Ilustração gráfica de espiral e árvore de raízes do projeto Raízes Vivas',
      caption: 'Espiral de raízes',
    },
    {
      id: 'figuras-estilizadas',
      src: assetUrl('assets/raizes-vivas/figuras-estilizadas.png'),
      alt: 'Ilustração de figuras estilizadas bordadas no peito do kaftan Raízes Vivas',
      caption: 'Motivo bordado no peito',
    },
    {
      id: 'tecido-algodao-cru',
      src: assetUrl('assets/raizes-vivas/tecido-algodao-cru.jpg'),
      alt: 'Amostra têxtil de 100% algodão cru utilizado na confecção do kaftan',
      caption: '100% Algodão cru',
    },
  ],
  croqui: {
    src: assetUrl('assets/raizes-vivas/croqui.png'),
    alt: 'Croqui ilustrado do kaftan Raízes Vivas com barrados em símbolos culturais e figuras no peito',
    label: 'Croqui Ilustrado · Look /01',
  },
  mannequin: {
    src: assetUrl('assets/raizes-vivas/peca-manequim.jpg'),
    alt: 'Fotografia da peça real confeccionada do kaftan Raízes Vivas em 100% algodão cru no manequim',
    label: 'Peça Real Confeccionada · Manequim',
  },
};
