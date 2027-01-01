export interface SocialLink {
  label: string;
  href: string;
}

export interface ApproachStep {
  title: string;
  body: string;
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
  sourceHref?: string;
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
  tagline: 'Lazy in the useful way. I look for shortcuts, then build things.',
  bio: "I'm Muhammad Dario Eshan, a student and AI engineer from Bekasi. I'm lazy in the efficient way: I'd rather find a clever shortcut than repeat busywork, and I like trying new tools and building things that actually run.",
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
      id: 'daycast',
      title: 'Daycast',
      summary:
        'A tiny mood weather station. Type a few words about your day and get a cut-paper forecast postcard.',
      detail:
        'A browser-only toy built with React, TypeScript, and Vite. It reads up to 120 characters, picks one of nine weather moods with a local rulebook, and draws a 4:5 SVG postcard with a wry forecast. Your last eight forecasts stay in localStorage, and you can restore or clear them. You can also save the postcard as a 1600 × 2000 PNG or copy a caption to share. No accounts, no AI, and nothing you type leaves the browser. Source code is on GitHub.',
      tags: ['React', 'TypeScript', 'Vite', 'SVG', 'Canvas', 'CSS'],
      href: 'https://daycast-nu.vercel.app',
      sourceHref: 'https://github.com/IYYO0/daycast',
      preview: {
        src: '/projects/daycast.webp',
        alt: 'Daycast mood weather station with the “How was your day?” prompt and a cut-paper sunshine postcard reading “Sunshine, mostly”.',
      },
    },
    {
      id: 'aplikasi-turunan',
      title: 'Aplikasi Turunan',
      summary:
        'KalkuLab v2: a Calculus 1 calculator that solves derivatives and integrals step by step and draws the graphs.',
      detail:
        "A web app built with React, Vite, and Tailwind CSS. It works through derivatives, indefinite integrals, and definite integrals with KaTeX steps, plots functions with tangent lines, and falls back to Simpson's rule when there's no closed form. It accepts bounds like pi/2 and flags improper integrals. Source code is on GitHub.",
      tags: ['React', 'Vite', 'Tailwind CSS', 'KaTeX', 'JavaScript'],
      href: 'https://aplikasi-turunan-orpin.vercel.app',
      sourceHref: 'https://github.com/IYYO0/aplikasi-turunan',
      preview: {
        src: '/projects/aplikasi-turunan.webp',
        alt: 'KalkuLab web app showing the derivative module with quick examples, a function input, and the calculate button.',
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
      body: "If something is boring and repeats, I'd rather spend time finding a shortcut than keep doing it.",
    },
    {
      title: 'Learn by making',
      body: 'I learn new tools fastest when I use them to build something that works.',
    },
    {
      title: 'Keep it usable',
      body: 'A model or a page only matters if someone can understand it and use it.',
    },
  ],
  focus: [
    {
      label: 'Building',
      value: 'KalkuLab v2 (Aplikasi Turunan), a step-by-step Calculus 1 calculator.',
    },
    {
      label: 'Exploring',
      value: 'LLM APIs, prompt engineering, data visualization, and building quick prototypes.',
    },
    {
      label: 'Studying',
      value: 'AI engineering, based in Bekasi, Indonesia.',
    },
    {
      label: 'Open to',
      value: 'Messages about AI, interfaces, or a project idea.',
    },
  ],
};

export const HERO_LOOP_LINES: string[] = [
  'For you, again and again.',
  'Again, from zero.',
  'One more pass.',
  'Until it works.',
];
