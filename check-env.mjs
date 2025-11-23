#!/usr/bin/env node

// Script para verificar la configuración de variables de entorno
import { validateEnvironment, getAllEnvVariables, detectPlatform } from './bridjet/config/env'

console.log('🔍 Verificando configuración de variables de entorno...\n')

const platform = detectPlatform()
console.log(`📦 Plataforma detectada: ${platform}`)

const validation = validateEnvironment()

if (validation.valid) {
  console.log('✅ Todas las variables de entorno requeridas están configuradas\n')
} else {
  console.log('❌ Faltan variables de entorno requeridas:\n')
  validation.missing.forEach(varName => {
    console.log(`   - ${varName}`)
    
    // Mostrar el nombre correcto según la plataforma
    switch(platform) {
      case 'nextjs':
        console.log(`     → Configurar: NEXT_PUBLIC_${varName}`)
        break
      case 'vite':
        console.log(`     → Configurar: VITE_${varName}`)
        break
      case 'cra':
        console.log(`     → Configurar: REACT_APP_${varName}`)
        break
      default:
        console.log(`     → Configurar: ${varName}`)
    }
  })
  console.log()
}

console.log('📋 Variables de entorno configuradas:')
const envVars = getAllEnvVariables()
Object.entries(envVars).forEach(([key, value]) => {
  if (value) {
    const masked = value.substring(0, 8) + '...' + value.substring(value.length - 4)
    console.log(`   ✓ ${key}: ${masked}`)
  } else {
    console.log(`   ✗ ${key}: no configurada`)
  }
})

console.log('\n📖 Para más información, consulta ENV_SETUP.md')

if (!validation.valid) {
  process.exit(1)
}
