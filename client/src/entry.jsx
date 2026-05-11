import React from 'react'
import ReactDOM from 'react-dom/client'
import { IndexPage } from './pages/IndexPage.jsx'
import { TarjetasPage } from './pages/TarjetasPage.jsx'
import { PagosInternacionalesPage } from './pages/PagosInternacionalesPage.jsx'
import { AntifraudePage } from './pages/AntifraudePage.jsx'
import { PrivacidadPage } from './pages/PrivacidadPage.jsx'
import { TerminosPage } from './pages/TerminosPage.jsx'
import { CookiesPage } from './pages/CookiesPage.jsx'
import { LicenciasPage } from './pages/LicenciasPage.jsx'
import { initSite } from './site/initSite.js'

const rootEl = document.getElementById('root')

const pages = {
  index: IndexPage,
  tarjetas: TarjetasPage,
  'pagos-internacionales': PagosInternacionalesPage,
  antifraude: AntifraudePage,
  privacidad: PrivacidadPage,
  terminos: TerminosPage,
  cookies: CookiesPage,
  licencias: LicenciasPage,
}

const pageKey = rootEl?.dataset?.page || 'index'
const Page = pages[pageKey] || IndexPage

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>
)

queueMicrotask(() => {
  try { initSite() } catch {}
})
