import { useState } from 'react';
import { profile } from '../data/profile';

type CopyState = 'idle' | 'copied' | 'failed';

function safeSocialHref(href: string): string | undefined {
  if (href.startsWith('https://') || href.startsWith('mailto:')) return href;
  return undefined;
}

function socialHandle(href: string, isMail: boolean): string {
  if (isMail) return profile.email;
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return href;
  }
}

export function Contact() {
  const [copyState, setCopyState] = useState<CopyState>('idle');

  async function handleCopyEmail() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email);
        setCopyState('copied');
        return;
      }
    } catch {
      // Fall through to the selection-based fallback below.
    }

    try {
      const field = document.createElement('textarea');
      field.value = profile.email;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(field);
      if (copied) {
        setCopyState('copied');
        return;
      }
    } catch {
      // Report the failure below rather than claiming success.
    }

    setCopyState('failed');
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="section__inner">
        <div className="contact__layout">
          <div className="contact__main">
            <h2 id="contact-title" className="section__title">
              Final Checkpoint
            </h2>
            <p className="contact__lead">
              Have a project in mind, a role to fill, or just want to compare notes? Send a
              message and I will get back to you.
            </p>

            <div className="contact__email-row">
              <a className="contact__email" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
              <button
                type="button"
                className="contact__copy"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
              >
                Copy email
              </button>
            </div>

            <p
              className={`contact__status contact__status--${copyState}`}
              role="status"
              aria-live="polite"
            >
              {copyState === 'copied' ? `Copied — ${profile.email}` : null}
              {copyState === 'failed'
                ? `Could not copy automatically. Select ${profile.email} to copy it.`
                : null}
            </p>
          </div>

          <aside className="contact__socials" aria-label="Elsewhere">
            <p className="contact__socials-title">Elsewhere</p>
            <ul className="contact__social-list">
              {profile.socials.map((social) => {
                const href = safeSocialHref(social.href);
                if (!href) return null;
                const isMail = href.startsWith('mailto:');

                return (
                  <li key={social.label}>
                    <a
                      className="contact__social-link"
                      href={href}
                      {...(isMail ? {} : { target: '_blank', rel: 'noreferrer noopener' })}
                    >
                      <span>{social.label}</span>
                      <span className="contact__social-handle">
                        {socialHandle(href, isMail)}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>

        <footer className="site-footer">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span>Modern fantasy portfolio, built with intent.</span>
        </footer>
      </div>
    </section>
  );
}
