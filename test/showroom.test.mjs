import test from 'node:test';
import assert from 'node:assert/strict';
import { cars } from '../lib/cars.mjs';
import { showroom } from '../lib/showroom-store.mjs';

test('catalogue contains seven unique cars and 34 paints', () => {
  assert.equal(cars.length, 7);
  assert.equal(new Set(cars.map((car) => car.id)).size, 7);
  assert.equal(cars.reduce((total, car) => total + car.paints.length, 0), 34);
});

test('paint remains selected when switching cars; invalid edits are ignored', () => {
  let updates = 0;
  const unsubscribe = showroom.subscribe(() => updates++);
  showroom.selectPaint('i8', 2);
  showroom.selectCar('458');
  showroom.selectPaint('458', 1);
  showroom.selectCar('i8');
  showroom.selectPaint('i8', 900);
  showroom.selectCar('unknown');
  assert.deepEqual(showroom.getSnapshot(), { carId: 'i8', paints: { i8: 2, '458': 1 } });
  assert.equal(updates, 4);
  unsubscribe();
  showroom.selectPaint('i8', 0);
  assert.equal(updates, 4);
  assert.deepEqual(showroom.getServerSnapshot().paints, {});
});
