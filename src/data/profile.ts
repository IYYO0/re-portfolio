export interface SocialLink {
  label: string;
  href: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  detail: string;
  tags: string[];
  href?: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export interface Profile {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  location: string;
  email: string;
  socials: SocialLink[];
  projects: Project[];
  skillGroups: SkillGroup[];
}

export const profile: Profile = {
  name: 'Your Name',
  role: 'Frontend Developer / Creative Engineer',
  tagline: 'I build small, sharp interfaces that make people pause.',
  bio: 'A short placeholder bio goes here. Replace it with two or three sentences about what you make, how you work, and the kind of problems you enjoy. Keep it human, specific, and free of buzzwords.',
  location: 'Jakarta, Indonesia',
  email: 'hello@example.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'Email', href: 'mailto:hello@example.com' },
  ],
  projects: [
    {
      id: 'project-01',
      title: 'Loop Archive',
      summary: 'A compact visual journal for tracking ideas across multiple iterations.',
      detail:
        'Placeholder detail: explain the problem, the one decision you are proud of, and what changed after testing. Link to a live demo or repository when it is ready.',
      tags: ['React', 'TypeScript', 'Motion', 'CSS'],
      href: 'https://example.com/',
    },
    {
      id: 'project-02',
      title: 'Signal Field',
      summary: 'An interactive study of focus, rhythm, and restrained feedback.',
      detail:
        'Placeholder detail: describe the core interaction, the constraint that shaped it, and the result that made the project worth sharing.',
      tags: ['Canvas', 'Interaction', 'Design System'],
    },
    {
      id: 'project-03',
      title: 'Night Index',
      summary: 'A fast, accessible reading interface for long-form technical notes.',
      detail:
        'Placeholder detail: share the scope, your role, and a measurable outcome such as load time, accessibility score, or completion rate.',
      tags: ['Accessibility', 'Performance', 'Editorial UI'],
      href: 'https://example.com/',
    },
  ],
  skillGroups: [
    {
      title: 'Interface Craft',
      items: ['React', 'TypeScript', 'Semantic HTML', 'Responsive CSS', 'Accessibility'],
    },
    {
      title: 'Motion & Visual',
      items: ['Framer Motion', 'Design Tokens', 'Typography', 'SVG Illustrations'],
    },
    {
      title: 'Engineering Habits',
      items: ['Testing', 'Performance Budgets', 'Component APIs', 'Git Workflows'],
    },
  ],
};

export const HERO_LOOP_LINES: string[] = [
  'For you, again and again.',
  'Again.',
  'Once more.',
  'Until it works.',
];
