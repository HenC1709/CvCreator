import { useId, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  AlignLeft, BriefcaseBusiness, ChevronDown, GraduationCap, ListChecks,
  Plus, Trash2, UserRound, X,
} from 'lucide-react'
import type { CV } from './model'
// @ts-ignore CSS side-effect imports are not declared in this project's TypeScript configuration.
import './editor.css'

type Section = 'personal' | 'summary' | 'experience' | 'education' | 'skills'
type Experience = CV['experience'][number]
type Education = CV['education'][number]

type FieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  autoComplete?: string
  placeholder?: string
  rows?: number
  wide?: boolean
  focusKey?: string
}

function Field({ label, value, onChange, rows, wide, focusKey, ...inputProps }: FieldProps) {
  return (
    <label className={'editor-field' + (wide ? ' editor-field-wide' : '')}>
      <span>{label}</span>
      {rows
        ? <textarea value={value} rows={rows} data-focus-key={focusKey} placeholder={inputProps.placeholder} onChange={event => onChange(event.target.value)} />
        : <input {...inputProps} data-focus-key={focusKey} value={value} onChange={event => onChange(event.target.value)} />}
    </label>
  )
}

function countLabel(count: number, single: string, plural: string) {
  return count + ' ' + (count === 1 ? single : plural)
}

function newId() {
  return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export default function Editor({ cv, onChange }: { cv: CV; onChange: (cv: CV) => void }) {
  const [openSection, setOpenSection] = useState<Section | null>('personal')
  const [newSkill, setNewSkill] = useState('')
  const prefix = useId()
  const sections: { key: Section; title: string; detail: string; Icon: LucideIcon }[] = [
    { key: 'personal', title: 'Información personal', detail: 'Datos básicos y de contacto', Icon: UserRound },
    { key: 'summary', title: 'Perfil profesional', detail: 'Resumen de tu trayectoria', Icon: AlignLeft },
    { key: 'experience', title: 'Experiencia laboral', detail: countLabel(cv.experience.length, 'puesto', 'puestos'), Icon: BriefcaseBusiness },
    { key: 'education', title: 'Educación', detail: countLabel(cv.education.length, 'formación', 'formaciones'), Icon: GraduationCap },
    { key: 'skills', title: 'Habilidades', detail: countLabel(cv.skills.length, 'habilidad', 'habilidades'), Icon: ListChecks },
  ]

  function setPersonal(key: keyof CV['personal'], value: string) {
    onChange({ ...cv, personal: { ...cv.personal, [key]: value } })
  }

  function setExperience(id: string, key: Exclude<keyof Experience, 'id'>, value: string) {
    onChange({ ...cv, experience: cv.experience.map(item => item.id === id ? { ...item, [key]: value } : item) })
  }

  function setEducation(id: string, key: Exclude<keyof Education, 'id'>, value: string) {
    onChange({ ...cv, education: cv.education.map(item => item.id === id ? { ...item, [key]: value } : item) })
  }

  function focusNewRecord(id: string) {
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[data-focus-key="' + id + '"]')?.focus())
  }

  function addExperience() {
    const id = newId()
    onChange({ ...cv, experience: [...cv.experience, { id, role: '', company: '', period: '', description: '' }] })
    focusNewRecord(id)
  }

  function addEducation() {
    const id = newId()
    onChange({ ...cv, education: [...cv.education, { id, degree: '', school: '', period: '' }] })
    focusNewRecord(id)
  }

  const trimmedSkill = newSkill.trim()
  const duplicateSkill = cv.skills.some(skill => skill.toLocaleLowerCase('es') === trimmedSkill.toLocaleLowerCase('es'))

  return (
    <section className="cv-editor" aria-labelledby={prefix + '-heading'}>
      <div className="editor-heading">
        <h2 id={prefix + '-heading'}>Contenido del CV</h2>
        <span>5 secciones</span>
      </div>
      <div className="editor-sections">
        {sections.map(({ key, title, detail, Icon }) => {
          const active = openSection === key
          const id = prefix + '-' + key
          return (
            <section className={'editor-card' + (active ? ' is-open' : '')} key={key}>
              <h3 className="editor-card-heading">
                <button id={id + '-title'} aria-expanded={active} aria-controls={id + '-body'} onClick={() => setOpenSection(active ? null : key)} type="button">
                  <span className="editor-card-icon"><Icon size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                  <span className="editor-card-name"><strong>{title}</strong><small>{detail}</small></span>
                  <ChevronDown className="editor-chevron" size={16} aria-hidden="true" />
                </button>
              </h3>
              <div className="editor-body" id={id + '-body'} role="region" aria-labelledby={id + '-title'} hidden={!active}>
                {key === 'personal' && (
                  <div className="editor-grid">
                    <Field wide label="Nombre completo" autoComplete="name" value={cv.personal.name} onChange={value => setPersonal('name', value)} />
                    <Field wide label="Título profesional" autoComplete="organization-title" value={cv.personal.title} onChange={value => setPersonal('title', value)} />
                    <Field label="Correo electrónico" type="email" autoComplete="email" value={cv.personal.email} onChange={value => setPersonal('email', value)} />
                    <Field label="Teléfono" type="tel" autoComplete="tel" value={cv.personal.phone} onChange={value => setPersonal('phone', value)} />
                    <Field wide label="Ubicación" autoComplete="address-level2" value={cv.personal.location} onChange={value => setPersonal('location', value)} />
                    <Field wide label="Sitio web o LinkedIn" autoComplete="url" value={cv.personal.website} onChange={value => setPersonal('website', value)} />
                  </div>
                )}
                {key === 'summary' && (
                  <Field label="Resumen profesional" rows={6} value={cv.summary} placeholder="Describe tu especialidad y tus principales logros." onChange={summary => onChange({ ...cv, summary })} />
                )}
                {key === 'experience' && (
                  <>
                    {cv.experience.map((item, index) => (
                      <div key={item.id} className="editor-record">
                        <div className="editor-record-heading">
                          <strong>{item.role || 'Nuevo puesto'}</strong>
                          <button className="editor-remove" title="Eliminar puesto" aria-label={'Eliminar puesto ' + (index + 1)} type="button" onClick={() => onChange({ ...cv, experience: cv.experience.filter(record => record.id !== item.id) })}><Trash2 size={16} /></button>
                        </div>
                        <div className="editor-grid">
                          <Field wide label="Puesto" focusKey={item.id} value={item.role} onChange={value => setExperience(item.id, 'role', value)} />
                          <Field label="Empresa" value={item.company} onChange={value => setExperience(item.id, 'company', value)} />
                          <Field label="Período" placeholder="2022 – Actualidad" value={item.period} onChange={value => setExperience(item.id, 'period', value)} />
                          <Field wide label="Logros y responsabilidades" placeholder="Escribe un logro por línea" rows={4} value={item.description} onChange={value => setExperience(item.id, 'description', value)} />
                        </div>
                      </div>
                    ))}
                    <button type="button" className="editor-add" onClick={addExperience}><Plus size={16} /> Añadir puesto</button>
                  </>
                )}
                {key === 'education' && (
                  <>
                    {cv.education.map((item, index) => (
                      <div key={item.id} className="editor-record">
                        <div className="editor-record-heading">
                          <strong>{item.degree || 'Nueva formación'}</strong>
                          <button className="editor-remove" title="Eliminar formación" aria-label={'Eliminar formación ' + (index + 1)} type="button" onClick={() => onChange({ ...cv, education: cv.education.filter(record => record.id !== item.id) })}><Trash2 size={16} /></button>
                        </div>
                        <div className="editor-grid">
                          <Field wide label="Título o formación" focusKey={item.id} value={item.degree} onChange={value => setEducation(item.id, 'degree', value)} />
                          <Field wide label="Institución" value={item.school} onChange={value => setEducation(item.id, 'school', value)} />
                          <Field wide label="Período" placeholder="2016 – 2020" value={item.period} onChange={value => setEducation(item.id, 'period', value)} />
                        </div>
                      </div>
                    ))}
                    <button type="button" className="editor-add" onClick={addEducation}><Plus size={16} /> Añadir formación</button>
                  </>
                )}
                {key === 'skills' && (
                  <>
                    <ul className="editor-skills">{cv.skills.map((skill, index) => (
                      <li key={skill + '-' + index}>{skill}<button type="button" aria-label={'Quitar ' + skill} onClick={() => onChange({ ...cv, skills: cv.skills.filter((_, i) => i !== index) })}><X size={13} /></button></li>
                    ))}</ul>
                    <form className="editor-skill-entry" onSubmit={event => {
                      event.preventDefault()
                      if (!trimmedSkill || duplicateSkill) return
                      onChange({ ...cv, skills: [...cv.skills, trimmedSkill] })
                      setNewSkill('')
                    }}>
                      <Field label="Nueva habilidad" value={newSkill} onChange={setNewSkill} placeholder="Ej. Investigación de usuarios" />
                      <button type="submit" aria-label="Añadir habilidad" title="Añadir habilidad" className="editor-add" disabled={!trimmedSkill || duplicateSkill}><Plus size={17} /></button>
                    </form>
                    {duplicateSkill && <small className="editor-note" role="status">Esta habilidad ya está en el CV.</small>}
                  </>
                )}
              </div>
            </section>
          )
        })}
      </div>
    </section>
  )
}
