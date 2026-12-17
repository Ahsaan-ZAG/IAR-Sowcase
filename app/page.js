import Garage from './garage';
import { Race, Collection, Booking, WindTunnel } from './experiences';
import ShowroomCanvas from './showroom-canvas';
import ScrollExperience from './scroll-experience';

const rooms = [
  ['hall', 'The showroom', 'Seven cars. One roof.'],
  ['studio', 'The studio', 'A closer look.'],
  ['race', '0 to 100', 'The standing start.'],
  ['wind', 'Wind tunnel', 'Make the air visible.'],
  ['stunts', 'Sideways', 'The art of losing grip.'],
  ['films', 'Idle to redline', 'Seven short films.'],
  ['collection', 'All seven', 'The collection from above.'],
  ['booking', 'Take one out', 'A demo drive pass.'],
];
const links = [['showroom', 'Showroom'], ['race', '0–100'], ['wind', 'Wind tunnel'], ['stunts', 'Stunts'], ['films', 'Films'], ['collection', 'All seven']];

function Mark() {
  return <span className="mark"><svg aria-hidden="true" viewBox="0 0 90 18"><path d="M1 16h9l11-5L32 3h25l13 8 14 2 5 3" /></svg>BAYLINE</span>;
}

export default function Home() {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <ScrollExperience />
    <ShowroomCanvas />
    <header className="bar">
      <a href="#showroom" aria-label="Bayline home"><Mark /></a>
      <span className="concept">Unofficial concept</span>
      <nav aria-label="Main navigation">{links.map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}</nav>
      <a className="booking" href="#booking">Book a drive <span aria-hidden="true">↗</span></a>
      <details className="menu"><summary>Menu</summary><nav aria-label="Mobile navigation">{links.map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}</nav></details>
    </header>
    <main id="main" style={{ position: 'relative', zIndex: 1 }}>
      <section id="showroom" className="hero" data-theme="dark" aria-labelledby="title">
        <div className="world-pane" data-webgl-pane="forecourt" aria-hidden="true" /><div className="steel-facade" aria-hidden="true" /><div className="veil" />
        <div className="intro">
          <h1 id="title">BAYLINE</h1>
          <span className="hero-badge">MOTOR GALLERY</span>
        </div>
        <div className="forecourt-dock">
          <div><p className="eyebrow">01 / THE FORECOURT</p><h2>The car<br />collection</h2><p>Seven cars under one roof. Come inside.</p></div>
          <div className="entrance"><a className="button" href="#hall" data-enter-showroom>Open the showroom <span aria-hidden="true">↗</span></a><small>UNOFFICIAL AUTOMOTIVE CONCEPT</small></div>
        </div>
      </section>
      {rooms.map(([id, title, line], index) => <section key={id} id={id} data-theme={id === 'race' ? 'light' : 'dark'} className={`room room--${id}`} aria-labelledby={`${id}-title`}>
        <div className="pane" data-webgl-pane={id === "hall" ? "hall" : undefined} aria-hidden="true" />
        <p className="eyebrow">{String(index + 2).padStart(2, '0')} / BAYLINE</p>
        <h2 id={`${id}-title`} tabIndex={id === "hall" ? -1 : undefined}>{title}</h2><p>{line}</p>{["hall", "studio"].includes(id) && <Garage mode={id} />}
        {id === "race" && <Race />}
        {id === "collection" && <Collection />}
        {id === "booking" && <Booking />}
        {id === "wind" && <WindTunnel />}
        {["stunts", "films"].includes(id) && <small>EXPERIENCE IN DEVELOPMENT</small>}
      </section>)}
    </main>
    <footer id="end"><Mark /><p>Unofficial portfolio concept. Not affiliated with any car maker.</p><a href="#showroom">Back to the forecourt ↑</a></footer>
  </>;
}
