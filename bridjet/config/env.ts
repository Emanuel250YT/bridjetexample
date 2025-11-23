// Tipos para las variables de entorno
export interface EnvironmentVariables {
  WALLETCONNECT_PROJECT_ID?: string
  '1INCH_API_KEY'?: string
}

/**
 * Helper para obtener variables de entorno de manera compatible con todas las plataformas
 * Soporta: Next.js, Vite, Create React App, y Node.js
 */
export function getEnvVariable(name: keyof EnvironmentVariables): string | undefined {
  // Next.js (client-side con NEXT_PUBLIC_)
  if (typeof process !== 'undefined' && process.env) {
    const nextPublicVar = process.env[`NEXT_PUBLIC_${name}`]
    if (nextPublicVar) return nextPublicVar
  }
  
  // Vite (import.meta.env)
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    const viteVar = (import.meta as any).env[`VITE_${name}`]
    if (viteVar) return viteVar
  }
  
  // CRA (process.env.REACT_APP_)
  if (typeof process !== 'undefined' && process.env) {
    const craVar = process.env[`REACT_APP_${name}`]
    if (craVar) return craVar
  }
  
  // Fallback a variables sin prefijo (Node.js)
  if (typeof process !== 'undefined' && process.env) {
    return process.env[name]
  }
  
  return undefined
}

/**
 * Detecta la plataforma actual
 */
export function detectPlatform(): 'nextjs' | 'vite' | 'cra' | 'nodejs' | 'unknown' {
  // Next.js
  if (typeof process !== 'undefined' && process.env.NEXT_RUNTIME) {
    return 'nextjs'
  }
  
  // Vite
  if (typeof import.meta !== 'undefined' && (import.meta as any).env?.MODE) {
    return 'vite'
  }
  
  // CRA
  if (typeof process !== 'undefined' && process.env.REACT_APP_) {
    return 'cra'
  }
  
  // Node.js
  if (typeof process !== 'undefined' && !process.env.NEXT_RUNTIME) {
    return 'nodejs'
  }
  
  return 'unknown'
}

/**
 * Obtiene todas las variables de entorno configuradas
 */
export function getAllEnvVariables(): Partial<EnvironmentVariables> {
  return {
    WALLETCONNECT_PROJECT_ID: getEnvVariable('WALLETCONNECT_PROJECT_ID'),
    '1INCH_API_KEY': getEnvVariable('1INCH_API_KEY'),
  }
}

/**
 * Valida que las variables de entorno requeridas estén configuradas
 */
export function validateEnvironment(): { 
  valid: boolean
  missing: string[]
  platform: string
} {
  const missing: string[] = []
  const platform = detectPlatform()
  
  // WalletConnect Project ID es requerido
  if (!getEnvVariable('WALLETCONNECT_PROJECT_ID')) {
    missing.push('WALLETCONNECT_PROJECT_ID')
  }
  
  return {
    valid: missing.length === 0,
    missing,
    platform,
  }
}
