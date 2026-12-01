import { useId, useState } from 'react'
import { CircleCheck, Search, SearchCheck } from 'lucide-react'
import type { CV } from './model'
// @ts-expect-error CSS is handled by the app's bundler and has no TypeScript declaration.
import './keyword-review.css'

const storageKey = 'hoja.cv.vacante.v1'
let sessionDraft: string | undefined

function readDraft() {
  if (sessionDraft !== undefined) return sessionDraft
  try {
    return localStorage.getItem(storageKey) ?? ''
  } catch {
    return ''
  }
}

function saveDraft(value: string) {
  sessionDraft = value
  try {
    if (value) localStorage.setItem(storageKey, value)
    else localStorage.removeItem(storageKey)
  } catch {
    // Keep the draft in this session when browser storage is unavailable.
  }
}

function normalizeTerms(value: string) {
  const normalized = value.normalize('NFD').replace(/\p{M}+/gu, '').toLocaleLowerCase('es')
  // Preserve technical names such as .NET, Node.js, C# and C++ as whole tokens.
  const tokens = normalized.match(/\.?[\p{L}\p{N}_]+(?:\.[\p{L}\p{N}_]+)*(?:\+\+|#)?/gu) ?? []
  return tokens.join(' ')
}

function compareKeywords(cv: CV, draft: string) {
  const fields = [
    ...Object.values(cv.personal), cv.summary,
    ...cv.experience.flatMap(({ role, company, period, description }) => [role, company, period, ...description.split(/\r?\n/)]),
    ...cv.education.flatMap(({ degree, school, period }) => [degree, school, period]),
    ...cv.skills,
  ].map(field => ' ' + normalizeTerms(field) + ' ')
  const found: string[] = []
  const missing: string[] = []
  const seen = new Set<string>()
  for (const term of draft.split(/[,\r\n]+/)) {
    const key = normalizeTerms(term)
    if (!key || seen.has(key)) continue
    seen.add(key)
    const matches = fields.some(field => field.includes(' ' + key + ' '))
    if (matches) found.push(term.trim())
    else missing.push(term.trim())
  }
  return { found, missing }
}

export default function KeywordReview({ cv }: { cv: CV }) {
  const id = useId()
  const [draft, setDraft] = useState(readDraft)
  const { found, missing } = compareKeywords(cv, draft)
  const hasTerms = found.length + missing.length > 0

  return (
    <section className="option-card keyword-review" aria-labelledby={id + '-title'}>
      <div className="panel-heading"><SearchCheck aria-hidden="true" /><h3 id={id + '-title'}>Palabras clave de la vacante</h3></div>
      <label htmlFor={id + '-terms'}>Términos que pide la oferta</label>
      <textarea
        id={id + '-terms'}
        aria-describedby={id + '-hint'}
        rows={3}
        placeholder="Ej. Figma, investigación de usuarios, prototipado"
        value={draft}
        onChange={event => {
          setDraft(event.target.value)
          saveDraft(event.target.value)
        }}
      />
      <p className="keyword-hint" id={id + '-hint'}>Separa cada palabra o frase con una coma o un salto de línea.</p>
      <div className="keyword-count" role="status">{hasTerms && (found.length + ' presentes · ' + missing.length + ' por revisar')}</div>
      {hasTerms && (
        <div className="keyword-results">
          {[
            { title: 'Presentes en tu CV', terms: found, Icon: CircleCheck, tone: 'found' },
            { title: 'Por revisar', terms: missing, Icon: Search, tone: 'missing' },
          ].map(({ title, terms, Icon, tone }) => terms.length > 0 && (
            <div className={'keyword-group ' + tone} key={tone}>
              <h4><Icon size={15} aria-hidden="true" />{title}<span>{terms.length}</span></h4>
              <ul>{terms.map(term => <li key={term}>{term}</li>)}</ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
