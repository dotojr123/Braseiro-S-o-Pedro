import {
  ARROZ_ITEMS,
  BATATAS_ITEMS,
  CERVEJAS_ITEMS,
  CORTES_DA_BRASA,
  DRINKS_ITEMS,
  ENTRADAS_COL_1,
  ENTRADAS_COL_2,
  EXECUTIVO_ITEMS,
  FAROFAS_ITEMS,
  KIDS_ITEMS,
  MenuDish,
  MOLHOS_ITEMS,
  NAO_ALCOOLICOS_ITEMS,
  SOBREMESAS_COL_1,
  SOBREMESAS_COL_2,
  VINHOS_ARGENTINA,
  VINHOS_CHILE,
  VINHOS_EUROPA_BRASIL,
  VINHOS_PORTUGAL,
} from '../data/menuData';
import { MenuTabId } from '../types';

export type CardapioFilterId = 'todas' | MenuTabId;

export const CARDAPIO_FILTERS: { id: CardapioFilterId; label: string }[] = [
  { id: 'todas', label: 'Todo o Cardápio' },
  { id: 'entradas', label: 'Para Começar' },
  { id: 'cortes', label: 'Cortes da Brasa' },
  { id: 'acompanhamentos', label: 'Acompanhamentos' },
  { id: 'executivo', label: 'Executivo & Kids' },
  { id: 'sobremesas', label: 'Sobremesas' },
  { id: 'bebidas', label: 'Bebidas & Drinks' },
  { id: 'vinhos', label: 'Carta de Vinhos' },
];

export interface CardapioCategoryMeta {
  id: MenuTabId;
  index: string;
  label: string;
  subtitle: string;
  priceHighlight: string;
  itemCountLabel: string;
  isInteractiveExperience?: boolean;
}

export const CARDAPIO_CATEGORIES: CardapioCategoryMeta[] = [
  {
    id: 'entradas',
    index: '01',
    label: 'Para Começar',
    subtitle: 'Baby beef, cupim casqueirado, provoleta e petiscos preparados na brasa.',
    priceHighlight: 'A partir de R$ 13',
    itemCountLabel: '12 opções',
  },
  {
    id: 'cortes',
    index: '02',
    label: 'Cortes da Brasa',
    subtitle: 'Picanha, Chorizo, Baby Beef, Maminha, Cupim, Fraldinha e Galeto em 300g e 600g.',
    priceHighlight: 'Combo Braseiro + R$ 60',
    itemCountLabel: '7 cortes',
  },
  {
    id: 'acompanhamentos',
    index: '03',
    label: 'Acompanhamentos & Molhos',
    subtitle: 'Arroz São Pedro com nata, batatas crocantes, farofas artesanais e molhos da casa.',
    priceHighlight: 'A partir de R$ 10',
    itemCountLabel: '18 opções',
  },
  {
    id: 'executivo',
    index: '04',
    label: 'Executivo & Kids',
    subtitle: 'Almoço executivo de seg. a sex. com 3 acompanhamentos e menu infantil até 10 anos.',
    priceHighlight: 'A partir de R$ 29',
    itemCountLabel: '8 opções',
  },
  {
    id: 'sobremesas',
    index: '05',
    label: 'Sobremesas',
    subtitle: 'Pudim tradicional, abacaxi caramelizado, banana na brasa e cookie com sorvete.',
    priceHighlight: 'A partir de R$ 22',
    itemCountLabel: '4 opções',
  },
  {
    id: 'bebidas',
    index: '06',
    label: 'Bebidas & Drinks',
    subtitle: 'Preparo interativo do bar, chopp Amstel & Heineken, não alcoólicos, doses e coquetelaria.',
    priceHighlight: 'Drinks a partir de R$ 25',
    itemCountLabel: '25 opções',
    isInteractiveExperience: true,
  },
  {
    id: 'vinhos',
    index: '07',
    label: 'Carta de Vinhos',
    subtitle: 'Seleção de rótulos 750ml da Argentina, Chile, Portugal, Espanha, Itália e Brasil.',
    priceHighlight: 'A partir de R$ 23',
    itemCountLabel: '21 rótulos',
  },
];

export interface CardapioSectionDish extends MenuDish {
  group: string;
}

const VALID_FILTERS = new Set<CardapioFilterId>(CARDAPIO_FILTERS.map((f) => f.id));
const VALID_CATEGORIES = new Set<MenuTabId>(CARDAPIO_CATEGORIES.map((c) => c.id));

export function parseCardapioFilterFromSearch(search: string): CardapioFilterId {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const raw = params.get('categoria')?.trim().toLowerCase() as CardapioFilterId | undefined;
  return raw && VALID_FILTERS.has(raw) ? raw : 'todas';
}

export function parseCardapioCategoryFromPath(pathname: string): MenuTabId | null {
  const normalized = pathname.replace(/\/+$/, '').toLowerCase();
  const match = normalized.match(/^\/cardapio\/([a-z-]+)$/);
  if (!match) return null;
  const candidate = match[1] as MenuTabId;
  return VALID_CATEGORIES.has(candidate) ? candidate : null;
}

export function buildCardapioPath(categoria?: CardapioFilterId): string {
  if (!categoria || categoria === 'todas') return '/cardapio';
  return `/cardapio?categoria=${encodeURIComponent(categoria)}`;
}

export function buildCategoryRoute(categoria: MenuTabId): string {
  return `/cardapio/${encodeURIComponent(categoria)}`;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterDishList<T extends { name: string; description?: string }>(
  items: T[],
  query: string
): T[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return items;
  return items.filter((item) => {
    const haystack = normalizeSearchText(`${item.name} ${item.description ?? ''}`);
    return haystack.includes(normalizedQuery);
  });
}

export function filterCutsList(query: string) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return CORTES_DA_BRASA;
  return CORTES_DA_BRASA.filter((cut) =>
    normalizeSearchText(cut.name).includes(normalizedQuery)
  );
}

export interface CardapioSearchSummary {
  totalMatches: number;
  entradas1: MenuDish[];
  entradas2: MenuDish[];
  cortes: typeof CORTES_DA_BRASA;
  arroz: MenuDish[];
  batatas: MenuDish[];
  farofas: MenuDish[];
  molhos: MenuDish[];
  executivo: MenuDish[];
  kids: MenuDish[];
  sobremesas1: MenuDish[];
  sobremesas2: MenuDish[];
  cervejas: MenuDish[];
  naoAlcoolicos: MenuDish[];
  drinks: MenuDish[];
  vinhosArgentina: MenuDish[];
  vinhosChile: MenuDish[];
  vinhosPortugal: MenuDish[];
  vinhosEuropaBrasil: MenuDish[];
}

export function buildFilteredCardapio(
  filter: CardapioFilterId,
  query: string
): CardapioSearchSummary {
  const show = (tab: MenuTabId) => filter === 'todas' || filter === tab;

  const entradas1 = show('entradas') ? filterDishList(ENTRADAS_COL_1, query) : [];
  const entradas2 = show('entradas') ? filterDishList(ENTRADAS_COL_2, query) : [];
  const cortes = show('cortes') ? filterCutsList(query) : [];
  const arroz = show('acompanhamentos') ? filterDishList(ARROZ_ITEMS, query) : [];
  const batatas = show('acompanhamentos') ? filterDishList(BATATAS_ITEMS, query) : [];
  const farofas = show('acompanhamentos') ? filterDishList(FAROFAS_ITEMS, query) : [];
  const molhos = show('acompanhamentos') ? filterDishList(MOLHOS_ITEMS, query) : [];
  const executivo = show('executivo') ? filterDishList(EXECUTIVO_ITEMS, query) : [];
  const kids = show('executivo') ? filterDishList(KIDS_ITEMS, query) : [];
  const sobremesas1 = show('sobremesas') ? filterDishList(SOBREMESAS_COL_1, query) : [];
  const sobremesas2 = show('sobremesas') ? filterDishList(SOBREMESAS_COL_2, query) : [];
  const cervejas = show('bebidas') ? filterDishList(CERVEJAS_ITEMS, query) : [];
  const naoAlcoolicos = show('bebidas') ? filterDishList(NAO_ALCOOLICOS_ITEMS, query) : [];
  const drinks = show('bebidas') ? filterDishList(DRINKS_ITEMS, query) : [];
  const vinhosArgentina = show('vinhos') ? filterDishList(VINHOS_ARGENTINA, query) : [];
  const vinhosChile = show('vinhos') ? filterDishList(VINHOS_CHILE, query) : [];
  const vinhosPortugal = show('vinhos') ? filterDishList(VINHOS_PORTUGAL, query) : [];
  const vinhosEuropaBrasil = show('vinhos') ? filterDishList(VINHOS_EUROPA_BRASIL, query) : [];

  const totalMatches =
    entradas1.length +
    entradas2.length +
    cortes.length +
    arroz.length +
    batatas.length +
    farofas.length +
    molhos.length +
    executivo.length +
    kids.length +
    sobremesas1.length +
    sobremesas2.length +
    cervejas.length +
    naoAlcoolicos.length +
    drinks.length +
    vinhosArgentina.length +
    vinhosChile.length +
    vinhosPortugal.length +
    vinhosEuropaBrasil.length;

  return {
    totalMatches,
    entradas1,
    entradas2,
    cortes,
    arroz,
    batatas,
    farofas,
    molhos,
    executivo,
    kids,
    sobremesas1,
    sobremesas2,
    cervejas,
    naoAlcoolicos,
    drinks,
    vinhosArgentina,
    vinhosChile,
    vinhosPortugal,
    vinhosEuropaBrasil,
  };
}
