import type { PangolinGuardConfig, PartialPangolinGuardConfig } from './types'
import { guardStyles } from './styles'
import { icons } from './icons'

const MIN_POLL_INTERVAL_MS = 500
const DEFAULT_POLL_INTERVAL_MS = 15000
const DEFAULT_AUTH_POLL_INTERVAL_MS = 2500

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sanitizeUrl(value: string, fallback: string, label: string): string {
  const trimmed = value.trim()
  if (!trimmed) {
    console.warn(`[PangolinGuard] Invalid ${label}: empty value. Falling back to "${fallback}".`)
    return fallback
  }
  if (/^\s*javascript:/i.test(trimmed) || /^\s*data:/i.test(trimmed)) {
    console.warn(`[PangolinGuard] Blocked unsafe ${label} protocol. Falling back to "${fallback}".`)
    return fallback
  }
  return trimmed
}

function validateInterval(value: number | undefined, fallback: number, label: string): number {
  if (value === undefined) return fallback
  if (!Number.isFinite(value) || value < MIN_POLL_INTERVAL_MS) {
    console.warn(
      `[PangolinGuard] Invalid ${label} (${String(value)}). Must be >= ${MIN_POLL_INTERVAL_MS}ms. Falling back to ${fallback}ms.`
    )
    return fallback
  }
  return Math.floor(value)
}

export class PangolinGuard {
  public config: PangolinGuardConfig
  private hostElement: HTMLElement | null = null
  private shadowRoot: ShadowRoot | null = null
  private overlayElement: HTMLElement | null = null
  private btnPrimary: HTMLElement | null = null
  private btnSecondary: HTMLButtonElement | null = null
  private descElement: HTMLElement | null = null
  private iconRefresh: SVGElement | null = null

  private isAuthenticating = false
  private isChecking = false
  private isVisible = false
  private pendingShow = false
  private checkTimer: ReturnType<typeof setInterval> | null = null
  private fastPollTimer: ReturnType<typeof setInterval> | null = null
  private broadcastChannel: BroadcastChannel | null = null
  private domObserver: MutationObserver | null = null

  constructor(options: PartialPangolinGuardConfig = {}) {
    const rawHealthUrl = options.healthUrl ?? '/api/health'
    const rawAuthUrl = options.authUrl ?? '/auth-callback.html'
    const rawLogoUrl = options.logoUrl?.trim()

    this.config = {
      appName:
        options.appName?.trim() ||
        (typeof document !== 'undefined' ? document.title.trim() : '') ||
        'Application',
      subTitle: options.subTitle?.trim() || 'Protected Access // Pangolin SSO',
      description:
        options.description?.trim() ||
        'This application is protected by Pangolin reverse proxy. Sign in with your credentials to unlock access.',
      logoUrl: rawLogoUrl ? sanitizeUrl(rawLogoUrl, '', 'logoUrl') || undefined : undefined,
      loginLabel: options.loginLabel?.trim() || 'Sign in with Pangolin',
      reopenLabel: options.reopenLabel?.trim() || 'Reopen sign-in tab',
      retryLabel: options.retryLabel?.trim() || 'Verify session',
      checkingLabel: options.checkingLabel?.trim() || 'Checking session...',
      footerText: options.footerText?.trim() || 'Protected by Pangolin SSO',
      healthUrl: sanitizeUrl(rawHealthUrl, '/api/health', 'healthUrl'),
      authUrl: sanitizeUrl(rawAuthUrl, '/auth-callback.html', 'authUrl'),
      storageKey: options.storageKey?.trim() || 'pangolin_auth_event',
      broadcastChannel: options.broadcastChannel?.trim() || 'pangolin_auth',
      pollInterval: validateInterval(options.pollInterval, DEFAULT_POLL_INTERVAL_MS, 'pollInterval'),
      authPollInterval: validateInterval(
        options.authPollInterval,
        DEFAULT_AUTH_POLL_INTERVAL_MS,
        'authPollInterval'
      ),
      debug: options.debug ?? false,
      bypassLocalhost: options.bypassLocalhost ?? true,
    }
  }

  public isLocalhost(): boolean {
    if (typeof window === 'undefined') return false
    const h = window.location.hostname
    return (
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === '[::1]' ||
      h === '::1' ||
      h.endsWith('.localhost')
    )
  }

  public log(...args: unknown[]): void {
    if (this.config.debug) {
      console.log('[PangolinGuard]', ...args)
    }
  }

  public init(): void {
    if (this.config.bypassLocalhost && this.isLocalhost()) {
      this.log('Localhost detected: PangolinGuard bypassed in local environment.')
      return
    }

    // Intercept global fetch calls to catch 401/403/CORS redirects from Pangolin
    this.interceptFetch()

    // Register cross-tab & lifecycle listeners
    this.setupListeners()

    // Mount Shadow DOM overlay (immediately if body exists, otherwise on DOMContentLoaded)
    this.mountDOM()

    // Protect host element from SPA hydration removal (React, Next.js)
    this.setupObserver()

    // Perform initial session check
    this.checkAuth()

    // Start periodic session polling
    this.checkTimer = setInterval(() => {
      this.checkAuth()
    }, this.config.pollInterval)
  }

  private interceptFetch(): void {
    if (typeof window === 'undefined' || !window.fetch) return
    const originalFetch = window.fetch.bind(window)
    const self = this

    window.fetch = Object.assign(
      async function (...args: Parameters<typeof fetch>): Promise<Response> {
        try {
          const res = await originalFetch(...args)

          // If the request was redirected to Pangolin SSO
          if (res.redirected) {
            const dest = res.url || ''
            if (
              dest.includes('/auth/') ||
              dest.includes('pangolin') ||
              (dest.startsWith('http') && !dest.includes(window.location.hostname))
            ) {
              self.log('Fetch redirected to Pangolin proxy:', dest)
              self.show()
            }
          } else if (res.status === 401 || res.status === 403) {
            self.log('Fetch blocked with status:', res.status)
            self.show()
          }

          return res
        } catch (err) {
          // Network error (e.g. CORS block caused by a 302 redirect to Pangolin)
          const urlStr =
            typeof args[0] === 'string'
              ? args[0]
              : (args[0] as Request)?.url || ''

          self.log('Fetch failed (possible Pangolin CORS redirect):', urlStr)

          if (urlStr.startsWith('/') || urlStr.includes(window.location.hostname)) {
            self.checkAuth()
          }
          throw err
        }
      },
      { preconnect: originalFetch.preconnect }
    ) as typeof fetch
  }

  private mountDOM(): void {
    if (this.hostElement && this.hostElement.isConnected) return

    if (!document.body) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.mountDOM())
      } else {
        setTimeout(() => this.mountDOM(), 20)
      }
      return
    }

    if (!this.hostElement) {
      this.hostElement = document.createElement('div')
      this.hostElement.setAttribute('id', 'pangolin-guard-root')
      this.shadowRoot = this.hostElement.attachShadow({ mode: 'open' })

      const styleEl = document.createElement('style')
      styleEl.textContent = guardStyles

      const overlay = document.createElement('div')
      overlay.className = 'pg-overlay'
      overlay.setAttribute('role', 'dialog')
      overlay.setAttribute('aria-modal', 'true')
      overlay.setAttribute('aria-labelledby', 'pg-title')

      const safeAppName = escapeHtml(this.config.appName)
      const safeSubTitle = escapeHtml(this.config.subTitle)
      const safeDescription = escapeHtml(this.config.description)
      const safeAuthUrl = escapeHtml(this.config.authUrl)
      const safeLoginLabel = escapeHtml(this.config.loginLabel)
      const safeRetryLabel = escapeHtml(this.config.retryLabel)
      const safeFooterText = escapeHtml(this.config.footerText)

      const brandIcon = this.config.logoUrl
        ? `<img src="${escapeHtml(this.config.logoUrl)}" alt="${safeAppName}" class="pg-logo-img" />`
        : `<div class="pg-icon-wrapper">${icons.shield}</div>`

      overlay.innerHTML = `
        <div class="pg-card">
          ${brandIcon}
          <div class="pg-badge">
            <span class="pg-badge-dot"></span>
            <span>${safeSubTitle}</span>
          </div>
          <h2 id="pg-title" class="pg-title">${safeAppName}</h2>
          <p class="pg-description" id="pg-desc">${safeDescription}</p>
          <div class="pg-actions">
            <a href="${safeAuthUrl}" target="_blank" rel="noopener noreferrer" class="pg-btn pg-btn-primary" id="pg-btn-login">
              ${icons.external}
              <span id="pg-login-text">${safeLoginLabel}</span>
            </a>
            <button type="button" class="pg-btn pg-btn-secondary" id="pg-btn-retry">
              ${icons.refresh}
              <span id="pg-retry-text">${safeRetryLabel}</span>
            </button>
          </div>
          <div class="pg-footer">
            ${icons.lock}
            <span>${safeFooterText}</span>
          </div>
        </div>
      `

      this.shadowRoot.appendChild(styleEl)
      this.shadowRoot.appendChild(overlay)

      this.overlayElement = overlay
      this.btnPrimary = overlay.querySelector('#pg-btn-login')
      this.btnSecondary = overlay.querySelector('#pg-btn-retry') as HTMLButtonElement
      this.descElement = overlay.querySelector('#pg-desc')
      this.iconRefresh = overlay.querySelector('.pg-icon-refresh')

      this.btnPrimary?.addEventListener('click', (e) => this.handleOpenAuth(e))
      this.btnSecondary?.addEventListener('click', () => this.checkAuth())
    }

    if (!this.hostElement.isConnected && document.body) {
      document.body.appendChild(this.hostElement)
    }

    if (this.pendingShow || this.isVisible) {
      this.overlayElement?.classList.add('pg-visible')
    }
  }

  private ensureAttached(): void {
    if (!this.hostElement || !document.body) return
    if (!this.hostElement.isConnected) {
      this.log('Re-attaching hostElement to document.body...')
      document.body.appendChild(this.hostElement)
    }
  }

  private setupObserver(): void {
    try {
      this.domObserver = new MutationObserver(() => {
        if (
          (this.isVisible || this.pendingShow) &&
          this.hostElement &&
          !this.hostElement.isConnected &&
          document.body
        ) {
          this.log('Detected node removal by framework hydration, re-attaching...')
          document.body.appendChild(this.hostElement)
        }
      })
      if (document.body) {
        this.domObserver.observe(document.body, { childList: true })
      } else {
        document.addEventListener('DOMContentLoaded', () => {
          if (document.body && this.domObserver) {
            this.domObserver.observe(document.body, { childList: true })
          }
        })
      }
    } catch {
      /* MutationObserver unavailable */
    }
  }

  private handleOpenAuth(e?: Event): void {
    this.isAuthenticating = true
    const loginText = this.shadowRoot?.querySelector('#pg-login-text')
    if (loginText) {
      loginText.textContent = this.config.reopenLabel
    }

    this.startFastPolling()

    // Fallback if not triggered by native <a> click
    if (!e) {
      try {
        window.open(this.config.authUrl, '_blank')
      } catch {
        window.location.href = this.config.authUrl
      }
    }
  }

  private startFastPolling(): void {
    if (this.fastPollTimer) return
    this.log('Starting fast polling while external auth tab is open...')
    this.fastPollTimer = setInterval(() => {
      this.checkAuth()
    }, this.config.authPollInterval)
  }

  private stopFastPolling(): void {
    if (this.fastPollTimer) {
      clearInterval(this.fastPollTimer)
      this.fastPollTimer = null
    }
  }

  public async checkAuth(): Promise<boolean> {
    if (this.isLocalhost() && this.config.bypassLocalhost) {
      this.hide()
      return true
    }

    if (this.isChecking) return false
    this.isChecking = true
    this.setCheckingUI(true)

    try {
      this.log('Checking auth at:', this.config.healthUrl)
      const res = await fetch(this.config.healthUrl, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      })

      // Redirected by Pangolin reverse proxy to login page
      if (res.redirected) {
        this.log('Healthcheck request redirected (Pangolin redirect)')
        this.show()
        return false
      }

      if (res.status === 401 || res.status === 403) {
        this.log('Healthcheck failed with status:', res.status)
        this.show()
        return false
      }

      // Non-JSON response (e.g. Pangolin HTML login page)
      const contentType = res.headers.get('content-type') || ''
      if (!contentType.includes('application/json')) {
        this.log('Healthcheck returned non-JSON Content-Type:', contentType)
        this.show()
        return false
      }

      const data = await res.json().catch(() => null)
      if (data?.needsAuth || data?.status === 'unauthorized') {
        this.log('Healthcheck payload indicates invalid session:', data)
        this.show()
        return false
      }

      this.log('Valid session confirmed')
      this.hide()
      return true
    } catch (err) {
      // Network error or CORS block caused by external redirect
      this.log('Healthcheck error:', err)
      this.show()
      return false
    } finally {
      this.isChecking = false
      this.setCheckingUI(false)
    }
  }

  private setCheckingUI(checking: boolean): void {
    if (!this.shadowRoot) return

    if (checking) {
      this.iconRefresh?.classList.add('pg-spin')
      if (this.btnSecondary) this.btnSecondary.disabled = true
      const retryText = this.shadowRoot.querySelector('#pg-retry-text')
      if (retryText) retryText.textContent = this.config.checkingLabel
    } else {
      this.iconRefresh?.classList.remove('pg-spin')
      if (this.btnSecondary) this.btnSecondary.disabled = false
      const retryText = this.shadowRoot.querySelector('#pg-retry-text')
      if (retryText) retryText.textContent = this.config.retryLabel
    }
  }

  public show(): void {
    this.isVisible = true
    this.pendingShow = true
    this.mountDOM()
    this.ensureAttached()
    this.overlayElement?.classList.add('pg-visible')
    window.dispatchEvent(new CustomEvent('pangolin:unauthorized'))
    window.dispatchEvent(new CustomEvent('pangolin:auth_required'))
  }

  public hide(): void {
    this.isVisible = false
    this.pendingShow = false
    this.overlayElement?.classList.remove('pg-visible')
    this.stopFastPolling()
    this.isAuthenticating = false
    const loginText = this.shadowRoot?.querySelector('#pg-login-text')
    if (loginText) {
      loginText.textContent = this.config.loginLabel
    }
    window.dispatchEvent(new CustomEvent('pangolin:authorized'))
  }

  private setupListeners(): void {
    // 1. Cross-tab BroadcastChannel
    try {
      this.broadcastChannel = new BroadcastChannel(this.config.broadcastChannel)
      this.broadcastChannel.onmessage = (e) => {
        if (e.data?.type === 'PANGOLIN_AUTH_SUCCESS') {
          this.log('Received BroadcastChannel auth event')
          this.checkAuth()
        }
      }
    } catch {
      /* BroadcastChannel unsupported */
    }

    // 2. window.postMessage from auth popup/tab
    window.addEventListener('message', (e) => {
      if (e.data?.type === 'PANGOLIN_AUTH_SUCCESS') {
        this.log('Received window.postMessage auth event')
        this.checkAuth()
      }
    })

    // 3. localStorage storage event (cross-tab & PWA wake)
    window.addEventListener('storage', (e) => {
      if (e.key === this.config.storageKey) {
        this.log('Received localStorage auth event:', e.key)
        this.checkAuth()
      }
    })

    // 4. PWA visibility resume (app switch / tab focus)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.log('Document became visible, re-checking session...')
        this.checkAuth()
      }
    })

    // 5. Custom event triggerable by host app
    window.addEventListener('pangolin:check_auth', () => {
      this.checkAuth()
    })
  }

  public destroy(): void {
    if (this.checkTimer) clearInterval(this.checkTimer)
    this.stopFastPolling()
    this.domObserver?.disconnect()
    this.domObserver = null
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.close()
      } catch {
        /* ignore */
      }
    }
    this.hostElement?.remove()
    this.hostElement = null
  }
}
