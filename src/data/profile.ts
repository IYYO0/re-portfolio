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
  name: 'Dario',
  role: 'AI Engineer / Student',
  tagline: 'Lazy by design, creative by nature, always exploring.',
  bio: "I'm Muhammad Dario Eshan — a student and AI engineer from Bekasi. I'm lazy in the efficient way: I'd rather find a clever, creative shortcut than repeat busywork, and I love exploring new ideas, tools, and ways of building along the way.",
  location: 'Bekasi, Indonesia',
  email: 'muhammaddarioeshan@gmail.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/IYYO0/' },
    { label: 'Instagram', href: 'https://www.instagram.com/mhmddryo_/' },
    { label: 'Email', href: 'mailto:muhammaddarioeshan@gmail.com' },
  ],
  // Add projects here when they are ready:
  // {
  //   id: 'project-01',
  //   title: 'Project title',
  //   summary: 'One-line summary of what it does.',
  //   detail: 'The problem, your role, and the result.',
  //   tags: ['Python', 'PyTorch'],
  //   href: 'https://github.com/IYYO0/project',
  // },
  projects: [],
  skillGroups: [
    {
      title: 'AI & Data',
      items: ['Python', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'Pandas', 'NumPy'],
    },
    {
      title: 'Interface & Tools',
      items: ['React', 'TypeScript', 'HTML & CSS', 'Vite', 'Git', 'Linux'],
    },
    {
      title: 'Exploring',
      items: ['LLM APIs', 'Prompt Engineering', 'Data Visualization', 'Rapid Prototyping'],
    },
  ],
};

export const HERO_LOOP_LINES: string[] = [
  'For you, again and again.',
  'Again.',
  'Once more.',
  'Until it works.',
];
