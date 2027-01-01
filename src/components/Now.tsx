import { profile } from '../data/profile';
import { TextReveal } from './TextReveal';

export function Now() {
  return (
    <section id="now" className="section now" aria-labelledby="now-title">
      <div className="section__inner">
        <div className="now__layout">
          <div className="section__heading">
            <TextReveal
              as="h2"
              id="now-title"
              className="section__title"
              text="Now"
              suffix="."
            />
            <p className="now__lead">What I'm working on and learning right now.</p>
          </div>

          <dl className="now__list">
            {profile.focus.map((item) => (
              <div key={item.label} className="now__item">
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
