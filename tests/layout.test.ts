import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const readStyle = (name: string) =>
  readFileSync(resolve(process.cwd(), 'src/styles', name), 'utf8');

describe('sticky navigation layout offsets', () => {
  it('uses one shared nav height for the bar, hero, and scroll anchors', () => {
    const tokensCss = readStyle('tokens.css');
    const sectionsCss = readStyle('sections.css');
    const heroCss = readStyle('hero.css');

    expect(tokensCss).toMatch(/--nav-height:\s*3\.75rem/);
    expect(sectionsCss).toMatch(
      /\.checkpoint-nav__inner\s*\{[^}]*min-height:\s*var\(--nav-height\)/s,
    );
    expect(sectionsCss).toMatch(
      /\.section\s*\{[^}]*scroll-margin-top:\s*var\(--nav-height\)/s,
    );
    expect(heroCss).toMatch(
      /\.hero\s*\{[^}]*scroll-margin-top:\s*var\(--nav-height\)/s,
    );
    expect(heroCss).toMatch(/min-height:\s*calc\(100svh - var\(--nav-height\)\)/);
  });
});
