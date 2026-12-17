import { cars } from './cars.mjs';

const initial = { carId: cars[0].id, paints: {} };
let state = initial;
const listeners = new Set();
const publish = (next) => {
  state = next;
  listeners.forEach((listener) => listener());
};

export const showroom = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => state,
  getServerSnapshot: () => initial,
  selectCar(carId) {
    if (state.carId !== carId && cars.some((car) => car.id === carId)) {
      publish({ ...state, carId });
    }
  },
  selectPaint(carId, index) {
    const car = cars.find((entry) => entry.id === carId);
    if (!Number.isInteger(index) || !car?.paints[index] || (state.paints[carId] ?? 0) === index) return;
    publish({ ...state, paints: { ...state.paints, [carId]: index } });
  },
};
