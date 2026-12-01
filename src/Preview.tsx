import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Eye, FileText, Globe2, Mail, MapPin, Minus, Phone, Plus } from 'lucide-react'
import type { CV } from './model'
import './preview.css'

const A4_WIDTH = 794

function descriptionLines(text: string) {
  return text.split(/\r?\n/).map(line => line.trim().replace(/^[•*-]\s+/, '')).filter(Boolean)
}

function visibleContent(cv: CV) {
  return {
    experience: cv.experience.filter(item => [item.role, item.company, item.period, item.description].some(value => value.trim())),
    education: cv.education.filter(item => [item.degree, item.school, item.period].some(value => value.trim())),
    skills: cv.skills.map(skill => skill.trim()).filter(Boolean),
  }
}

export function downloadText(cv: CV) {
  const { personal, summary } = cv
  const { experience, education, skills } = visibleContent(cv)
  const contact = [personal.email, personal.phone, personal.location, personal.website]
  const sections = [
    [personal.name, personal.title, ...contact].filter(Boolean).join('\n'),
    summary.trim() && `PERFIL PROFESIONAL\n${summary.trim()}`,
    experience.length > 0 && [
      'EXPERIENCIA LABORAL',
      ...experience.map(job => [
        [job.role, job.company].filter(Boolean).join(' | '), job.period,
        ...descriptionLines(job.description).map(line => `• ${line}`),
      ].filter(Boolean).join('\n')),
    ].join('\n\n'),
    education.length > 0 && [
      'EDUCACIÓN',
      ...education.map(item => [item.degree, item.school, item.period].filter(Boolean).join('\n')),
    ].join('\n\n'),
    skills.length > 0 && `HABILIDADES\n${skills.join(', ')}`,
  ]
  const blob = new Blob([sections.filter(Boolean).join('\n\n') + '\n'], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `CV-${personal.name.trim().replace(/[^\p{L}\p{N}-]+/gu, '-') || 'curriculum'}.txt`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
}

function ResumePaper({ cv }: { cv: CV }) {
  const { personal, summary, design } = cv
  const { experience, education, skills } = visibleContent(cv)
  const contacts = [
    { Icon: Mail, value: personal.email },
    { Icon: Phone, value: personal.phone },
    { Icon: MapPin, value: personal.location },
    { Icon: Globe2, value: personal.website },
  ]

  const hasLetterhead = Boolean(personal.name.trim() || personal.title.trim() || contacts.some(({ value }) => value.trim()))

  return (
    <article className={`cvp-paper cvp-paper--${design.template}`} style={{ '--cvp-accent': design.accent } as CSSProperties} aria-label="Currículum">
      {hasLetterhead && <header className="cvp-letterhead">
        {personal.name && <h2>{personal.name}</h2>}
        {personal.title && <p className="cvp-profession">{personal.title}</p>}
        <div className="cvp-contacts">
          {contacts.filter(({ value }) => value.trim()).map(({ Icon, value }, index) => (
            <span key={index}><Icon size={15} strokeWidth={1.65} aria-hidden="true" />{value}</span>
          ))}
        </div>
      </header>}
      {summary.trim() && (
        <section className="cvp-section">
          <h3>Perfil profesional</h3>
          <p className="cvp-summary">{summary}</p>
        </section>
      )}
      {experience.length > 0 && (
        <section className="cvp-section">
          <h3>Experiencia laboral</h3>
          {experience.map(job => (
            <div className="cvp-entry" key={job.id}>
              <div className="cvp-entry-head">
                <h4>{job.role}</h4>
                {job.period && <span>{job.period}</span>}
              </div>
              {job.company && <p className="cvp-organization">{job.company}</p>}
              {descriptionLines(job.description).length > 0 && (
                <ul>{descriptionLines(job.description).map((line, index) => <li key={index}>{line}</li>)}</ul>
              )}
            </div>
          ))}
        </section>
      )}
      {education.length > 0 && (
        <section className="cvp-section">
          <h3>Educación</h3>
          {education.map(item => (
            <div className="cvp-entry" key={item.id}>
              <div className="cvp-entry-head">
                <h4>{item.degree}</h4>
                {item.period && <span>{item.period}</span>}
              </div>
              {item.school && <p className="cvp-organization">{item.school}</p>}
            </div>
          ))}
        </section>
      )}
      {skills.length > 0 && (
        <section className="cvp-section">
          <h3>Habilidades</h3>
          <p>{skills.join(' · ')}</p>
        </section>
      )}
    </article>
  )
}

export default function Preview({ cv }: { cv: CV }) {
  const canvas = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(0.55)
  const [zoom, setZoom] = useState(100)

  useLayoutEffect(() => {
    const element = canvas.current
    if (!element) return
    function resize() {
      if (!element || !element.clientWidth) return
      const styles = getComputedStyle(element)
      const width = element.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight)
      setFit(Math.max(0.1, width / A4_WIDTH))
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <section className="cvp-panel" aria-label="Vista previa del currículum">
        <div className="cvp-toolbar">
          <h2><Eye size={18} strokeWidth={1.85} aria-hidden="true" />Vista previa</h2>
          <span className="cvp-live"><i />En vivo</span>
        </div>
        <div className="cvp-canvas" ref={canvas} tabIndex={0} aria-label="Documento A4, vista desplazable">
          <div className="cvp-sheet-holder" style={{ zoom: fit * zoom / 100 }}>
            <ResumePaper cv={cv} />
          </div>
        </div>
        <div className="cvp-footer">
          <span className="cvp-format"><FileText size={15} strokeWidth={1.7} aria-hidden="true" />Formato A4</span>
          <div className="cvp-zoom" aria-label="Zoom del documento">
            <button type="button" disabled={zoom <= 60} aria-label="Reducir zoom" onClick={() => setZoom(current => Math.max(60, current - 10))}><Minus size={14} /></button>
            <output aria-live="polite">{zoom}%</output>
            <button type="button" disabled={zoom >= 180} aria-label="Aumentar zoom" onClick={() => setZoom(current => Math.min(180, current + 10))}><Plus size={14} /></button>
          </div>
        </div>
      </section>
      {createPortal(<div className="cvp-print"><ResumePaper cv={cv} /></div>, document.body)}
    </>
  )
}
