# 🚀 Inicio Rápido - Solucionar Errores de Environment

## Problema Original
```typescript
// ❌ Esto NO funciona en Next.js
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID
```

## ✅ Solución Aplicada

Ahora el código es compatible con **todas las plataformas**:
- Next.js ✅
- Vite ✅
- Create React App ✅
- Node.js ✅

## Pasos para Configurar (2 minutos)

### 1️⃣ Crear archivo de variables de entorno

```bash
# Para Next.js (tu caso):
Copy-Item .env.example .env.local
```

### 2️⃣ Editar `.env.local` con tus API keys

```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=tu_project_id_aqui
NEXT_PUBLIC_1INCH_API_KEY=tu_api_key_aqui
```

### 3️⃣ Obtener las API Keys

**WalletConnect** (Requerido):
👉 https://cloud.walletconnect.com/

**1inch** (Opcional):
👉 https://portal.1inch.dev/

### 4️⃣ Verificar configuración

```bash
npm run check-env
```

### 5️⃣ Iniciar el proyecto

```bash
npm run dev
```

## 🎯 ¿Qué se Arregló?

✅ Eliminado `import.meta.env` (no compatible con Next.js)
✅ Sistema de detección automática de plataforma
✅ Variables de entorno funcionan en todas las plataformas
✅ Limpiado cache de build (`.next/`)
✅ Documentación completa creada

## 📚 Más Información

- `ENV_SETUP.md` - Guía detallada de configuración
- `CAMBIOS.md` - Lista completa de cambios realizados
- `.env.example` - Template de variables de entorno

## ❓ Solución de Problemas

**Si ves el error "unsupported import.meta.env":**
1. Asegúrate de haber limpiado el cache: `Remove-Item -Recurse -Force .next`
2. Reinicia el servidor de desarrollo
3. Verifica que las variables tengan el prefijo `NEXT_PUBLIC_`

**Si las variables no se cargan:**
1. Ejecuta `npm run check-env` para verificar
2. Revisa que el archivo sea `.env.local` (Next.js)
3. Reinicia el servidor después de cambiar variables

¡Listo! 🎉
