'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';

export default function ScrollExperience() {
  useEffect(() => {
    const header = document.querySelector('.bar');
    const sections = [...document.querySelectorAll('main > section')];
    const links = [...header.querySelectorAll('nav a')];
    const finePointer = matchMedia('(pointer: fine)');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let lenis;
    let active;
    const tick = (time) => lenis?.raf(time * 1000);
    const update = () => {
      const line = header.getBoundingClientRect().bottom;
      const room = sections.find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= line && bottom > line;
      });
      if (room === active) return;
      active = room;
      header.dataset.theme = room?.dataset.theme ?? 'dark';
      const id = ['hall', 'studio'].includes(room?.id) ? 'showroom' : room?.id;
      for (const link of links) {
        const current = link.hash === `#${id}`;
        link.dataset.current = current;
        if (current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };
    const configure = () => {
      lenis?.destroy();
      lenis = undefined;
      if (finePointer.matches && !motion.matches) lenis = new Lenis({ smoothWheel: true });
    };
    const closeMenu = (event) => {
      if (event.target.closest('.menu a')) header.querySelector('.menu').open = false;
    };
    configure();
    update();
    gsap.ticker.add(tick);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    header.addEventListener('click', closeMenu);
    motion.addEventListener('change', configure);
    finePointer.addEventListener('change', configure);
    return () => {
      lenis?.destroy();
      gsap.ticker.remove(tick);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      header.removeEventListener('click', closeMenu);
      motion.removeEventListener('change', configure);
      finePointer.removeEventListener('change', configure);
    };
  }, []);
  return null;
}
