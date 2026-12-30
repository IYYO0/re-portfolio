import type { CSSProperties } from 'react';
import { profile } from '../data/profile';
import { useDocumentTheme } from '../hooks/useDocumentTheme';
import SpotlightCard from './reactbits/SpotlightCard/SpotlightCard';
import { TextReveal } from './TextReveal';

const GROUP_SPOTLIGHTS = ['#f08a24', '#9a5b33', '#2f6b4f'];

export function Skills() {
  const theme = useDocumentTheme();
  const isDark = theme === 'dark';

  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="section__inner">
        <div className="skills__head">
          <div className="section__heading">
            <TextReveal
              as="h2"
              id="skills-title"
              className="section__title"
              text="Authorities"
              suffix="."
            />
          </div>
          <p className="skills__lead">
            The tools and habits I depend on when shaping interface work.
          </p>
        </div>

        <div className="skills__grid">
          {profile.skillGroups.map((group, index) => (
            <SpotlightCard
              key={group.title}
              className="skill-group"
              spotlightColor={GROUP_SPOTLIGHTS[index % GROUP_SPOTLIGHTS.length]}
              intensity={isDark ? 0.3 : 0.85}
              spotlightSize={240}
              softness={0.78}
              borderGlow={isDark ? 0.55 : 0.75}
              proximity={150}
              smoothing={0.26}
              grain={0.05}
              theme={theme}
              style={{
                '--spotlight-card-surface': 'transparent',
                '--spotlight-card-border': 'transparent',
                '--spotlight-card-shadow': 'none',
              } as CSSProperties}
            >
              <h3 className="skill-group__title">{group.title}</h3>
              <ul className="skill-group__list">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
