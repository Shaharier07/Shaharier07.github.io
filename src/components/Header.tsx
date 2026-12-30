import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { sections } from '../data/navigation';
import { site } from '../data/site';
import { useActiveSection } from '../hooks/useActiveSection';
import { useTheme } from '../hooks/useTheme';

const iconButton = 'grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-panel hover:text-accent active:bg-panel active:text-accent';
const menuIcon = '[grid-area:1/1] motion-safe:transition-[opacity,rotate] motion-safe:duration-200';

export function Header() {
  const { theme, toggle } = useTheme();
  const { pathname, key } = useLocation();
  const [open, setOpen] = useState(false);
  // The back and forward buttons also close the menu. Not in an effect: that would cancel a tap made while the page starts.
  const [lastKey, setLastKey] = useState(key);
  if (key !== lastKey) {
    setLastKey(key);
    setOpen(false);
  }
  const menuButton = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(sections.map((s) => s.id), pathname === '/');

  const dismiss = () => {
    setOpen(false);
    menuButton.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
    };
    // From this width on (Tailwind's xl) the header shows every link itself.
    const wide = matchMedia('(min-width: 80rem)');
    const onWide = () => setOpen(false);
    // The page stays still behind the menu. Where the scrollbar takes up room, that room is kept.
    const page = document.documentElement;
    if (window.innerWidth > page.clientWidth) page.style.scrollbarGutter = 'stable';
    page.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      page.style.overflow = page.style.scrollbarGutter = '';
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    // The height is fixed so that the open mobile menu covers the page instead of pushing it down.
    <header
      className="sticky top-3 z-40 mx-auto h-16 w-[min(80rem,calc(100%-1.5rem))]"
      // Tabbing past the last link closes the menu, so that focus never lands on something it covers.
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      {/* Dims the page and catches a tap outside the menu. */}
      <div
        aria-hidden="true"
        onClick={dismiss}
        className={`fixed inset-0 -z-10 touch-pinch-zoom bg-paper/60 motion-safe:transition-[opacity,visibility] motion-safe:duration-250 xl:hidden ${open ? '' : 'pointer-events-none invisible opacity-0'}`}
      />
      <div className="glass glass-bar rounded-3xl">
      <div className={`flex h-16 items-center gap-1 px-5 min-[360px]:gap-4 sm:px-7 ${open ? 'touch-pinch-zoom' : ''}`}>
        <Link to="/" className="mr-auto flex min-h-11 items-center leading-tight font-bold font-stretch-semi-expanded min-[360px]:text-lg min-[360px]:leading-tight" onClick={() => setOpen(false)}>
          {site.shortName}
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex">
            {sections.filter((s) => s.inHeader).map((s) => (
              <li key={s.id}>
                <Link
                  to={`/#${s.id}`}
                  aria-current={active === s.id ? 'location' : undefined}
                  className="relative flex h-16 items-center px-3 font-medium text-muted font-stretch-semi-condensed after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] hover:text-ink active:text-ink aria-[current]:text-ink aria-[current]:after:bg-accent"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button type="button" className={`${iconButton} xl:-mr-3`} onClick={toggle} aria-label={`Switch to ${nextTheme} theme`}>
          {theme === 'dark' ? <Sun size={21} aria-hidden="true" /> : <Moon size={21} aria-hidden="true" />}
        </button>
        <button
          ref={menuButton}
          type="button"
          className={`${iconButton} -mr-3 xl:hidden`}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          <Menu size={23} aria-hidden="true" className={`${menuIcon} ${open ? 'rotate-90 opacity-0' : ''}`} />
          <X size={23} aria-hidden="true" className={`${menuIcon} ${open ? '' : '-rotate-90 opacity-0'}`} />
        </button>
      </div>

      {/* The row grows from nothing to the height of the links. It can be used at once on opening, and stays in sight until it has closed. */}
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        inert={!open}
        className={`grid overflow-clip motion-safe:duration-250 motion-safe:ease-out xl:hidden ${open ? 'grid-rows-[1fr] motion-safe:transition-[grid-template-rows]' : 'invisible grid-rows-[0fr] motion-safe:transition-[grid-template-rows,visibility]'}`}
      >
        <div className="max-h-[calc(100dvh-6rem)] self-start overflow-y-auto overscroll-contain shadow-[inset_0_1px_var(--line)]">
          <ul className="grid grid-cols-2 gap-x-6 px-5 py-3 min-[480px]:grid-cols-3 sm:px-7">
            {sections.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/#${s.id}`}
                  aria-current={active === s.id ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                  className="relative flex min-h-12 items-center text-lg font-medium before:absolute before:inset-y-3 before:-left-3 before:w-[2px] hover:text-accent active:text-accent aria-[current]:text-accent aria-[current]:before:bg-accent"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      </div>
    </header>
  );
}
