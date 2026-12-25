import { describe, expect, it } from 'vitest';
import { HERO_LOOP_LINES, profile } from './profile';

describe('profile data', () => {
  it('has a complete profile with skills, socials, and valid projects', () => {
    expect(profile.name.length).toBeGreaterThan(0);
    expect(profile.role.length).toBeGreaterThan(0);
    expect(
      profile.projects.every((p) => p.title && p.summary && p.detail && p.tags.length > 0),
    ).toBe(true);
    expect(profile.skillGroups.length).toBeGreaterThanOrEqual(3);
    expect(profile.socials.length).toBeGreaterThanOrEqual(2);
    expect(profile.email).toContain('@');
    expect(profile.portrait.src).toMatch(/^\/images\//);
    expect(profile.approach.length).toBeGreaterThanOrEqual(3);
    expect(profile.focus.length).toBeGreaterThanOrEqual(3);
    expect(
      profile.repositories.every((repo) => repo.title && repo.description && repo.href.startsWith('https://')),
    ).toBe(true);
  });

  it('has a hero line for at least 4 loop states', () => {
    expect(HERO_LOOP_LINES.length).toBeGreaterThanOrEqual(4);
  });
});
