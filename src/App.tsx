import { useEffect, useRef, useState } from 'react'
import { AlertCircle, BookOpen, Check, CheckCheck, ChevronDown, ChevronRight, CircleCheck, CircleHelp, Download, FileCheck2, FileDown, FilePlus2, FileText, FolderClosed, HardDrive, LayoutTemplate, Menu, Palette, PencilLine, ScanLine, ShieldCheck, SlidersHorizontal, X } from 'lucide-react'
import Editor from './Editor'
import Preview, { downloadText } from './Preview'
import BannerArt from './BannerArt'
import KeywordReview from './KeywordReview'
import { checkCV, loadCV, saveCV, scoreCV, type CV } from './model'

const views = [
  { id: 'editor', label: 'Editor de CV', icon: PencilLine },
  { id: 'design', label: 'Diseño y plantilla', icon: LayoutTemplate },
  { id: 'review', label: 'Revisión ATS', icon: ScanLine },
] as const
type View = (typeof views)[number]['id']
const headings: Record<View, [string, string]> = {
  editor: ['Editor de currículum', 'Edita tu información y previsualiza los cambios en tiempo real.'],
  design: ['Diseño y plantilla', 'Elige cómo presentar tu trayectoria profesional.'],
  review: ['Revisión ATS', 'Comprueba el contenido y la estructura de tu currículum.'],
}
const colors = [
  ['Lavanda', '#6856a5'], ['Azul', '#315883'], ['Verde', '#306450'],
  ['Terracota', '#944e3c'], ['Grafito', '#3d414b'],
]

function Design({ cv, change }: { cv: CV; change: (cv: CV) => void }) {
  return <section className="side-content" aria-label="Opciones de diseño">
    <div className="section-title"><h2>Personalización</h2><SlidersHorizontal size={17}/></div>
    <div className="option-card"><div className="panel-heading"><LayoutTemplate/><h3>Plantilla</h3></div>
      <div className="templates">{(['moderna', 'clasica'] as const).map(template => <button key={template} aria-pressed={cv.design.template === template} className={'template-choice ' + (cv.design.template === template ? 'selected' : '')} onClick={() => change({ ...cv, design: { ...cv.design, template } })}>
        <span className={'template-illustration ' + template} aria-hidden="true"><span className="mini-page" style={{color: cv.design.accent}}><b>Aa</b><i/><em/><i/><i/><em/><i/></span></span>
        <span className="template-label">{template === 'moderna' ? 'Moderna' : 'Clásica'}{cv.design.template === template && <CircleCheck size={16}/>}</span>
      </button>)}</div>
    </div>
    <div className="option-card"><div className="panel-heading"><Palette/><h3>Color de acento</h3></div>
      <p>Se aplica al cargo y a los títulos de sección.</p>
      <div className="colors">{colors.map(([label,value]) => <button key={value} aria-label={label} title={label} aria-pressed={cv.design.accent === value} style={{ backgroundColor: value }} onClick={() => change({ ...cv, design: { ...cv.design, accent: value } })}>{cv.design.accent === value && <Check size={18}/>}</button>)}</div>
    </div>
  </section>
}

function Review({ cv }: { cv: CV }) {
  const checks = checkCV(cv)
  return <section className="side-content" aria-label="Análisis del CV">
    <div className="section-title"><h2>Análisis del contenido</h2></div>
    <div className="option-card analysis-summary"><div className="panel-heading"><FileCheck2/><h3>Preparación del CV</h3></div>
      <strong>{scoreCV(cv)}<small>/100</small></strong><p>{checks.filter(item => item.passed).length} de {checks.length} criterios cumplidos. Esta guía estima la preparación del documento. Cada empresa aplica sus propios filtros.</p>
    </div>
    <KeywordReview cv={cv}/>
    <div className="check-list">{checks.map(item => <div key={item.label} className="check-row">
      {item.passed ? <CircleCheck className="check-icon done" aria-label="Cumplido"/> : <AlertCircle className="check-icon todo" aria-label="Pendiente"/>}
      <div><h3>{item.label}</h3><p>{item.detail}</p></div>
    </div>)}</div>
  </section>
}

function ExportControl({ cv }: { cv: CV }) {
  const [open, setOpen] = useState(false)
  const control = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!control.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open])
  function exportCV(format: 'pdf' | 'txt') {
    setOpen(false)
    trigger.current?.focus()
    if (format === 'txt') { downloadText(cv); return }
    const oldTitle = document.title
    document.title = 'CV - ' + (cv.personal.name.trim() || 'Currículum')
    const restore = () => { document.title = oldTitle }
    window.addEventListener('afterprint', restore, { once: true })
    window.print()
  }
  return <div className="export-control" ref={control} onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
    <button className="export-button" ref={trigger} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="export-options"><Download size={17}/><span>Exportar CV</span><ChevronDown size={15}/></button>
    {open && <div className="export-options" id="export-options">
      <button onClick={() => exportCV('pdf')}><FileDown/><span><b>Guardar como PDF</b><small>Desde el diálogo de impresión</small></span></button>
      <button onClick={() => exportCV('txt')}><FileText/><span><b>Descargar texto plano</b><small>Archivo .txt editable</small></span></button>
    </div>}
  </div>
}

export default function App() {
  const [cv, setCV] = useState(loadCV)
  const [saved, setSaved] = useState(true)
  const [view, setView] = useState<View>('editor')
  const [documentVersion, setDocumentVersion] = useState(0)
  const [mobileNav, setMobileNav] = useState(false)
  const [mobilePanel, setMobilePanel] = useState<'form' | 'preview'>('form')
  const help = useRef<HTMLDialogElement>(null)
  const blankDialog = useRef<HTMLDialogElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const score = scoreCV(cv)
  useEffect(() => { setSaved(saveCV(cv)) }, [cv])
  useEffect(() => {
    if (!mobileNav) return
    closeButton.current?.focus()
    const desktop = window.matchMedia('(min-width: 901px)')
    const onResize = () => { if (desktop.matches) setMobileNav(false) }
    const listener = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if (event.key === 'Escape') { setMobileNav(false); menuButton.current?.focus() }
      if (event.key === 'Tab') {
        const buttons = document.querySelectorAll<HTMLButtonElement>('.sidebar button')
        if (event.shiftKey && document.activeElement === buttons[0]) {
          event.preventDefault(); buttons[buttons.length - 1]?.focus()
        } else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
          event.preventDefault(); buttons[0]?.focus()
        }
      }
    }
    desktop.addEventListener('change', onResize)
    window.addEventListener('keydown', listener)
    return () => { window.removeEventListener('keydown', listener); desktop.removeEventListener('change', onResize) }
  }, [mobileNav])
  function navigate(next: View) {
    setView(next); setMobileNav(false); setMobilePanel('form')
    if (mobileNav) menuButton.current?.focus()
    window.scrollTo({ top: 0 })
  }
  function newDocument() {
    setCV({
      personal: { name: '', title: '', email: '', phone: '', location: '', website: '' },
      summary: '', experience: [], education: [], skills: [], design: { ...cv.design },
    })
    setDocumentVersion(version => version + 1)
    blankDialog.current?.close()
    navigate('editor')
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>('input[autocomplete="name"]')?.focus())
  }
  const current = views.find(item => item.id === view)!
  return <div className="app-shell">
    {mobileNav && <button className="nav-shade" aria-label="Cerrar menú" onClick={() => { setMobileNav(false); menuButton.current?.focus() }}/>}
    <aside className={'sidebar' + (mobileNav ? ' open' : '')} aria-label="Barra lateral">
      <div className="brand"><img src="./folio.svg" width="40" height="40" alt=""/><span>Folio<span className="brand-period">.</span></span>
        <button ref={closeButton} className="close-menu icon-button" aria-label="Cerrar navegación" onClick={() => { setMobileNav(false); menuButton.current?.focus() }}><X/></button>
      </div>
      <div className="nav-group"><p className="nav-label">Espacio de trabajo</p>
        <nav>{views.map(item => <button className={'nav-item' + (item.id === view ? ' active' : '')} key={item.id} onClick={() => navigate(item.id)} aria-current={item.id === view ? 'page' : undefined}><item.icon size={19}/><span>{item.label}</span>{item.id === view && <span className="active-dot"/>}</button>)}</nav>
        <div className="new-document"><button className="nav-item" onClick={() => blankDialog.current?.showModal()}><FilePlus2 size={18}/>Nuevo CV</button></div>
      </div>
      <div className="sidebar-bottom">
        <div className="score-card"><div className="score-card-heading"><ScanLine size={17}/>Preparación ATS</div><div className="sidebar-score">{score}<span>/ 100</span></div>
          <div className="meter-track"><span style={{width: score + '%'}}/></div>
          <button onClick={() => navigate('review')}>Ver revisión <ChevronRight size={14}/></button>
        </div>
        <button className="help-link" onClick={() => { setMobileNav(false); help.current?.showModal() }}><CircleHelp size={18}/> Ayuda del editor</button>
        <div className="storage-info"><span className="storage-symbol"><HardDrive size={18}/></span><span><b>Espacio local</b><small>En este dispositivo</small></span></div>
      </div>
    </aside>
    <div className="workspace" inert={mobileNav}>
      <header className="toolbar">
        <button ref={menuButton} className="open-menu icon-button" onClick={() => setMobileNav(true)} aria-expanded={mobileNav} aria-label="Abrir navegación"><Menu size={22}/></button>
        <div className="breadcrumb"><FolderClosed size={17}/><span>Mi espacio</span><ChevronRight size={14}/><b>Mi currículum</b></div>
        <div className="toolbar-actions"><span className={'save-status' + (saved ? '' : ' failed')} role="status" title={saved ? 'Guardado en este navegador' : 'Exporta una copia para conservar los cambios'}>{saved ? <CheckCheck size={17}/> : <AlertCircle size={17}/>}<span>{saved ? 'Guardado local' : 'Error al guardar'}</span></span><ExportControl cv={cv}/></div>
      </header>
      <main className="main-content">
        <section className="hero"><div className="hero-copy"><h1>{headings[view][0]}</h1><p>{headings[view][1]}</p></div><BannerArt/></section>
        <div className="mobile-tabs"><button className={mobilePanel === 'form' ? 'chosen' : ''} onClick={() => setMobilePanel('form')}><current.icon size={16}/>{view === 'editor' ? 'Contenido' : current.label}</button><button className={mobilePanel === 'preview' ? 'chosen' : ''} onClick={() => setMobilePanel('preview')}><FileText size={16}/>Vista previa</button></div>
        <div className={'work-grid showing-' + mobilePanel}>
          <div className="edit-column">{view === 'editor' ? <Editor key={documentVersion} cv={cv} onChange={setCV}/> : view === 'design' ? <Design cv={cv} change={setCV}/> : <Review cv={cv}/>}</div>
          <div className="preview-column"><Preview cv={cv}/></div>
        </div>
      </main>
    </div>
    <dialog ref={blankDialog} className="help-dialog" aria-labelledby="blank-title" aria-describedby="blank-description">
      <div className="help-body"><div className="help-head"><FilePlus2/><h2 id="blank-title">Crear un CV en blanco</h2></div>
        <p className="blank-description" id="blank-description">El nuevo documento reemplazará tu borrador guardado en este navegador. Si quieres conservar el actual, expórtalo primero.</p>
        <div className="dialog-actions"><button className="secondary-button" autoFocus onClick={() => blankDialog.current?.close()}>Cancelar</button><button className="export-button" onClick={newDocument}>Crear CV</button></div>
      </div>
    </dialog>
    <dialog ref={help} className="help-dialog" onClick={e => { if (e.target === help.current) help.current?.close() }}>
      <div className="help-body"><div className="help-head"><BookOpen/><h2>Ayuda del editor</h2><button className="icon-button" autoFocus onClick={() => help.current?.close()} aria-label="Cerrar ayuda"><X size={19}/></button></div>
        <h3><PencilLine/> Edita y guarda</h3><p>Reemplaza los datos de ejemplo en cada sección. Los cambios se guardan en este navegador y se reflejan al instante en el documento.</p>
        <h3><ShieldCheck/> Revisa el contenido</h3><p>La revisión ATS comprueba siete criterios de contenido. Utiliza términos de la vacante que describan tu experiencia y comprueba los datos antes de enviar el CV.</p>
        <h3><Download/> Exporta tu CV</h3><p>Usa «Exportar CV» para descargar el texto o abrir la impresión. Para obtener un PDF, elige «Guardar como PDF» y desactiva los encabezados y pies de página del navegador.</p>
      </div>
    </dialog>
  </div>
}
