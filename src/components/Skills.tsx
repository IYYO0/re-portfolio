import { profile } from '../data/profile';

export function Skills() {
  return (
    <section id="skills" className="section skills" aria-labelledby="skills-title">
      <div className="section__inner">
        <div className="skills__head">
          <div className="section__heading">
            <h2 id="skills-title" className="section__title">
              Authorities
            </h2>
          </div>
          <p className="skills__lead">
            The tools and habits I depend on when shaping interface work.
          </p>
        </div>

        <div className="skills__grid">
          {profile.skillGroups.map((group) => (
            <div key={group.title} className="skill-group">
              <h3 className="skill-group__title">{group.title}</h3>
              <ul className="skill-group__list">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
