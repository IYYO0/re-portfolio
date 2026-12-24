const links = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

export function CheckpointNav() {
  return (
    <nav className="checkpoint-nav" aria-label="Checkpoint navigation">
      <div className="checkpoint-nav__inner">
        <a className="checkpoint-nav__brand" href="#top">
          Re:Portfolio
        </a>
        <ul className="checkpoint-nav__links">
          {links.map((link) => (
            <li key={link.href}>
              <a className="checkpoint-nav__link" href={link.href}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
