export interface PangolinGuardConfig {
  appName: string
  subTitle: string
  description: string
  logoUrl?: string
  loginLabel: string
  reopenLabel: string
  retryLabel: string
  checkingLabel: string
  footerText: string
  healthUrl: string
  authUrl: string
  storageKey: string
  broadcastChannel: string
  pollInterval: number
  authPollInterval: number
  debug: boolean
  bypassLocalhost: boolean
}

export type PartialPangolinGuardConfig = Partial<PangolinGuardConfig>
