import { snippets } from './snippets.js'
import { buildCardScene, buildGlobeScene } from './threeScenes.js'

function qs(sel, root = document) {
  return root.querySelector(sel)
}

function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel))
}

function setupNavScroll() {
  const nav = document.getElementById('nav')
  if (!nav) return
  const onScroll = () => {
    if (window.scrollY > 20) nav.classList.add('is-scrolled')
    else nav.classList.remove('is-scrolled')
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}

function setupReveal() {
  const revealEls = qsa('.section__head, .card, .plan, .bdg, .metric, .api__features div, .code, .global__visual, .hero__content, .cta__inner')
  if (!revealEls.length) return
  revealEls.forEach((el) => el.classList.add('reveal'))
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible')
          io.unobserve(e.target)
        }
      })
    },
    { threshold: 0.12 }
  )
  revealEls.forEach((el) => io.observe(el))
}

function setupCounters() {
  const counters = qsa('[data-count]')
  if (!counters.length) return
  const counterIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        const el = e.target
        const target = parseInt(el.dataset.count, 10)
        let current = 0
        const duration = 1400
        const start = performance.now()
        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - t, 3)
          current = Math.round(target * eased)
          el.textContent = current.toLocaleString('es-ES')
          if (t < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
        counterIO.unobserve(el)
      })
    },
    { threshold: 0.4 }
  )
  counters.forEach((c) => counterIO.observe(c))
}

function setupSpotlight() {
  qsa('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    })
  })
}

function setupTilt() {
  qsa('[data-tilt]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      el.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`
    })
    el.addEventListener('pointerleave', () => {
      el.style.transform = ''
    })
  })
}

function setupCodeTabs() {
  const codeBlock = document.getElementById('codeBlock')
  if (!codeBlock) return
  const tabs = qsa('.code__tab')
  if (!tabs.length) return
  const setLang = (lang) => {
    if (snippets[lang]) codeBlock.innerHTML = `<code>${snippets[lang]}</code>`
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.lang === lang))
  }
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => setLang(tab.dataset.lang))
  })
  setLang('node')
}

function setupMobileNav() {
  const navToggle = document.getElementById('navToggle')
  const navLinks = qs('.nav__links')
  if (!navToggle || !navLinks) return
  navToggle.addEventListener('click', () => {
    const open = navLinks.style.display === 'flex'
    if (open) {
      navLinks.style.display = ''
      return
    }
    navLinks.style.display = 'flex'
    navLinks.style.position = 'absolute'
    navLinks.style.top = '70px'
    navLinks.style.left = '16px'
    navLinks.style.right = '16px'
    navLinks.style.flexDirection = 'column'
    navLinks.style.padding = '20px'
    navLinks.style.background = 'rgba(10,10,35,0.95)'
    navLinks.style.border = '1px solid rgba(255,255,255,0.14)'
    navLinks.style.borderRadius = '20px'
    navLinks.style.backdropFilter = 'blur(20px)'
  })
  qsa('a', navLinks).forEach((a) => a.addEventListener('click', () => { navLinks.style.display = '' }))
}

function setupCookieBanner() {
  const banner = document.getElementById('cookieBanner')
  if (!banner) return
  const KEY = 'payboom_cookies_v1'
  let stored = null
  try { stored = localStorage.getItem(KEY) } catch {}
  if (!stored) banner.hidden = false
  const persist = (val) => {
    try { localStorage.setItem(KEY, val) } catch {}
    banner.hidden = true
  }
  qs('#cookieAccept')?.addEventListener('click', () => persist('accepted'))
  qs('#cookieReject')?.addEventListener('click', () => persist('rejected'))
}

function setupContactForm() {
  const form = document.getElementById('contactForm')
  if (!form) return
  const status = document.getElementById('cfStatus')
  const RECAPTCHA_SITE_KEY = '6LeMPdksAAAAAOae8l_wKkJ3v6SUVlsPwgVUNCxn'
  let recaptchaReady = false

  const loadReCaptcha = () => {
    if (!RECAPTCHA_SITE_KEY) return Promise.resolve(null)
    if (recaptchaReady) return Promise.resolve(true)
    return new Promise((resolve) => {
      const s = document.createElement('script')
      s.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`
      s.async = true
      s.defer = true
      s.onload = () => {
        setTimeout(() => {
          if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
            recaptchaReady = true
            resolve(true)
          } else {
            resolve(null)
          }
        }, 50)
      }
      s.onerror = () => resolve(null)
      document.head.appendChild(s)
      const start = Date.now()
      const poll = () => {
        if (recaptchaReady) return
        if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
          recaptchaReady = true
          resolve(true)
          return
        }
        if (Date.now() - start > 6000) {
          resolve(null)
          return
        }
        setTimeout(poll, 120)
      }
      poll()
    })
  }

  const getRecaptchaToken = (action = 'contact_form') => {
    if (!recaptchaReady || !window.grecaptcha) return Promise.resolve(null)
    return new Promise((resolve) => {
      let finished = false
      try {
        window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action }).then((token) => {
          finished = true
          resolve(token || null)
        }).catch(() => {
          finished = true
          resolve(null)
        })
      } catch {
        resolve(null)
        return
      }
      setTimeout(() => { if (!finished) resolve(null) }, 10000)
    })
  }

  window.__pb_loadReCaptcha = loadReCaptcha
  window.__pb_getRecaptchaToken = getRecaptchaToken

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        loadReCaptcha().catch(() => null)
        io.disconnect()
      }
    })
  }, { threshold: 0.12 })
  io.observe(form)

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (!form.reportValidity()) return

    form.classList.add('is-loading')
    if (status) {
      status.className = 'cf-status'
      status.textContent = 'Enviando…'
    }

    const data = new FormData(form)
    const sanitize = (v, max) => (v || '').toString().trim().slice(0, max)
    const payload = {
      _subject: 'NUEVO LEAD POTENCIAL',
      _cc: 'sandro.haro@payboom.io',
      _template: 'table',
      Nombre: sanitize(data.get('nombre'), 100),
      Correo: sanitize(data.get('correo'), 254),
      Telefono: sanitize(data.get('telefono'), 32),
      Mensaje: sanitize(data.get('mensaje'), 2000),
    }

    try {
      const recToken = await getRecaptchaToken().catch(() => null)
      if (recToken) payload['g-recaptcha-response'] = recToken
    } catch {}

    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 10000)
      const res = await fetch('/server/lead.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      }).finally(() => clearTimeout(timeout))

      if (!res.ok) throw new Error(`http ${res.status}`)
      const json = await res.json().catch(() => ({}))
      if (json && (json.success === 'true' || json.success === true || json.ok === true)) {
        if (status) {
          status.className = 'cf-status is-ok'
          status.textContent = '¡Mensaje enviado! Te contactamos en menos de 24 h.'
        }
        form.reset()
      } else {
        if (status) {
          status.className = 'cf-status is-ok'
          status.textContent = '¡Mensaje enviado! Te contactamos pronto.'
        }
        form.reset()
      }
    } catch (err) {
      if (status) {
        status.className = 'cf-status is-err'
        status.textContent = err?.name === 'AbortError'
          ? 'La solicitud tardó demasiado. Inténtalo de nuevo.'
          : 'No se pudo enviar. Inténtalo de nuevo o escríbenos a comercial@payboom.io'
      }
    } finally {
      form.classList.remove('is-loading')
    }
  })
}

function setupLazy3D() {
  const card = document.getElementById('cardCanvas')
  const globe = document.getElementById('globeCanvas')
  if (!card && !globe) return
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return
      if (e.target.id === 'cardCanvas') {
        buildCardScene()
        obs.unobserve(e.target)
      }
      if (e.target.id === 'globeCanvas') {
        buildGlobeScene()
        obs.unobserve(e.target)
      }
    })
  }, { threshold: 0.12 })
  if (card) obs.observe(card)
  if (globe) obs.observe(globe)
}

export function initSite() {
  if (window.__pb_site_inited) return
  window.__pb_site_inited = true
  setupNavScroll()
  setupReveal()
  setupCounters()
  setupSpotlight()
  setupTilt()
  setupCodeTabs()
  setupMobileNav()
  setupCookieBanner()
  setupContactForm()
  setupLazy3D()
}

