import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildReservationNotesFromStage,
  buildSelectionKey,
  calculateCustomizedDishPrice,
  formatBRL,
  getCircularOffset,
  STAGE_DISHES,
  toggleIngredientSelection,
  wrapCarouselIndex,
} from './dishStageLogic';

test('wrapCarouselIndex wraps negative and overflowing indices cleanly', () => {
  assert.equal(wrapCarouselIndex(-1, 5), 4);
  assert.equal(wrapCarouselIndex(5, 5), 0);
  assert.equal(wrapCarouselIndex(7, 5), 2);
  assert.equal(wrapCarouselIndex(0, 0), 0);
});

test('getCircularOffset returns shortest signed distance in ring carousel', () => {
  assert.equal(getCircularOffset(4, 0, 5), -1);
  assert.equal(getCircularOffset(0, 4, 5), 1);
  assert.equal(getCircularOffset(2, 2, 5), 0);
});

test('toggleIngredientSelection adds and removes items idempotently', () => {
  const afterAdd = toggleIngredientSelection(['alecrim-flor-sal'], 'chimichurri-casa');
  assert.deepEqual(afterAdd, ['alecrim-flor-sal', 'chimichurri-casa']);

  const afterRemove = toggleIngredientSelection(afterAdd, 'alecrim-flor-sal');
  assert.deepEqual(afterRemove, ['chimichurri-casa']);
});

test('calculateCustomizedDishPrice adjusts price when adding extras or removing paid defaults', () => {
  const picanha = STAGE_DISHES[0]; // basePrice 119, defaults ['alecrim-flor-sal', 'arroz-sao-pedro' (delta 29)]
  assert.equal(calculateCustomizedDishPrice(picanha, picanha.defaultIngredientIds), 119);

  // Adding chimichurri (+10) and batata (+20)
  const withExtras = calculateCustomizedDishPrice(picanha, [
    ...picanha.defaultIngredientIds,
    'chimichurri-casa',
    'batata-portuguesa',
  ]);
  assert.equal(withExtras, 149);

  // Removing arroz-sao-pedro (29 * 0.5 -> 15 discount)
  const withoutArroz = calculateCustomizedDishPrice(picanha, ['alecrim-flor-sal']);
  assert.equal(withoutArroz, 104);
});

test('formatBRL and buildSelectionKey produce stable outputs', () => {
  assert.equal(formatBRL(119.4), 'R$ 119');
  assert.equal(formatBRL(-5), 'R$ 0');

  const keyA = buildSelectionKey('picanha-brasa', 'ao-ponto', ['b', 'a']);
  const keyB = buildSelectionKey('picanha-brasa', 'ao-ponto', ['a', 'b']);
  assert.equal(keyA, keyB);
});

test('buildReservationNotesFromStage formats saved dish list and fallback active dish summary', () => {
  const listNotes = buildReservationNotesFromStage([
    {
      key: 'k1',
      dishId: 'picanha-brasa',
      title: 'Picanha da Brasa',
      donenessLabel: 'Ao ponto',
      ingredientNames: ['Alecrim & Flor de Sal', 'Chimichurri da Casa'],
      unitPrice: 129,
      quantity: 2,
      image: '/img.jpg',
    },
  ]);

  assert.match(listNotes, /2x Picanha da Brasa/);
  assert.match(listNotes, /Ponto: Ao ponto/);
  assert.match(listNotes, /R\$ 258/);

  const singleNotes = buildReservationNotesFromStage([], {
    title: 'Cupim do Braseiro',
    ingredientNames: ['Batata Portuguesa'],
    price: 89,
  });
  assert.match(singleNotes, /Cupim do Braseiro/);
  assert.match(singleNotes, /R\$ 89/);
});
