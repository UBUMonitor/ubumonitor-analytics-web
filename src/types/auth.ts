export interface SiteInfo {
  siteName: string
  siteVersion?: string
  siteUrl: string
  typeOfLogin: TypeOfLogin
  launchUrl?: string
  enableMobileWebService?: boolean
  enableWebServices?: boolean
  maintenanceEnabled?: boolean
  maintenanceMessage?: string
}

export type TypeOfLogin = "APP" | "BROWSER" | "EMBEDDED" | "UNKNOWN"
