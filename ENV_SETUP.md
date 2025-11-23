# Configuración de Variables de Entorno

Este proyecto soporta múltiples plataformas y frameworks. Las variables de entorno se detectan automáticamente según la plataforma:

## Plataformas Soportadas

- **Next.js** - Variables con prefijo `NEXT_PUBLIC_`
- **Vite** - Variables con prefijo `VITE_`
- **Create React App** - Variables con prefijo `REACT_APP_`
- **Node.js** - Variables sin prefijo

## Configuración

1. Copia el archivo `.env.example` a `.env.local` (Next.js) o `.env`:

```bash
cp .env.example .env.local
```

2. Configura tus variables de entorno:

### WalletConnect Project ID (Requerido)

Obtén tu Project ID en [WalletConnect Cloud](https://cloud.walletconnect.com/)

**Next.js:**
```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=tu_project_id_aqui
```

**Vite:**
```env
VITE_WALLETCONNECT_PROJECT_ID=tu_project_id_aqui
```

**Create React App:**
```env
REACT_APP_WALLETCONNECT_PROJECT_ID=tu_project_id_aqui
```

### 1inch API Key (Opcional)

Obtén tu API Key en [1inch Developer Portal](https://portal.1inch.dev/)

**Next.js:**
```env
NEXT_PUBLIC_1INCH_API_KEY=tu_api_key_aqui
```

**Vite:**
```env
VITE_1INCH_API_KEY=tu_api_key_aqui
```

**Create React App:**
```env
REACT_APP_1INCH_API_KEY=tu_api_key_aqui
```

## Notas Importantes

- En **Next.js**, las variables con prefijo `NEXT_PUBLIC_` están disponibles en el cliente
- Las variables sin prefijo solo están disponibles en el servidor
- Reinicia el servidor de desarrollo después de cambiar las variables de entorno
- Nunca subas tu archivo `.env.local` o `.env` al repositorio

## Verificación

Para verificar que las variables se están cargando correctamente, puedes revisar los logs de la consola del navegador. El sistema detectará automáticamente qué plataforma estás usando y cargará las variables correspondientes.
