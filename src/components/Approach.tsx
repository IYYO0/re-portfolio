import { profile } from '../data/profile';
import { TextReveal } from './TextReveal';

export function Approach() {
  return (
    <section id="approach" className="section approach" aria-labelledby="approach-title">
      <div className="section__inner">
        <div className="approach__layout">
          <div className="section__heading">
            <TextReveal
              as="h2"
              id="approach-title"
              className="section__title"
              text="How I Work"
              suffix="."
            />
            <p className="approach__lead">
              A simple way of building: cut the busywork, learn by making, and leave
              something useful behind.
            </p>
          </div>

          <ol className="approach__list">
            {profile.approach.map((step) => (
              <li key={step.title} className="approach__item">
                <h3 className="approach__item-title">{step.title}</h3>
                <p className="approach__item-body">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
