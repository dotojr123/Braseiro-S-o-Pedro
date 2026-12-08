import { MenuTabId, SeatingOption } from '../types';

export const RESTAURANT_INFO = {
  name: 'Braseiro São Pedro',
  established: 'Est. 2025',
  tagline: 'Fogo, Brasa e Alta Gastronomia.',
  address: 'Rua Dr. Nelson de Sá Earp, 307',
  cityStateZip: 'Centro, Petrópolis — RJ, 25680-195',
  hours: 'Todos os dias: 11h00 às 01h00',
  phoneDisplay: '(24) 2020-1497',
  phoneHref: 'tel:+552420201497',
  whatsappDisplay: '(24) 8121-0278',
  whatsappNumber: '5524981210278',
  email: 'braseirosaopedro@gmail.com',
  instagramHandle: '@braseirosaopedro',
  instagramUrl: 'https://instagram.com/braseirosaopedro',
  mapsUrl: 'https://maps.app.goo.gl/KzDuiZojw3zckjxy5',
} as const;

export const GENERATED_ASSETS = {
  heroSteak: '/src/assets/images/hero_steak_brasa_1796708414768.webp',
  featuredBabyBeef: '/src/assets/images/featured_baby_beef_1796708414286.webp',
  featuredPaoAlho: '/src/assets/images/featured_pao_alho_1796708413862.webp',
  featuredCupim: '/src/assets/images/featured_cupim_1796708415635.webp',
  specialChefPicanha: '/src/assets/images/special_chef_picanha_1796708414721.webp',
  galleryDiningSalao: '/src/assets/images/gallery_dining_salao_1796708415860.webp',
} as const;

export interface FeaturedCardItem {
  id: string;
  title: string;
  price: string;
  description: string;
  image: string;
  alt: string;
}

export const FEATURED_STARTERS: FeaturedCardItem[] = [
  {
    id: 'baby-beef-gorgonzola',
    title: 'Baby Beef com Creme de Gorgonzola',
    price: 'R$ 99',
    description:
      'Cortes preparados na brasa (300g), finalizados com creme de gorgonzola suave e batata portuguesa crocante.',
    image: GENERATED_ASSETS.featuredBabyBeef,
    alt: 'Baby Beef fatiado com creme de gorgonzola e batata portuguesa',
  },
  {
    id: 'pao-de-alho',
    title: 'Dupla de Pão de Alho com Parmesão',
    price: 'R$ 22',
    description:
      'Crocante por fora e cremoso por dentro, gratinado na brasa com queijo parmesão. (Unidade individual: R$ 13)',
    image: GENERATED_ASSETS.featuredPaoAlho,
    alt: 'Pão de alho artesanal gratinado com parmesão na brasa',
  },
  {
    id: 'cupim-braseiro',
    title: 'Cupim do Braseiro',
    price: 'R$ 89',
    description:
      'Cupim casqueirado (300g) lentamente na brasa, finalizado na manteiga e servido com batata frita.',
    image: GENERATED_ASSETS.featuredCupim,
    alt: 'Cupim do Braseiro finalizado na manteiga com batatas crocantes',
  },
];

export interface FavoriteHighlightItem {
  id: string;
  title: string;
  price: string;
  description: string;
  category: string;
  rating: string;
  emblem: 'burger' | 'carreteiro' | 'pudim' | 'chopp';
}

export const HOUSE_FAVORITES: FavoriteHighlightItem[] = [
  {
    id: 'trio-mini-burger',
    title: 'Trio Mini Burger',
    price: 'R$ 39',
    description: 'Três mini burgers preparados na brasa com blend especial da casa, suculentos e no ponto ideal.',
    category: 'Na Brasa',
    rating: '5.0',
    emblem: 'burger',
  },
  {
    id: 'arroz-sao-pedro',
    title: 'Arroz São Pedro (Carreteiro com Nata)',
    price: 'R$ 29',
    description: 'O carro-chefe dos acompanhamentos: arroz carreteiro temperado na casa e finalizado com nata cremosa.',
    category: 'Receita da Casa',
    rating: '5.0',
    emblem: 'carreteiro',
  },
  {
    id: 'pudim-tradicional',
    title: 'Pudim Tradicional',
    price: 'R$ 22',
    description: 'Receita clássica e cremosa de pudim de leite condensado, com calda dourada de caramelo artesanal.',
    category: 'Sobremesa',
    rating: '5.0',
    emblem: 'pudim',
  },
  {
    id: 'chopp-pressao',
    title: 'Chopp Amstel & Heineken',
    price: 'A partir de R$ 11',
    description: 'Chopp na temperatura ideal (300ml e 500ml), além de long necks especiais, Praya sem glúten e Baden Baden.',
    category: 'Sempre Trincando',
    rating: '5.0',
    emblem: 'chopp',
  },
];

export interface MenuDish {
  name: string;
  price: string;
  description?: string;
}

export const MENU_TABS: { id: MenuTabId; label: string }[] = [
  { id: 'entradas', label: 'Para Começar' },
  { id: 'cortes', label: 'Cortes da Brasa' },
  { id: 'acompanhamentos', label: 'Acompanhamentos & Molhos' },
  { id: 'executivo', label: 'Executivo & Kids' },
  { id: 'sobremesas', label: 'Sobremesas' },
  { id: 'bebidas', label: 'Bebidas & Drinks' },
  { id: 'vinhos', label: 'Carta de Vinhos' },
];

export const ENTRADAS_COL_1: MenuDish[] = [
  {
    name: 'Baby Beef com Creme de Gorgonzola',
    price: 'R$ 99',
    description: 'Cortes preparados na brasa (300g), finalizados com creme de gorgonzola suave e batata portuguesa crocante.',
  },
  {
    name: 'Cupim do Braseiro',
    price: 'R$ 89',
    description: 'Cupim casqueirado (300g) lentamente na brasa, finalizado na manteiga e servido com batata frita.',
  },
  {
    name: 'Coração da Brasa',
    price: 'R$ 39',
    description: 'Corações selecionados, grelhados na brasa e finalizados no ponto ideal, macios e suculentos.',
  },
  {
    name: 'Provoleta com Melado',
    price: 'R$ 39',
    description: 'Queijo provoleta grelhado na brasa, servido com melado levemente adocicado.',
  },
  { name: 'Dupla de Croquete', price: 'R$ 24' },
  { name: 'Empanada Argentina', price: 'R$ 15', description: 'Recheio de Maminha desfiada em massa crocante.' },
];

export const ENTRADAS_COL_2: MenuDish[] = [
  { name: 'Torresmo de Rolo', price: 'R$ 59' },
  {
    name: 'Trio Mini Burger',
    price: 'R$ 39',
    description: 'Três mini burgers preparados na brasa com blend especial da casa, suculentos e no ponto ideal.',
  },
  {
    name: 'Trio Pastel de Brasa',
    price: 'R$ 35',
    description: 'Maminha desfiada com queijo · Coração com creme de alho assado · Queijo coalho com melaço · Costela Suína com Barbecue.',
  },
  { name: 'Dupla de Pão de Alho com Parmesão', price: 'R$ 22' },
  { name: 'Pão de Alho com Parmesão (Unidade)', price: 'R$ 13' },
  { name: 'Linguiça na Brasa', price: 'R$ 13', description: 'Acompanhada de molho à campanha.' },
];

export const CORTES_DA_BRASA: { name: string; half: string; full: string }[] = [
  { name: 'Baby Beef', half: 'R$ 79', full: 'R$ 149' },
  { name: 'Maminha', half: 'R$ 79', full: 'R$ 149' },
  { name: 'Cupim', half: 'R$ 79', full: 'R$ 149' },
  { name: 'Chorizo', half: 'R$ 99', full: 'R$ 189' },
  { name: 'Picanha', half: 'R$ 119', full: 'R$ 199' },
  { name: 'Fraldinha', half: '—', full: 'R$ 159' },
  { name: 'Galeto Desossado', half: '—', full: 'R$ 49' },
];

export const DONENESS_GUIDE: { title: string; desc: string; gradient: string }[] = [
  { title: 'Mal Passado', desc: 'Carne bem vermelha e centro frio.', gradient: 'from-[#9d2326] to-[#c63638]' },
  { title: 'Ao ponto p/ mal passado', desc: 'Centro da carne vermelho e morno.', gradient: 'from-[#a63434] to-[#c54f4b]' },
  { title: 'Ao ponto', desc: 'Centro rosado com um toque vermelho e morno.', gradient: 'from-[#9d4f49] to-[#b96e67]' },
  { title: 'Ao ponto p/ bem passado', desc: 'Centro marrom/rosado de morno para quente.', gradient: 'from-[#7c5145] to-[#9a6d60]' },
  { title: 'Bem passado', desc: 'Centro quente e marrom.', gradient: 'from-[#5c3f33] to-[#735446]' },
];

export const ARROZ_ITEMS: MenuDish[] = [
  { name: 'Arroz Branco', price: 'R$ 19' },
  { name: 'Arroz de Brócolis', price: 'R$ 25' },
  { name: 'Arroz à Piamontese', price: 'R$ 29' },
  { name: 'Arroz São Pedro (Carreteiro com Nata)', price: 'R$ 29' },
];

export const BATATAS_ITEMS: MenuDish[] = [
  { name: 'Batata Palito', price: 'R$ 35' },
  { name: 'Batata Purê', price: 'R$ 28' },
  { name: 'Batata Portuguesa', price: 'R$ 35' },
  { name: 'Legumes na Brasa', price: 'R$ 29' },
];

export const FAROFAS_ITEMS: MenuDish[] = [
  { name: 'Farofa de Ovos', price: 'R$ 25' },
  { name: 'Farofa de Banana', price: 'R$ 25' },
  { name: 'Farofa de Alho e Cebola', price: 'R$ 22' },
  { name: 'Feijão Preto', price: 'R$ 18' },
  { name: 'Feijão Tropeiro', price: 'R$ 25' },
  { name: 'Vinagrete', price: 'R$ 14' },
];

export const MOLHOS_ITEMS: MenuDish[] = [
  { name: 'Chimichurri da Casa', price: 'R$ 10', description: 'Clássico argentino com ervas frescas.' },
  { name: 'Molho de Blue Cheese', price: 'R$ 10', description: 'Cremoso e intenso.' },
  { name: 'Barbecue Defumado', price: 'R$ 10', description: 'Base de tomate e especiarias.' },
  { name: 'Molho de Alho Assado', price: 'R$ 10', description: 'Leve e aromático.' },
];

export const EXECUTIVO_ITEMS: MenuDish[] = [
  { name: 'Picanha Executivo', price: 'R$ 69' },
  { name: 'Chorizo Executivo', price: 'R$ 59' },
  { name: 'Maminha Executivo', price: 'R$ 49' },
  { name: 'Baby Beef Executivo', price: 'R$ 49' },
  { name: 'Meio Galeto Executivo', price: 'R$ 39' },
];

export const KIDS_ITEMS: MenuDish[] = [
  {
    name: 'Franguinho na Brasa',
    price: 'R$ 29',
    description: 'Cubos suculentos de frango temperados e grelhados, acompanhados de purê de batatas e arroz branco.',
  },
  {
    name: 'Mini Parrillita',
    price: 'R$ 35',
    description: 'Tirinhas de baby beef grelhadas na brasa, servidas com arroz branco soltinho e batatinhas crocantes.',
  },
  {
    name: 'Braseirinho Mac & Beef',
    price: 'R$ 39',
    description: 'Macarrão espaguete com molho ao sugo com tirinhas de carne ou cubos de frango, finalizado com queijo ralado.',
  },
];

export const SOBREMESAS_COL_1: MenuDish[] = [
  {
    name: 'Pudim Tradicional',
    price: 'R$ 22',
    description: 'Receita clássica e cremosa de pudim de leite condensado, com calda dourada de caramelo artesanal.',
  },
  {
    name: 'Abacaxi Grelhado com Canela',
    price: 'R$ 25',
    description: 'Fatias de abacaxi caramelizadas na grelha, polvilhadas com açúcar e canela.',
  },
];

export const SOBREMESAS_COL_2: MenuDish[] = [
  {
    name: 'Banana na Brasa com Canela & Sorvete',
    price: 'R$ 27',
    description: 'Banana grelhada na brasa com toque de canela, servida com sorvete cremoso de leite e calda de doce de leite.',
  },
  {
    name: 'Cookie Recheado com Sorvete',
    price: 'R$ 29',
    description: 'Cookie gigante de chocolate recheado com creme de avelã, servido quente com bola de sorvete de baunilha.',
  },
];

export const CERVEJAS_ITEMS: MenuDish[] = [
  { name: 'Chopp Amstel 300ml / 500ml', price: 'R$ 11 / R$ 18' },
  { name: 'Chopp Heineken 300ml / 500ml', price: 'R$ 13 / R$ 20' },
  { name: 'Heineken Long Neck / Heineken 0.0', price: 'R$ 15' },
  { name: 'Heineken 600ml', price: 'R$ 21' },
  { name: 'Amstel 600ml', price: 'R$ 18' },
  { name: 'IPA Lagunitas Long Neck', price: 'R$ 18' },
  { name: 'Praya Long Neck (sem glúten)', price: 'R$ 16' },
  { name: 'Blue Moon Long Neck', price: 'R$ 17' },
  { name: 'Baden Baden', price: 'R$ 25' },
];

export const NAO_ALCOOLICOS_ITEMS: MenuDish[] = [
  { name: 'Água sem gás / com gás', price: 'R$ 8 / R$ 9' },
  { name: 'Refrigerante KS / Lata', price: 'R$ 9 / R$ 10' },
  { name: 'Mate da Casa / Suco Natural', price: 'R$ 15' },
  { name: 'Café Expresso / Redbull', price: 'R$ 10 / R$ 19' },
  { name: "Doses: Jack Daniel's / Licor 43", price: 'R$ 24' },
  { name: 'Doses: Campari / Tequila', price: 'R$ 17' },
  { name: 'Doses: Vodka Smirnoff / Cachaça', price: 'R$ 15 / R$ 14' },
];

export const DRINKS_ITEMS: MenuDish[] = [
  { name: 'Caipirinha', price: 'R$ 25', description: 'Cachaça, fruta espremida ou batida e açúcar.' },
  { name: 'Caipivodka', price: 'R$ 29', description: 'Vodka, fruta espremida ou batida e açúcar.' },
  { name: 'Piña Colada', price: 'R$ 30', description: 'Rum, abacaxi e leite de coco.' },
  { name: 'Gin Tônica', price: 'R$ 31', description: 'Gin, água, tônica e especiarias.' },
  { name: 'Carajillo', price: 'R$ 32', description: 'Licor 43 com café expresso.' },
  { name: 'Moscow Mule', price: 'R$ 34', description: 'Vodka, gengibre e espuma de limão.' },
  { name: 'Gin Tropical', price: 'R$ 38', description: 'Gin, água tônica, Redbull Tropical e especiarias.' },
  { name: 'Negroni', price: 'R$ 39', description: 'Gin, Campari e Vermute Rosso.' },
  { name: 'Aperol Spritz', price: 'R$ 39', description: 'Aperol, espumante e água com gás.' },
];

export const VINHOS_ARGENTINA: MenuDish[] = [
  { name: 'Bianchi Famiglia Malbec', price: 'R$ 149' },
  { name: 'Bianchi Los Primos Malbec', price: 'R$ 99' },
  { name: 'Bianchi Los Primos Cabernet Sauvignon', price: 'R$ 99' },
  { name: 'Bianchi Particular Malbec', price: 'R$ 299' },
];

export const VINHOS_CHILE: MenuDish[] = [
  { name: 'Apaltagua Selection Carmenere', price: 'R$ 119' },
  { name: 'Apaltagua Selection Sauvignon Blanc', price: 'R$ 79' },
  { name: 'Apaltagua Res Especial Pinot Noir', price: 'R$ 119' },
  { name: 'Apaltagua Res Especial Chardonnay', price: 'R$ 119' },
  { name: 'Apaltagua Res Especial Cabernet Sauvignon', price: 'R$ 119' },
  { name: 'Apaltagua Res Envero P Blend / Envero Blanc', price: 'R$ 139' },
  { name: 'Estampa Gold Cabernet Sauvignon', price: 'R$ 299' },
  { name: 'Santa Loreta (Cabernet / Sauv. Blanc / Carmenere)', price: 'R$ 23' },
];

export const VINHOS_PORTUGAL: MenuDish[] = [
  { name: 'Encosta das Perdizes Res Doc Tinto', price: 'R$ 169' },
  { name: 'Encosta das Perdizes Regional Res Alentejano', price: 'R$ 89' },
  { name: 'Linhas Tortas Res Grande Escolha', price: 'R$ 159' },
  { name: 'Encosta das Perdizes Res Doc Alentejo Branco', price: 'R$ 169' },
  { name: 'Encosta das Perdizes Syrah Rosé', price: 'R$ 139' },
];

export const VINHOS_EUROPA_BRASIL: MenuDish[] = [
  { name: 'Espanha · Vinho Fino Tinto Seco Orube Garnacha', price: 'R$ 249' },
  { name: 'Espanha · Espumante Cava Freixenet Cordon Negro Brut', price: 'R$ 139' },
  { name: 'Itália · Vinho Fino Tinto Seco Freixenet Chianti D.O.C.G', price: 'R$ 169' },
  { name: 'Brasil · Lidio Carraro Espumante Faces do Brasil Brut', price: 'R$ 129' },
];

export const GALLERY_ITEMS = [
  {
    id: 'salao',
    image: GENERATED_ASSETS.galleryDiningSalao,
    alt: 'Salão principal do Braseiro São Pedro com iluminação quente e brasa ao fundo',
    caption: 'Salão Principal — Centro Histórico de Petrópolis',
  },
  {
    id: 'chef-spread',
    image: GENERATED_ASSETS.specialChefPicanha,
    alt: 'Picanha na pedra vulcânica com arroz carreteiro e pudim tradicional',
    caption: 'Sugestão do Chef — Picanha 300g, Arroz São Pedro e Pudim',
  },
  {
    id: 'brasa-cortes',
    image: GENERATED_ASSETS.heroSteak,
    alt: 'Cortes nobres fatiados na tábua com flor de sal e alecrim',
    caption: 'Cortes na Brasa — Ponto exato escolhido à mesa',
  },
  {
    id: 'gastronomia',
    image: GENERATED_ASSETS.featuredBabyBeef,
    alt: 'Baby Beef com creme de gorgonzola e batatas portuguesas',
    caption: 'Entradas & Petiscos — Cozinha artesanal da serra',
  },
];

export const TESTIMONIALS = [
  {
    initials: 'MR',
    name: 'Mariana Ribeiro',
    role: 'Cliente frequente · Petrópolis',
    quote:
      'A picanha no ponto exato e o Arroz São Pedro com nata são imperdíveis. Ambiente super agradável no Centro e atendimento impecável.',
  },
  {
    initials: 'RD',
    name: 'Rafael Duarte',
    role: 'Almoço Executivo · Centro Histórico',
    quote:
      'Almoço executivo excelente durante a semana e chopp sempre trincando. O pudim tradicional fecha a experiência com chave de ouro.',
  },
  {
    initials: 'CA',
    name: 'Camila Andrade',
    role: 'Jantar em Família · Área Kids',
    quote:
      'Fomos em família e foi perfeito: cardápio kids caprichado, espaço para as crianças brincarem no pula-pula e drinks maravilhosos.',
  },
];

export const SEATING_OPTIONS: SeatingOption[] = [
  'Salão Principal',
  'Próximo à Área Kids',
  'Almoço Executivo',
  'Mesa do Chef',
];

export const TIME_OPTIONS = ['12:00', '13:30', '19:30', '20:30', '21:30'];

export const PARTY_SIZE_OPTIONS = [
  '2 pessoas',
  '4 pessoas',
  '6 pessoas',
  '8+ pessoas / Evento',
];
