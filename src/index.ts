import { PangolinGuard } from './guard'
import type { PartialPangolinGuardConfig } from './types'

export { PangolinGuard }
export * from './types'

declare global {
  interface Window {
    PangolinGuard: typeof PangolinGuard
    PangolinGuardInstance?: PangolinGuard
    PangolinGuardConfig?: PartialPangolinGuardConfig
    __PANGOLIN_GUARD_DEFAULTS__?: PartialPangolinGuardConfig
  }
}

function parseOptionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  return Number(value)
}

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value === 'boolean') return value
  if (value === 'true') return true
  if (value === 'false') return false
  return undefined
}

function compactConfig(config: PartialPangolinGuardConfig | undefined): PartialPangolinGuardConfig {
  if (!config) return {}
  const result: PartialPangolinGuardConfig = {}
  for (const [key, value] of Object.entries(config)) {
    if (value !== undefined && value !== '') {
      ;(result as Record<string, unknown>)[key] = value
    }
  }
  return result
}

if (typeof window !== 'undefined') {
  window.PangolinGuard = PangolinGuard

  // Resolve configuration from <script data-*> attributes or Next.js __next_s queue
  function resolveConfigFromScript(): PartialPangolinGuardConfig {
    const script =
      (document.currentScript as HTMLScriptElement | null) ||
      document.querySelector('script[data-pangolin-guard]') ||
      document.querySelector('script[src*="pangolin-guard"]')

    let config: PartialPangolinGuardConfig = {}

    if (script && script.dataset) {
      const d = script.dataset
      config = {
        appName: d.appName,
        subTitle: d.subTitle,
        description: d.description,
        logoUrl: d.logoUrl,
        loginLabel: d.loginLabel,
        reopenLabel: d.reopenLabel,
        retryLabel: d.retryLabel,
        checkingLabel: d.checkingLabel,
        footerText: d.footerText,
        healthUrl: d.healthUrl,
        authUrl: d.authUrl,
        storageKey: d.storageKey,
        broadcastChannel: d.broadcastChannel,
        pollInterval: parseOptionalNumber(d.pollInterval),
        authPollInterval: parseOptionalNumber(d.authPollInterval),
        debug: parseOptionalBoolean(d.debug),
        bypassLocalhost: parseOptionalBoolean(d.bypassLocalhost),
      }
    }

    // Support Next.js Script strategy="beforeInteractive" / __next_s
    if (typeof window !== 'undefined' && Array.isArray((window as any).__next_s)) {
      const entry = (window as any).__next_s.find(
        (item: any) =>
          Array.isArray(item) &&
          typeof item[0] === 'string' &&
          item[0].includes('pangolin-guard')
      )
      if (entry && entry[1]) {
        const p = entry[1]
        config = {
          ...config,
          appName: config.appName ?? p['data-app-name'],
          subTitle: config.subTitle ?? p['data-sub-title'],
          description: config.description ?? p['data-description'],
          logoUrl: config.logoUrl ?? p['data-logo-url'],
          loginLabel: config.loginLabel ?? p['data-login-label'],
          reopenLabel: config.reopenLabel ?? p['data-reopen-label'],
          retryLabel: config.retryLabel ?? p['data-retry-label'],
          checkingLabel: config.checkingLabel ?? p['data-checking-label'],
          footerText: config.footerText ?? p['data-footer-text'],
          healthUrl: config.healthUrl ?? p['data-health-url'],
          authUrl: config.authUrl ?? p['data-auth-url'],
          storageKey: config.storageKey ?? p['data-storage-key'],
          broadcastChannel: config.broadcastChannel ?? p['data-broadcast-channel'],
          pollInterval: config.pollInterval ?? parseOptionalNumber(p['data-poll-interval']),
          authPollInterval:
            config.authPollInterval ?? parseOptionalNumber(p['data-auth-poll-interval']),
          debug: config.debug ?? parseOptionalBoolean(p['data-debug']),
          bypassLocalhost:
            config.bypassLocalhost ?? parseOptionalBoolean(p['data-bypass-localhost']),
        }
      }
    }

    return compactConfig(config)
  }

  // Merge order: built-in defaults < server ENV defaults < <script data-*> < window.PangolinGuardConfig
  const envDefaults = compactConfig(window.__PANGOLIN_GUARD_DEFAULTS__)
  const scriptConfig = resolveConfigFromScript()
  const globalConfig = compactConfig(window.PangolinGuardConfig)
  const mergedConfig: PartialPangolinGuardConfig = {
    ...envDefaults,
    ...scriptConfig,
    ...globalConfig,
  }

  const scriptEl =
    (document.currentScript as HTMLScriptElement | null) ||
    document.querySelector('script[data-pangolin-guard]') ||
    document.querySelector('script[src*="pangolin-guard"]')

  const shouldAutoInit = scriptEl?.dataset?.autoInit !== 'false'

  if (shouldAutoInit) {
    const instance = new PangolinGuard(mergedConfig)
    window.PangolinGuardInstance = instance
    instance.init()
  }
}
