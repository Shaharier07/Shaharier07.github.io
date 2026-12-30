import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { sections } from '../data/navigation';
import { site } from '../data/site';
import { useActiveSection } from '../hooks/useActiveSection';
import { useTheme } from '../hooks/useTheme';

const iconButton = 'grid size-11 place-items-center rounded-full text-ink hover:bg-panel hover:text-accent';

export function Header() {
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(sections.map((s) => s.id), pathname === '/');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    // The height is fixed so that the open mobile menu covers the page instead of pushing it down.
    <header className="sticky top-3 z-40 mx-auto h-16 w-[min(80rem,calc(100%-1.5rem))]">
      <div className="glass glass-bar rounded-3xl">
      <div className="flex h-16 items-center gap-4 px-5 sm:px-7">
        <Link to="/" className="mr-auto font-bold whitespace-nowrap font-stretch-semi-expanded min-[360px]:text-lg" onClick={() => setOpen(false)}>
          {site.shortName}
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex">
            {sections.filter((s) => s.inHeader).map((s) => (
              <li key={s.id}>
                <Link
                  to={`/#${s.id}`}
                  aria-current={active === s.id ? 'location' : undefined}
                  className="relative flex h-16 items-center px-3 font-medium text-muted font-stretch-semi-condensed after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] hover:text-ink aria-[current]:text-ink aria-[current]:after:bg-accent"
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
          {open ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        </button>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!open}
        className="max-h-[calc(100dvh-6rem)] overflow-y-auto border-t border-line xl:hidden"
      >
        <ul className="grid grid-cols-2 gap-x-6 px-5 py-3 sm:px-7 md:grid-cols-3">
          {sections.map((s) => (
            <li key={s.id}>
              <Link
                to={`/#${s.id}`}
                aria-current={active === s.id ? 'location' : undefined}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center text-lg font-medium hover:text-accent aria-[current]:text-accent"
              >
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      </div>
    </header>
  );
}
