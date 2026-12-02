import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Language } from '../types'
import { translations, type Chapter } from '../i18n/translations'
import { region as config } from '../config/region'
import { CHAPTERS as TOC } from '../story/scenes'
export { TOC }


/** Highlights the chapter at the middle of the viewport: every story step and section carries `data-chapter`. */
export function useActiveChapter(ready: boolean) {
  const [active, setActive] = useState('')
  useEffect(() => {
    if (!ready) return
    const o = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.chapter ?? '') }, { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('[data-chapter]').forEach(el => o.observe(el))
    return () => o.disconnect()
  }, [ready])
  return active
}

export function Header({ lang, setLang, active, titles }: { lang: Language; setLang: (l: Language) => void; active: string; titles: Record<string, string> }) {
  const t = translations[lang], bar = useRef<HTMLElement>(null)
  // Reading progress is written straight to a composited transform: no React render per scroll frame.
  // Page height is cached and refreshed on resize, so the scroll handler does no layout reads.
  useEffect(() => {
    let raf = 0, span = 1
    const size = () => { span = Math.max(1, document.documentElement.scrollHeight - innerHeight); on() }
    const on = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, scrollY / span).toFixed(4)})` }) }
    const ro = new ResizeObserver(size); ro.observe(document.body)
    addEventListener('scroll', on, { passive: true }); size()
    return () => { ro.disconnect(); removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])
  const idx = (TOC as readonly string[]).indexOf(active)
  return <header className="site-header">
    <a href="#top" className="wordmark"><span className="wm-title">Western Downs</span><span className="wm-sub">{lang === 'en' ? 'Economic Observatory' : 'Observatorio económico'}</span></a>
    <details className="toc">
      <summary><span className="toc-label">{t.contents}</span>{idx >= 0 && <span className="toc-current">{String(idx + 1).padStart(2, '0')} · {titles[active]}</span>}</summary>
      <nav aria-label={t.contents}><ol>{TOC.map((id, i) => <li key={id}><a href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={e => (e.currentTarget.closest('details') as HTMLDetailsElement).open = false}><span>{String(i + 1).padStart(2, '0')}</span>{titles[id]}</a></li>)}</ol></nav>
    </details>
    <div className="header-end">
      <a className="header-brief" href="/brief">{t.brief}</a>
      <div className="languages" role="group" aria-label={lang === 'en' ? 'Language' : 'Idioma'}>{(['en', 'es'] as Language[]).map(l => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}</div>
    </div>
    <div className="progress" aria-hidden="true"><i ref={bar} /></div>
  </header>
}

export function ChapterHead({ n, ch, lang, children }: { n: number; ch: Chapter; lang: Language; children?: ReactNode }) {
  return <header className="chapter-head reveal">
    <p className="kicker"><span className="kicker-n">{String(n).padStart(2, '0')}</span>{ch.kicker}</p>
    <h2>{ch.question} <a className="anchor" href={`#${ch.id}`} aria-label={translations[lang].linkTo}>#</a></h2>
    {ch.context && <p className="lede">{ch.context}</p>}
    {children}
  </header>
}

export function Takeaways({ finding, ch, lang }: { finding: string; ch: Chapter; lang: Language }) {
  const t = translations[lang]
  return <div className="takeaways reveal">
    <div className="finding"><p className="label">{t.findingLabel}</p><p>{finding}</p></div>
    <div className="why"><p className="label">{t.whyLabel}</p><p>{ch.why}</p></div>
    <details className="limits"><summary>{t.limitsLabel}</summary><p>{ch.limits}</p></details>
  </div>
}

export function Share({ lang, url, title }: { lang: Language; url: string; title: string }) {
  const t = translations[lang], [copied, setCopied] = useState(false), u = encodeURIComponent(url)
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard unavailable: links remain */ } }
  return <div className="share"><span className="label">{t.share}</span>
    <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <a href={`https://x.com/intent/post?url=${u}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">X</a>
    <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${u}`}>Email</a>
    <button onClick={copy}>{copied ? t.copied : t.copyLink}</button><span className="sr-only" aria-live="polite">{copied ? t.copied : ''}</span>
  </div>
}

export function Footer({ lang }: { lang: Language }) {
  const t = translations[lang]
  return <footer className="site-footer">
    <div className="footer-grid">
      <div><p className="footer-title">Western Downs<em>{t.subtitle}</em></p><p className="disclaimer">{t.independent}</p></div>
      <div><p className="label">{config.author}</p><p>{t.authorRole}</p><p><a href={config.portfolio}>{t.portfolio}</a> · <a href={config.github}>GitHub</a> · <a href="/brief">{t.brief}</a></p></div>
      <div><p className="label">{t.updated}</p><p>{new Date('2026-12-01T12:00:00+10:00').toLocaleDateString(lang === 'en' ? 'en-AU' : 'es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}</p><p className="small">{t.licence}</p></div>
    </div>
  </footer>
}

/** Keeps a failing widget (e.g. WebGL map) from unmounting the whole article. */
export class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
