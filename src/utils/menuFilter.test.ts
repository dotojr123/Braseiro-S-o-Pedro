import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCardapioPath,
  buildCategoryRoute,
  buildFilteredCardapio,
  CARDAPIO_CATEGORIES,
  filterCutsList,
  filterDishList,
  normalizeSearchText,
  parseCardapioCategoryFromPath,
  parseCardapioFilterFromSearch,
} from './menuFilter';

test('normalizeSearchText strips Portuguese accents and whitespace', () => {
  assert.equal(normalizeSearchText('  Coração da Brasa  '), 'coracao da brasa');
  assert.equal(normalizeSearchText('Pão de Alho & Parmesão'), 'pao de alho & parmesao');
});

test('filterDishList matches accented items with unaccented search queries', () => {
  const items = [
    { name: 'Coração da Brasa', price: 'R$ 39' },
    { name: 'Baby Beef com Creme de Gorgonzola', price: 'R$ 99' },
  ];
  const matched = filterDishList(items, 'coracao');
  assert.equal(matched.length, 1);
  assert.equal(matched[0].name, 'Coração da Brasa');
});

test('filterCutsList narrows cuts by query', () => {
  const cuts = filterCutsList('picanha');
  assert.equal(cuts.length, 1);
  assert.equal(cuts[0].name, 'Picanha');
});

test('buildFilteredCardapio scopes results by active category tab and query', () => {
  const allPicanha = buildFilteredCardapio('todas', 'picanha');
  assert.equal(allPicanha.cortes.length, 1);
  assert.equal(allPicanha.executivo.length, 1);
  assert.equal(allPicanha.totalMatches, 2);

  const onlyCortes = buildFilteredCardapio('cortes', 'picanha');
  assert.equal(onlyCortes.cortes.length, 1);
  assert.equal(onlyCortes.executivo.length, 0);
  assert.equal(onlyCortes.totalMatches, 1);

  const noMatches = buildFilteredCardapio('todas', 'prato-inexistente-xyz');
  assert.equal(noMatches.totalMatches, 0);
});

test('parseCardapioFilterFromSearch and buildCardapioPath resolve categories safely', () => {
  assert.equal(parseCardapioFilterFromSearch('?categoria=cortes'), 'cortes');
  assert.equal(parseCardapioFilterFromSearch('categoria=VINHOS'), 'vinhos');
  assert.equal(parseCardapioFilterFromSearch('?categoria=invalid'), 'todas');
  assert.equal(parseCardapioFilterFromSearch(''), 'todas');
  assert.equal(buildCardapioPath(), '/cardapio');
  assert.equal(buildCardapioPath('todas'), '/cardapio');
  assert.equal(buildCardapioPath('cortes'), '/cardapio?categoria=cortes');
});

test('parseCardapioCategoryFromPath and buildCategoryRoute cover all 7 official categories', () => {
  assert.equal(CARDAPIO_CATEGORIES.length, 7);
  for (const cat of CARDAPIO_CATEGORIES) {
    const path = buildCategoryRoute(cat.id);
    assert.equal(path, `/cardapio/${cat.id}`);
    assert.equal(parseCardapioCategoryFromPath(path), cat.id);
  }
  assert.equal(parseCardapioCategoryFromPath('/cardapio'), null);
  assert.equal(parseCardapioCategoryFromPath('/cardapio/inexistente'), null);
});
