import { useEffect, useState } from 'react';
import { ThemeToggle } from './ThemeToggle';

type SectionId =
  | 'top'
  | 'about'
  | 'projects'
  | 'activity'
  | 'skills'
  | 'approach'
  | 'now'
  | 'contact';

const SECTION_IDS: SectionId[] = [
  'top',
  'about',
  'projects',
  'activity',
  'skills',
  'approach',
  'now',
  'contact',
];

const links = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#activity', label: 'Activity' },
  { href: '#skills', label: 'Skills' },
  { href: '#approach', label: 'Approach', secondary: true },
  { href: '#now', label: 'Now', secondary: true },
  { href: '#contact', label: 'Contact' },
];

function getInitialSection(): SectionId {
  if (typeof window === 'undefined') return 'top';
  const hash = window.location.hash.slice(1) as SectionId;
  return SECTION_IDS.includes(hash) ? hash : 'top';
}

export function CheckpointNav() {
  const [activeId, setActiveId] = useState<SectionId>(getInitialSection);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (section): section is HTMLElement => section !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;
        const id = visible.target.id as SectionId;
        if (SECTION_IDS.includes(id)) setActiveId(id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const isActive = (id: SectionId) => activeId === id;

  return (
    <nav className="checkpoint-nav" aria-label="Checkpoint navigation">
      <div className="checkpoint-nav__inner">
        <a
          className={`checkpoint-nav__brand${isActive('top') ? ' checkpoint-nav__brand--active' : ''}`}
          href="#top"
          aria-current={isActive('top') ? 'location' : undefined}
        >
          <span className="checkpoint-nav__brand-mark" aria-hidden="true" />
          Re:Portfolio
        </a>
        <div className="checkpoint-nav__controls">
          <ul className="checkpoint-nav__links">
            {links.map((link) => {
              const id = link.href.slice(1) as SectionId;
              const active = isActive(id);

              return (
                <li
                  key={link.href}
                  className={link.secondary ? 'checkpoint-nav__item checkpoint-nav__item--secondary' : 'checkpoint-nav__item'}
                >
                  <a
                    className={`checkpoint-nav__link${active ? ' checkpoint-nav__link--active' : ''}`}
                    href={link.href}
                    aria-current={active ? 'location' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
