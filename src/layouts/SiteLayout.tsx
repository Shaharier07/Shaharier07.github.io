import { useEffect, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router';
import { Ambient } from '../components/Ambient';
import { Cursor } from '../components/Cursor';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { headFor } from '../seo';

export function SiteLayout() {
  const location = useLocation();
  const navigation = useNavigationType();

  useEffect(() => {
    const { title, description } = headFor(location.pathname);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [location.pathname]);

  // Remembers how far each visited entry was scrolled, for the back and forward buttons.
  const places = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const save = () => void places.current.set(location.key, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [location.key]);

  // Section links scroll and move keyboard focus. New pages start at the top. Back and forward keep their place.
  useEffect(() => {
    const place = places.current.get(location.key);
    if (navigation === 'POP' && place !== undefined) {
      // Twice, because the browser first jumps to the section named in the address.
      const restore = () => window.scrollTo({ top: place, behavior: 'instant' });
      restore();
      const frame = requestAnimationFrame(() => requestAnimationFrame(restore));
      return () => cancelAnimationFrame(frame);
    } else if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (!target) return;
      target.scrollIntoView();
      target.focus({ preventScroll: true });
      if (navigation === 'POP') return;
      // Safari sometimes ends a long smooth scroll too early. The page then jumps the rest of the way, unless the visitor takes over.
      const watch = new AbortController();
      const { signal } = watch;
      const stop = () => watch.abort();
      window.addEventListener('scrollend', () => target.scrollIntoView({ behavior: 'instant' }), { signal, once: true });
      for (const input of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(input, stop, { signal, passive: true });
      const limit = setTimeout(stop, 4000);
      return () => {
        clearTimeout(limit);
        stop();
      };
    } else if (navigation !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location, navigation]);

  // The glass panel under the mouse or finger gets a soft light at that position.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const panel = e.target instanceof Element ? e.target.closest<HTMLElement>('.glass') : null;
      if (!panel) return;
      const box = panel.getBoundingClientRect();
      panel.style.setProperty('--x', `${e.clientX - box.left}px`);
      panel.style.setProperty('--y', `${e.clientY - box.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
    };
  }, []);

  return (
    <>
      <Ambient />
      <a href="#main" className="fixed top-2 left-2 z-50 -translate-y-20 rounded-full bg-marker px-4 py-3 font-semibold text-marker-ink focus:translate-y-0">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <Footer />
      <Cursor />
    </>
  );
}
