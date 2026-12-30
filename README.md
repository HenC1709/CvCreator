# Folio · Editor de currículum
 
Editor de CV que funciona en el navegador, con vista previa en tiempo real, dos plantillas y una revisión orientada a sistemas ATS. Tus datos se guardan en tu propio navegador.
 
## ✨ Funciones
 
- **Editor por secciones:** información personal, perfil profesional, experiencia, educación y habilidades.
- **Vista previa en vivo** en formato A4, con zoom.
- **Dos plantillas** (Moderna y Clásica) y cinco colores de acento.
- **Revisión ATS:** puntuación de 0 a 100 basada en siete criterios de contenido.
- **Palabras clave:** compara los términos de una vacante con el contenido de tu CV.
- **Exportación** a PDF (desde el diálogo de impresión) o a texto plano (`.txt`).
- **Guardado local** automático.
- **Diseño adaptable** a escritorio y móvil.
 
## 🛠️ Tecnologías
 
- React 19
- TypeScript
- Vite 7
- Lucide (iconos)
- CSS
 
## 🚀 Cómo ejecutarlo
 
Necesitas [Node.js](https://nodejs.org/) 20.19 o superior en la rama 20, o 22.12 en adelante.
 
```powershell
git clone https://github.com/HenC1709/CvCreator.git
cd CvCreator
npm install
npm run dev
```
 
Abre la dirección que muestra la terminal (normalmente `http://localhost:5173`).
 
### Otros comandos
 
| Comando | Qué hace |
|---|---|
| `npm run build` | Revisa los tipos y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión generada |
 
## 📄 Exportar a PDF
 
1. Pulsa **Exportar CV** → **Guardar como PDF**.
2. En el diálogo de impresión elige **Guardar como PDF**.
3. Desactiva los encabezados y pies de página del navegador.
 
## 🔒 Privacidad
 
El CV y los términos de la vacante se guardan en `localStorage`. La aplicación no los envía a ningún servidor.
 
Ten en cuenta que:
 
- Si borras los datos del navegador, se pierde el borrador.
- **Nuevo CV** reemplaza el borrador guardado.
- En un equipo compartido, otras personas que usen el mismo perfil del navegador pueden ver tus datos.
 
## 📊 Sobre la revisión ATS
 
La puntuación es una guía sobre lo completo que está el contenido. No garantiza superar los filtros de una empresa, ya que cada una aplica los suyos.
 
## 📁 Estructura
 
```text
src/
├── App.tsx            # Navegación, diseño, revisión y exportación
├── Editor.tsx         # Formularios del CV
├── Preview.tsx        # Vista previa, impresión y exportación TXT
├── KeywordReview.tsx  # Comparación de palabras clave
├── model.ts           # Tipos, validación, guardado y puntuación
├── BannerArt.tsx      # Ilustración del encabezado
└── main.tsx           # Punto de entrada
```
 
