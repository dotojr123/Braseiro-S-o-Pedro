export type StageMode = 'carousel' | 'detail' | 'customize' | 'list';

export type DonenessOptionId =
  | 'mal-passado'
  | 'ponto-mal'
  | 'ao-ponto'
  | 'ponto-bem'
  | 'bem-passado';

export interface DonenessChoice {
  id: DonenessOptionId;
  label: string;
  shortLabel: string;
  description: string;
  emberColor: string;
}

export interface CustomIngredient {
  id: string;
  name: string;
  shortName: string;
  priceDelta: number;
  category: 'guarnicao' | 'molho' | 'finalizacao';
  accentHex: string;
  description: string;
}

export interface StageDish {
  id: string;
  title: string;
  subtitle: string;
  category: 'Cortes da Brasa' | 'Entradas da Brasa' | 'Sugestão do Chef';
  basePrice: number;
  portionLabel: string;
  prepLabel: string;
  specLabel: string;
  rating: string;
  reviewCount: number;
  description: string;
  image: string;
  alt: string;
  supportsDoneness: boolean;
  defaultIngredientIds: string[];
}

export interface SavedStageSelection {
  key: string;
  dishId: string;
  title: string;
  donenessLabel?: string;
  ingredientNames: string[];
  unitPrice: number;
  quantity: number;
  image: string;
}

export const DONENESS_CHOICES: DonenessChoice[] = [
  {
    id: 'mal-passado',
    label: 'Mal Passado',
    shortLabel: 'Mal',
    description: 'Carne bem vermelha e centro frio.',
    emberColor: '#b91c1c',
  },
  {
    id: 'ponto-mal',
    label: 'Ao ponto para mal passado',
    shortLabel: 'Ponto Mal',
    description: 'Centro da carne vermelho e morno.',
    emberColor: '#dc2626',
  },
  {
    id: 'ao-ponto',
    label: 'Ao ponto',
    shortLabel: 'Ao Ponto',
    description: 'Centro rosado com um toque vermelho e morno.',
    emberColor: '#c2410c',
  },
  {
    id: 'ponto-bem',
    label: 'Ao ponto para bem passado',
    shortLabel: 'Ponto Bem',
    description: 'Centro marrom/rosado de morno para quente.',
    emberColor: '#9a3412',
  },
  {
    id: 'bem-passado',
    label: 'Bem passado',
    shortLabel: 'Bem',
    description: 'Centro quente e marrom.',
    emberColor: '#78350f',
  },
];

export const CUSTOM_INGREDIENTS: CustomIngredient[] = [
  {
    id: 'alecrim-flor-sal',
    name: 'Alecrim & Flor de Sal',
    shortName: 'Alecrim & Sal',
    priceDelta: 0,
    category: 'finalizacao',
    accentHex: '#65a30d',
    description: 'Finalização aromática na brasa com manteiga de ervas.',
  },
  {
    id: 'chimichurri-casa',
    name: 'Chimichurri da Casa',
    shortName: 'Chimichurri',
    priceDelta: 10,
    category: 'molho',
    accentHex: '#15803d',
    description: 'Ervas frescas picadas, alho confitado e azeite extravirgem.',
  },
  {
    id: 'arroz-sao-pedro',
    name: 'Arroz São Pedro (Nata)',
    shortName: 'Arroz Nata',
    priceDelta: 29,
    category: 'guarnicao',
    accentHex: '#d4a359',
    description: 'Carreteiro temperado na casa e finalizado com nata cremosa.',
  },
  {
    id: 'batata-portuguesa',
    name: 'Batata Portuguesa',
    shortName: 'Batata',
    priceDelta: 20,
    category: 'guarnicao',
    accentHex: '#ca8a04',
    description: 'Lâminas douradas e crocantes preparadas na hora.',
  },
  {
    id: 'gorgonzola-suave',
    name: 'Creme de Gorgonzola',
    shortName: 'Gorgonzola',
    priceDelta: 18,
    category: 'molho',
    accentHex: '#eab308',
    description: 'Creme aveludado de queijo azul para acompanhar carnes.',
  },
];

export const STAGE_DISHES: StageDish[] = [
  {
    id: 'picanha-brasa',
    title: 'Picanha da Brasa',
    subtitle: 'Corte Nobre · Pedra Vulcânica',
    category: 'Sugestão do Chef',
    basePrice: 119,
    portionLabel: 'Meia 300g',
    prepLabel: 'Assada na Brasa',
    specLabel: 'Ponto à escolha · 300g',
    rating: '5.0',
    reviewCount: 142,
    description:
      'Corte nobre selado em alta temperatura na grelha de carvão, fatiado na tábua ou pedra vulcânica com suculência preservada.',
    image: '/assets/images/special_chef_picanha_1796708414721.webp',
    alt: 'Picanha fatiada na pedra vulcânica com arroz carreteiro e acompanhamentos',
    supportsDoneness: true,
    defaultIngredientIds: ['alecrim-flor-sal', 'arroz-sao-pedro'],
  },
  {
    id: 'baby-beef-gorgonzola',
    title: 'Baby Beef com Gorgonzola',
    subtitle: 'Entrada Clássica · Serra',
    category: 'Entradas da Brasa',
    basePrice: 99,
    portionLabel: 'Porção 300g',
    prepLabel: 'Grelhado na Brasa',
    specLabel: 'Finalizado com Creme · 300g',
    rating: '4.9',
    reviewCount: 98,
    description:
      'Tiras macias de Baby Beef grelhadas na brasa (300g), banhadas em creme de gorgonzola suave com batata portuguesa crocante.',
    image: '/assets/images/featured_baby_beef_1796708414286.webp',
    alt: 'Baby Beef fatiado com creme de gorgonzola e batata portuguesa',
    supportsDoneness: true,
    defaultIngredientIds: ['gorgonzola-suave', 'batata-portuguesa'],
  },
  {
    id: 'cupim-braseiro',
    title: 'Cupim do Braseiro',
    subtitle: 'Cocção Lenta · Manteiga',
    category: 'Cortes da Brasa',
    basePrice: 89,
    portionLabel: 'Porção 300g',
    prepLabel: 'Casqueirado na Brasa',
    specLabel: 'Desmanchando · 300g',
    rating: '4.9',
    reviewCount: 116,
    description:
      'Cupim casqueirado lentamente sobre brasa viva, finalizado na manteiga de garrafa e servido com batatas douradas.',
    image: '/assets/images/featured_cupim_1796708415635.webp',
    alt: 'Cupim do Braseiro finalizado na manteiga com batatas crocantes',
    supportsDoneness: false,
    defaultIngredientIds: ['alecrim-flor-sal', 'batata-portuguesa'],
  },
  {
    id: 'chorizo-alecrim',
    title: 'Bife de Chorizo Nobre',
    subtitle: 'Marmorização Intensa',
    category: 'Cortes da Brasa',
    basePrice: 99,
    portionLabel: 'Meia 300g',
    prepLabel: 'Churrasco na Brasa',
    specLabel: 'Capa de Gordura Dourada',
    rating: '4.9',
    reviewCount: 84,
    description:
      'Contrafilé argentino espesso com marmorização equilibrada, crosta caramelizada no fogo alto e ramo de alecrim fresco.',
    image: '/assets/images/hero_steak_brasa_1796708414768.webp',
    alt: 'Corte nobre de Chorizo na tábua de madeira com alecrim e flor de sal',
    supportsDoneness: true,
    defaultIngredientIds: ['alecrim-flor-sal', 'chimichurri-casa'],
  },
  {
    id: 'pao-alho-parmesao',
    title: 'Dupla de Pão de Alho',
    subtitle: 'Acompanhamento Artesanal',
    category: 'Entradas da Brasa',
    basePrice: 22,
    portionLabel: '2 Unidades',
    prepLabel: 'Tostado na Grelha',
    specLabel: 'Crosta de Parmesão',
    rating: '5.0',
    reviewCount: 164,
    description:
      'Pão artesanal recheado com creme de alho assado e gratinado diretamente sobre a brasa com queijo parmesão curado.',
    image: '/assets/images/featured_pao_alho_1796708413862.webp',
    alt: 'Pão de alho artesanal gratinado com parmesão na brasa',
    supportsDoneness: false,
    defaultIngredientIds: ['alecrim-flor-sal'],
  },
];

export function wrapCarouselIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function getCircularOffset(index: number, activeIndex: number, length: number): number {
  if (length <= 1) return 0;
  let diff = index - activeIndex;
  const half = length / 2;
  if (diff > half) diff -= length;
  if (diff < -half) diff += length;
  return diff;
}

export function toggleIngredientSelection(currentIds: string[], targetId: string): string[] {
  if (!targetId) return currentIds;
  if (currentIds.includes(targetId)) {
    return currentIds.filter((id) => id !== targetId);
  }
  return [...currentIds, targetId];
}

export function calculateCustomizedDishPrice(
  dish: Pick<StageDish, 'basePrice' | 'defaultIngredientIds'>,
  selectedIngredientIds: string[],
  catalog: CustomIngredient[] = CUSTOM_INGREDIENTS
): number {
  const defaultSet = new Set(dish.defaultIngredientIds);
  const selectedSet = new Set(selectedIngredientIds);
  let total = dish.basePrice;

  for (const item of catalog) {
    const wasDefault = defaultSet.has(item.id);
    const isSelected = selectedSet.has(item.id);
    if (!wasDefault && isSelected) {
      total += item.priceDelta;
    } else if (wasDefault && !isSelected && item.priceDelta > 0) {
      total -= Math.round(item.priceDelta * 0.5);
    }
  }

  return Math.max(10, total);
}

export function formatBRL(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  return `R$ ${safe}`;
}

export function buildSelectionKey(
  dishId: string,
  donenessId: DonenessOptionId | undefined,
  ingredientIds: string[]
): string {
  const sorted = [...ingredientIds].sort().join(',');
  return `${dishId}::${donenessId ?? 'padrao'}::${sorted}`;
}

export function buildReservationNotesFromStage(
  selections: SavedStageSelection[],
  activeSummary?: {
    title: string;
    donenessLabel?: string;
    ingredientNames: string[];
    price: number;
  }
): string {
  if (selections.length > 0) {
    const lines = selections.map((item) => {
      const parts = [
        `${item.quantity}x ${item.title}`,
        item.donenessLabel ? `Ponto: ${item.donenessLabel}` : null,
        item.ingredientNames.length > 0 ? `Toques: ${item.ingredientNames.join(', ')}` : null,
        formatBRL(item.unitPrice * item.quantity),
      ].filter(Boolean);
      return parts.join(' · ');
    });
    return `Degustação: ${lines.join(' | ')}`;
  }

  if (activeSummary) {
    const details = [
      activeSummary.title,
      activeSummary.donenessLabel ? `Ponto: ${activeSummary.donenessLabel}` : null,
      activeSummary.ingredientNames.length > 0
        ? `Personalização: ${activeSummary.ingredientNames.join(', ')}`
        : null,
      formatBRL(activeSummary.price),
    ]
      .filter(Boolean)
      .join(' · ');
    return `Preferência gastronômica: ${details}`;
  }

  return '';
}
