export interface SocialLink {
  label: string;
  href: string;
}

export interface ApproachStep {
  title: string;
  body: string;
}

export interface Repository {
  title: string;
  description: string;
  language: string;
  href: string;
  live?: string;
}

export interface FocusItem {
  label: string;
  value: string;
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  detail: string;
  tags: string[];
  href?: string;
  preview?: {
    src: string;
    alt: string;
  };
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
  approach: ApproachStep[];
  repositories: Repository[];
  focus: FocusItem[];
  portrait: {
    src: string;
    width: number;
    height: number;
  };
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
  portrait: {
    src: '/images/dario-portrait.webp',
    width: 720,
    height: 720,
  },
  // Add more projects here when they are ready:
  // {
  //   id: 'project-02',
  //   title: 'Project title',
  //   summary: 'One-line summary of what it does.',
  //   detail: 'The problem, your role, and the result.',
  //   tags: ['Python', 'PyTorch'],
  //   href: 'https://github.com/IYYO0/project',
  // },
  projects: [
    {
      id: 'aplikasi-turunan',
      title: 'Aplikasi Turunan',
      summary:
        'KalkuLab v2 — an interactive Calculus 1 calculator for derivatives and integrals, with step-by-step solutions and live graphs.',
      detail:
        'A web app built with React, Vite, and Tailwind CSS. It computes derivatives, indefinite integrals, and definite integrals with KaTeX-rendered steps, interactive function plots, tangent lines, and Simpson-rule fallback when no closed form exists. Supports expression bounds like pi/2 and flags improper integrals. Source code is available on GitHub at IYYO0/aplikasi-turunan.',
      tags: ['React', 'Vite', 'Tailwind CSS', 'KaTeX', 'JavaScript'],
      href: 'https://aplikasi-turunan-orpin.vercel.app',
      preview: {
        src: '/projects/aplikasi-turunan.webp',
        alt: 'KalkuLab web app showing the derivative module, quick examples, function input, and the calculate action.',
      },
    },
  ],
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
  approach: [
    {
      title: 'Shortcut over busywork',
      body: "I'm lazy in the efficient way: I'd rather find a clever, creative shortcut than repeat busywork.",
    },
    {
      title: 'Learn by making',
      body: 'New tools and ideas stick when I can turn them into something that actually runs.',
    },
    {
      title: 'Keep it usable',
      body: 'From a model to an interface, the point is work that people can understand and use.',
    },
  ],
  repositories: [
    {
      title: 'Veran Horology',
      description: 'A luxury watch landing page, built with JavaScript.',
      language: 'JavaScript',
      href: 'https://github.com/IYYO0/veran-horology',
    },
    {
      title: 'Lunara',
      description: 'A basic HTML and CSS website, deployed live on Vercel.',
      language: 'HTML & CSS',
      href: 'https://github.com/IYYO0/lunara-website',
      live: 'https://lunara-website-eta.vercel.app',
    },
    {
      title: 'First React build',
      description: 'A first experiment with React and Tailwind CSS, deployed live.',
      language: 'React & Tailwind',
      href: 'https://github.com/IYYO0/webportoytslop',
      live: 'https://webportoytslop.vercel.app',
    },
    {
      title: 'Mini JavaScript Projects',
      description: 'A collection of small JavaScript practice builds.',
      language: 'JavaScript',
      href: 'https://github.com/IYYO0/mini-javascript-projects',
    },
  ],
  focus: [
    {
      label: 'Building',
      value: 'KalkuLab v2 (Aplikasi Turunan) — a step-by-step Calculus 1 calculator.',
    },
    {
      label: 'Exploring',
      value: 'LLM APIs, prompt engineering, data visualization, and rapid prototyping.',
    },
    {
      label: 'Studying',
      value: 'AI engineering, based in Bekasi, Indonesia.',
    },
    {
      label: 'Open to',
      value: 'Conversations about AI, interfaces, and ideas worth building.',
    },
  ],
};

export const HERO_LOOP_LINES: string[] = [
  'For you, again and again.',
  'Again, from zero.',
  'One more pass.',
  'Until it works.',
];
