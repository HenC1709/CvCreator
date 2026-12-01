export interface Personal {
  name: string
  title: string
  email: string
  phone: string
  location: string
  website: string
}

export interface CV {
  personal: Personal
  summary: string
  experience: {
    id: string
    role: string
    company: string
    period: string
    description: string
  }[]
  education: { id: string; degree: string; school: string; period: string }[]
  skills: string[]
  design: { template: 'moderna' | 'clasica'; accent: string }
}

export const exampleCV: CV = {
  personal: {
    name: 'Valentina Torres',
    title: 'Diseñadora de Producto',
    email: 'valentina.torres@example.com',
    phone: '+34 612 345 678',
    location: 'Madrid, España',
    website: 'valentinatorres.design',
  },
  summary: 'Diseñadora de producto con experiencia en investigación de usuarios, diseño de interfaces y sistemas de diseño. Transformo necesidades complejas en experiencias digitales accesibles y fáciles de usar.',
  experience: [
    {
      id: 'exp-nube',
      role: 'Diseñadora de Producto',
      company: 'Estudio Nube',
      period: '2022 – Actualidad',
      description: 'Rediseñé el proceso de registro a partir de entrevistas y pruebas de usabilidad.\nCreé un sistema de diseño compartido por los equipos de producto y desarrollo.',
    },
    {
      id: 'exp-forma',
      role: 'Diseñadora UX/UI',
      company: 'Forma Digital',
      period: '2020 – 2022',
      description: 'Diseñé interfaces web y móviles para proyectos de comercio electrónico.\nValidé prototipos con usuarios antes de su implementación.',
    },
  ],
  education: [
    {
      id: 'edu-diseno',
      degree: 'Grado en Diseño',
      school: 'Universidad Complutense de Madrid',
      period: '2016 – 2020',
    },
  ],
  skills: ['Diseño de producto', 'Figma', 'Investigación UX', 'Prototipado', 'Sistemas de diseño', 'Accesibilidad'],
  design: { template: 'moderna', accent: '#6856a5' },
}

const storageKey = 'hoja.cv.v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasStrings<K extends string>(value: unknown, keys: K[]): value is Record<K, string> {
  return isRecord(value) && keys.every(key => typeof value[key] === 'string')
}

function isCV(value: unknown): value is CV {
  return isRecord(value)
    && hasStrings(value.personal, ['name', 'title', 'email', 'phone', 'location', 'website'])
    && typeof value.summary === 'string'
    && Array.isArray(value.experience)
    && value.experience.every(item => hasStrings(item, ['id', 'role', 'company', 'period', 'description']))
    && Array.isArray(value.education)
    && value.education.every(item => hasStrings(item, ['id', 'degree', 'school', 'period']))
    && Array.isArray(value.skills)
    && value.skills.every(skill => typeof skill === 'string')
    && hasStrings(value.design, ['template', 'accent'])
    && ['moderna', 'clasica'].includes(value.design.template)
    && /^#[0-9a-f]{6}$/i.test(value.design.accent)
}

export function loadCV(): CV {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored) {
      const data: unknown = JSON.parse(stored)
      if (isCV(data)) return data
    }
  } catch {
    // Some browsers block storage, and older drafts can contain invalid JSON.
  }
  return structuredClone(exampleCV)
}

export function saveCV(cv: CV): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cv))
    return true
  } catch {
    return false
  }
}

export function checkCV(cv: CV): { label: string; detail: string; passed: boolean }[] {
  const hasText = (text: string) => text.trim().length > 0
  const contact = cv.personal
  return [
    {
      label: 'Nombre y cargo',
      detail: 'Incluye tu nombre y el cargo profesional al que aspiras.',
      passed: hasText(contact.name) && hasText(contact.title),
    },
    {
      label: 'Datos de contacto',
      detail: 'Incluye un correo válido y un número de teléfono de contacto.',
      passed: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim()) && contact.phone.replace(/\D/g, '').length >= 7,
    },
    {
      label: 'Perfil profesional',
      detail: 'Resume tu especialidad y experiencia en al menos 15 palabras.',
      passed: cv.summary.trim().split(/\s+/).filter(Boolean).length >= 15,
    },
    {
      label: 'Experiencia con fechas',
      detail: 'Añade el cargo, la empresa, el periodo y una descripción en cada puesto.',
      passed: cv.experience.length > 0 && cv.experience.every(job =>
        [job.role, job.company, job.period, job.description].every(hasText)),
    },
    {
      label: 'Logros cuantificados',
      detail: 'Añade una cifra real a un logro profesional, como el tiempo ahorrado o los proyectos entregados.',
      passed: cv.experience.some(job => /\d/.test(job.description)),
    },
    {
      label: 'Formación académica',
      detail: 'Añade el título, la institución y el periodo de cada formación.',
      passed: cv.education.length > 0 && cv.education.every(study =>
        [study.degree, study.school, study.period].every(hasText)),
    },
    {
      label: 'Habilidades relevantes',
      detail: 'Incluye al menos tres habilidades distintas relacionadas con el puesto.',
      passed: new Set(cv.skills.map(skill => skill.trim().toLocaleLowerCase('es')).filter(Boolean)).size >= 3,
    },
  ]
}

export function scoreCV(cv: CV): number {
  const checks = checkCV(cv)
  return Math.round(100 * checks.filter(check => check.passed).length / checks.length)
}
