import { profile } from '../data/profile';
import { TextReveal } from './TextReveal';

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="section__inner">
        <div className="section__heading">
          <TextReveal
            as="h2"
            id="about-title"
            className="section__title"
            text="Loop Log"
            suffix="."
          />
        </div>

        <div className="about__content">
          <p className="about__lead">{profile.bio}</p>

          <dl className="about__facts">
            <div className="about__fact">
              <dt>Based in</dt>
              <dd>{profile.location}</dd>
            </div>
            <div className="about__fact">
              <dt>Role</dt>
              <dd>{profile.role}</dd>
            </div>
            <div className="about__fact">
              <dt>Contact</dt>
              <dd>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
