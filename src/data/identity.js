import { assetUrl } from '../utils/assetUrl.js';

export const IDENTITY = {
  name: 'PAULA M.MIOTTO',
  monogram: 'PM',
  documentType: 'PORTFÓLIO',
  role: 'Design de Moda',
  location: 'Goiânia, GO',
  email: 'contatodimiotto@gmail.com',
  emailVerificationNotice:
    '[PENDENTE DE CONFIRMAÇÃO] Na camada de texto da p. 1 do PDF consta "contatodimiott0@gmail.com" (dígito 0 no lugar da letra "o"). Confirmar grafia com a autora antes do deploy.',
  instagram: {
    handle: '@di_miotto',
    url: 'https://instagram.com/di_miotto',
  },
  // Para publicar a biografia e o retrato reais da autora, edite os blocos bio/portrait abaixo.
  bio: {
    pending: true,
    label: '[PENDENTE — Biografia em preenchimento pela autora]',
    note: 'Espaço editorial reservado para a trajetória, formação e manifesto autoral de Paula M. Miotto. Nenhum texto fictício foi incluído.',
    paragraphs: [],
  },
  portrait: {
    pending: true,
    showFrame: true,
    label: '[PENDENTE — Retrato autoral]',
    note: 'Moldura opcional reservada para retrato institucional da autora.',
    src: null,
  },
  heroVisuals: {
    mannequin: {
      src: assetUrl('assets/raizes-vivas/peca-manequim.jpg'),
      alt: 'Kaftan real confeccionado em 100% algodão cru do Look Conceitual Raízes Vivas no manequim',
      caption: 'Peça real · Raízes Vivas',
    },
    croqui: {
      src: assetUrl('assets/raizes-vivas/croqui.png'),
      alt: 'Croqui autoral recortado do Kaftan Raízes Vivas com grafismos ancestrais',
      caption: 'Croqui autoral',
    },
  },
  curatorialIndex: [
    {
      number: '01',
      id: 'cartela',
      title: 'Cartela de Cores',
      season: 'I/26',
      subtitle: 'Clarice Lispector',
      countLabel: '9 Pantones',
      href: '#cartela',
    },
    {
      number: '02',
      id: 'colecao-oi27',
      title: 'Coleção Cápsula',
      season: 'O-I 27',
      subtitle: 'Anos 1970 & Diesel',
      countLabel: '4 Looks',
      href: '#colecao-oi27',
    },
    {
      number: '03',
      id: 'fiore-destate',
      title: "Fiore D' Estate",
      season: 'P-V 27',
      subtitle: 'Coleção & Lookbook',
      countLabel: '4 Looks · 11 Fotos',
      href: '#fiore-destate',
    },
    {
      number: '04',
      id: 'raizes-vivas',
      title: 'Raízes Vivas',
      season: '/ 26',
      subtitle: 'Look Conceitual',
      countLabel: '1 Peça Real',
      href: '#raizes-vivas',
    },
    {
      number: '05',
      id: 'acessorios',
      title: 'Acessórios de Moda',
      season: '/ 25–26',
      subtitle: 'Social & Autoral',
      countLabel: '4 Projetos',
      href: '#acessorios',
    },
  ],
  navLinks: [
    { label: 'Sobre', href: '#sobre' },
    { label: 'Cartela', href: '#cartela' },
    { label: 'O-I 27', href: '#colecao-oi27' },
    { label: 'Fiore', href: '#fiore-destate' },
    { label: 'Raízes', href: '#raizes-vivas' },
    { label: 'Acessórios', href: '#acessorios' },
    { label: 'Contato', href: '#contato' },
  ],
  footerCredit: {
    label: 'Código · P3dro236',
    url: 'https://github.com/P3dro236',
  },
};
