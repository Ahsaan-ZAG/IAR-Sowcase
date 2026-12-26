'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { cars } from '../lib/cars.mjs';
import { showroom } from '../lib/showroom-store.mjs';
import './experiences.css';

const ranked = [...cars].sort((a,b) => a.sprint - b.sprint);
const finish = Math.max(...cars.map(car => car.sprint));
const speed = (time, sprint) => 100 * (1 - (1 - Math.max(0, Math.min(1, time / sprint))) ** 1.65);

export function Race() {
  const board = useRef(null);
  const frame = useRef(0);
  const [clock, setClock] = useState(null);
  function start() {
    cancelAnimationFrame(frame.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setClock(finish);
    const origin = performance.now();
    setClock(-2.5);
    const step = (now) => {
      const elapsed = (now - origin) / 1000 - 2.5;
      setClock(Math.min(elapsed, finish));
      if (elapsed < finish) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!frame.current) start();
    }, { threshold: .35 });
    observer.observe(board.current);
    return () => { observer.disconnect(); cancelAnimationFrame(frame.current); frame.current = 0; };
  }, []);
  const lights = clock === null || clock >= 0 ? 0 : Math.min(5, 1 + Math.floor((clock + 2.5) / .5));
  return <div className="race-board" ref={board}>
    <div className="race-hud"><div className="race-lamps" aria-label={clock === null ? 'Ready' : clock < 0 ? 'Starting lights' : 'Race underway'}>{Array.from({ length: 5 }, (_, i) => <i key={i} data-on={i < lights} />)}</div><strong aria-label="Race clock">{Math.max(0, clock ?? 0).toFixed(2)} <small>s</small></strong><button type="button" onClick={start}>{clock === null ? 'Start race' : 'Race again'}</button></div>
    <div className="race-track" data-webgl-pane="race" data-race-time={Math.max(0, clock ?? 0)} aria-hidden="true" />
    <ol className="race-lanes">{cars.map((car) => {
      const done = clock !== null && clock >= car.sprint;
      const kmh = speed(clock ?? 0, car.sprint);
      return <li key={car.id} style={{ '--lane': car.paints[0].color }}><span>{car.maker} {car.name}</span><strong>{done ? `${car.sprint.toFixed(1)} s` : `${Math.floor(kmh)} km/h`}</strong><span>{done ? `P${ranked.findIndex((entry) => entry.sprint === car.sprint) + 1}` : '—'}</span></li>;
    })}</ol>
    <p className="experience-note" role="status">{clock === finish ? `Finished. ${ranked[0].maker} ${ranked[0].name} leads at ${ranked[0].sprint.toFixed(1)} seconds.` : 'Concept race calibrated to the catalogue’s 0–100 km/h figures.'}</p>
  </div>;
}

export function Collection() {
  return <div className="collection-experience">
    <div className="collection-track" data-webgl-pane="collection" aria-hidden="true" />
    <div className="collection-list">{cars.map((car, i) => <a key={car.id} href="#studio" onClick={() => showroom.selectCar(car.id)}><span>{String(i + 1).padStart(2, '0')} / {car.maker}</span><strong>{car.name}</strong><span aria-hidden="true">↗</span></a>)}</div>
  </div>;
}

export function Booking() {
  const state = useSyncExternalStore(showroom.subscribe, showroom.getSnapshot, showroom.getServerSnapshot);
  const car = cars.find(entry => entry.id === state.carId);
  const paintIndex = state.paints[car.id] ?? 0;
  const [pass, setPass] = useState(null);
  function makePass(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name')).trim();
    const input = event.currentTarget.elements.namedItem('name');
    if (!name) { input.setCustomValidity('Enter your name.'); input.reportValidity(); return; }
    setPass({ name, day: data.get('day'), car: `${car.maker} ${car.name}`, paint: car.paints[paintIndex].name });
  }
  function savePass() {
    const text = ['BAYLINE / DEMO PASS', 'Demo pass, not a booking', '', pass.name, pass.day, pass.car, pass.paint].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a'); link.href = url; link.download = 'bayline-demo-pass.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="drive-experience">
    <div className="drive-stage" data-webgl-pane="booking" aria-hidden="true" />
    <div className="drive-pass">
      <p className="eyebrow">BAYLINE / DRIVE PASS</p>
      {pass ? <><h3>{pass.car}</h3><p>{pass.name} · {pass.day}</p><p>{pass.paint}</p><p className="demo-stamp" role="status">Demo pass, not a booking</p><button type="button" onClick={savePass}>Save the pass</button><button type="button" onClick={() => setPass(null)}>Make another</button></> : <form onSubmit={makePass}>
        <label>Car<select value={car.id} onChange={event => showroom.selectCar(event.target.value)}>{cars.map(entry => <option key={entry.id} value={entry.id}>{entry.maker} {entry.name}</option>)}</select></label>
        <label>Paint<select value={paintIndex} onChange={event => showroom.selectPaint(car.id, Number(event.target.value))}>{car.paints.map((paint,i) => <option key={paint.name} value={i}>{paint.name}</option>)}</select></label>
        <label>Your name<input name="name" required maxLength={70} onInput={event => event.currentTarget.setCustomValidity('')} autoComplete="name" /></label>
        <label>Day<input name="day" type="date" required /></label>
        <button type="submit">Make my pass ↗</button><p className="experience-note">Demo only. Nothing is sent or saved online.</p>
      </form>}
    </div>
  </div>;
}

const tunnelCars = cars.filter(car => ['911','458','chiron','gt2'].includes(car.id));
export function WindTunnel() {
  const [id, setId] = useState(tunnelCars[0].id);
  const [flow, setFlow] = useState(true);
  const car = tunnelCars.find(entry => entry.id === id);
  return <div className="tunnel-experience">
    <div className="tunnel-stage" data-webgl-pane="wind" data-tunnel-car={id} data-flow={flow} aria-hidden="true" />
    <div className="tunnel-controls" role="group" aria-label="Wind tunnel controls">
      {tunnelCars.map(entry => <button key={entry.id} type="button" aria-pressed={entry.id === id} onClick={() => setId(entry.id)}>{entry.name}</button>)}
      <button type="button" aria-pressed={flow} onClick={() => setFlow(!flow)}>Airflow</button>
    </div>
    <p className="experience-note">{car.maker} {car.name} · Illustrative airflow around concept geometry, not simulation or test data.</p>
  </div>;
}
