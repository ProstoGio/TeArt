import type { ReactNode } from 'react'
import { Logo } from './Logo'

/* Loading placeholders. They reuse the real page's classes, so every block has the size and place
   of what replaces it and nothing jumps. Pure CSS: no scripts, and one cheap fade for the whole page. */

/** A line of text: takes the line height of whatever it sits in. */
const Line = ({ w }: { w: string }) => <span className="sk sk-line" style={{ width: w }} />
/** A button or pill. */
const Pill = ({ w }: { w: string }) => <span className="sk sk-pill" style={{ width: w }} />
const Head = ({ w, button }: { w: string; button?: string }) => (
  <div className="a-head">
    <h1>
      <Line w={w} />
    </h1>
    {button && <Pill w={button} />}
  </div>
)
const Field = ({ w, hint }: { w: string; hint?: boolean }) => (
  <div className="field">
    <span className="label">
      <Line w={w} />
    </span>
    <span className="sk sk-input" />
    {hint && (
      <p className="hint">
        <Line w="75%" />
      </p>
    )}
  </div>
)
const times = (n: number, item: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => item(i))

export function AdminLoading() {
  return (
    <div className="a-loading" aria-busy="true">
      <header className="a-top">
        <div className="a-bar">
          <span className="a-brand" translate="no">
            <Logo />
          </span>
        </div>
        <div className="a-tabs" aria-hidden="true">
          {['6.5rem', '4.5rem', '6.5rem', '4.5rem'].map((w, i) => (
            <a key={i}>
              <Line w={w} />
            </a>
          ))}
        </div>
      </header>
      <main className="a-main sk-pulse" aria-hidden="true">
        <div className="who">
          <span className="who-mail">
            <Line w="10rem" />
          </span>
          <span className="who-links">
            <a>
              <Line w="8rem" />
            </a>
          </span>
        </div>
        {/* The layout's small script marks which tab is opening; the CSS shows that one (works by default). */}
        <div data-sk="works">
          <Head w="10rem" button="8.5rem" />
          <div className="field search">
            <span className="label">
              <Line w="8rem" />
            </span>
            <span className="sk sk-input" />
          </div>
          <div className="plist">
            {times(5, (i) => (
              <div key={i} className="prow">
                <div className="thumb sk" />
                <div className="pmain">
                  <div className="pname">
                    <Line w="11rem" />
                    <small>
                      <Line w="7rem" />
                    </small>
                  </div>
                  <div className="pmeta">
                    <Line w="9rem" />
                  </div>
                  <div className="toggles">
                    <Pill w="7.5rem" />
                    <Pill w="9rem" />
                  </div>
                  <div className="tools">
                    <span className="sk icon" />
                    <span className="sk icon" />
                    <span className="b-slot">
                      <Pill w="9rem" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div data-sk="messages">
          <Head w="8rem" />
          <div className="rtabs">
            <Pill w="5.5rem" />
            <Pill w="8rem" />
            <Pill w="6rem" />
          </div>
          <div className="plist">
            {times(2, (i) => (
              <div key={i} className="card rcard">
                <header>
                  <b>
                    <Line w="8rem" />
                  </b>
                </header>
                <p>
                  <Line w="90%" />
                </p>
                <p>
                  <Line w="60%" />
                </p>
                <div className="pactions">
                  <Pill w="6.5rem" />
                  <Pill w="7.5rem" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div data-sk="info">
          <Head w="9rem" button="6.5rem" />
          <div className="sect">
            <h3>
              <Line w="11rem" />
            </h3>
            <div className="row2">{times(4, (i) => <Field key={i} w="9rem" hint={i % 2 === 0} />)}</div>
            {times(3, (i) => <Field key={i} w="5rem" />)}
          </div>
        </div>
        <div data-sk="admins">
          <Head w="8rem" />
          <div className="policy">
            <Line w="97%" />
            <span className="sk-phone">
              <Line w="92%" />
              <Line w="96%" />
            </span>
            <Line w="50%" />
          </div>
          <div className="card rcard">
            <b>
              <Line w="13rem" />
            </b>
            <small>
              <Line w="8rem" />
            </small>
            <div className="pactions">
              <Pill w="11rem" />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export function LoginLoading() {
  return (
    <main className="login" aria-busy="true">
      <div className="card">
        <p className="a-brand" translate="no">
          <Logo />
        </p>
        <div className="sk-pulse" aria-hidden="true">
          <h1>
            <Line w="7rem" />
          </h1>
          <p className="lead">
            <Line w="85%" />
          </p>
          <Field w="5rem" />
          <Field w="4.5rem" />
          <Pill w="7rem" />
        </div>
      </div>
    </main>
  )
}
