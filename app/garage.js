'use client';

import { useState, useSyncExternalStore } from 'react';
import { cars } from '../lib/cars.mjs';
import { showroom } from '../lib/showroom-store.mjs';
import './garage.css';
import CarFallback from './car-fallback';

export default function Garage({ mode }) {
  const [angle, setAngle] = useState(0);
  const state = useSyncExternalStore(showroom.subscribe, showroom.getSnapshot, showroom.getServerSnapshot);
  const car = cars.find(({ id }) => id === state.carId);
  const index = state.paints[car.id] ?? 0;
  const paint = car.paints[index];
  return <div className="garage" style={{ '--paint': paint.color, '--light': paint.light }}>
    {mode === 'hall' && <div className="bay-list" role="group" aria-label="Choose a car">
      {cars.map((entry, i) => <button key={entry.id} type="button" aria-pressed={entry.id === car.id} onClick={() => showroom.selectCar(entry.id)}>
        <span>{String(i + 1).padStart(2, '0')} / {entry.maker}</span>{entry.name}
      </button>)}
    </div>}
    {mode === 'studio' && <div className="studio-view">
      <div className="studio-stage" data-webgl-pane="studio" data-view={angle} role="img" aria-label="Procedural sports car paint preview">
        <CarFallback view={angle} color={paint.color} />
      </div>
      <div className="garage-actions" role="group" aria-label="Camera views">
        {['Three quarter', 'Front', 'Side', 'Rear', 'Top'].map((view, i) => <button key={view} type="button" aria-pressed={angle === i} onClick={() => setAngle(i)}>{view}</button>)}
        <span>{car.id === '458' ? <a href="/models/CREDITS.txt">Model credits ↗</a> : 'Procedural concept model'}</span>
      </div>
    </div>}
    <div className="garage-card">
      <div aria-live="polite"><p className="garage-label">{car.maker}{car.variant && ` / ${car.variant}`}</p><h3>{car.name}</h3><p>{car.line}</p></div>
      <dl className="specs"><div><dt>Power</dt><dd>{car.power.toLocaleString('en-US')} PS</dd></div><div><dt>0–100 km/h</dt><dd>{car.sprint.toFixed(1)} s</dd></div><div><dt>Top speed</dt><dd>{car.topSpeed} km/h</dd></div></dl>
      {mode === 'studio' && <div className="swatches" role="group" aria-label="Concept paints">{car.paints.map((option, i) => <button key={option.name} type="button" aria-label={option.name} aria-pressed={i === index} title={option.name} onClick={() => showroom.selectPaint(car.id, i)}><span style={{ background: option.color }} /></button>)}</div>}
      <p className="paint-readout" aria-live="polite"><span />{paint.name} · Concept paint</p>
      {mode === 'hall' && <a className="button" href="#studio">Explore paints <span aria-hidden="true">↗</span></a>}
      {mode === 'studio' && <div className="garage-actions"><button type="button" onClick={() => showroom.selectCar(cars[(cars.indexOf(car) + cars.length - 1) % cars.length].id)}>← Previous car</button><button type="button" onClick={() => showroom.selectCar(cars[(cars.indexOf(car) + 1) % cars.length].id)}>Next car →</button></div>}
    </div>
  </div>;
}
