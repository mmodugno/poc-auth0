# Auth0 POC - Aplicación de Autenticación

Esta es una aplicación web de prueba que demuestra la integración con Auth0 para autenticación de usuarios.

## Características

- ✅ Página de inicio con mensaje de bienvenida
- ✅ Botón de login que redirige a Auth0 Universal Login
- ✅ Página de dashboard (fondo verde) que muestra el email del usuario autenticado
- ✅ Verificación automática del tiempo restante del token
- ✅ Botón manual para verificar el estado del token
- ✅ Logout automático cuando el token expira
- ✅ Redirección a la página de inicio después del logout

## Configuración

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Auth0

1. Ve a [Auth0 Dashboard](https://manage.auth0.com/)
2. Crea una nueva aplicación o usa una existente
3. Configura la aplicación como **Single Page Application**
4. En la configuración de la aplicación, agrega:
   - **Allowed Callback URLs**: `http://localhost:3000/callback`
   - **Allowed Logout URLs**: `http://localhost:3000`
   - **Allowed Web Origins**: `http://localhost:3000`

### 3. Configurar variables de entorno

1. Copia el archivo de ejemplo:
   ```bash
   cp env.example .env
   ```

2. Edita el archivo `.env` y reemplaza los valores con tus credenciales de Auth0:
   ```env
   VITE_AUTH0_DOMAIN=tu-dominio.auth0.com
   VITE_AUTH0_CLIENT_ID=tu-client-id
   ```

## Ejecutar la aplicación

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## Flujo de la aplicación

1. **Página de inicio** (`/`): Muestra "Bienvenido a la Home" con un botón para iniciar sesión
2. **Login**: Al hacer clic en el botón, se redirige a Auth0 Universal Login
3. **Callback** (`/callback`): Página que maneja el retorno de Auth0 con estados de carga y error
4. **Dashboard** (`/dashboard`): Después del login exitoso, se muestra una página verde con:
   - Email del usuario autenticado
   - Tiempo restante del token
   - Botón para verificar manualmente el token
   - Botón para cerrar sesión
5. **Verificación automática**: El token se verifica cada 30 segundos
6. **Logout automático**: Si el token expira, se cierra la sesión automáticamente

## Tecnologías utilizadas

- React 18
- TypeScript
- Vite
- Auth0 React SDK
- React Router DOM
- CSS inline para estilos

## Estructura del proyecto

```
src/
├── components/
│   ├── Home.tsx          # Página de inicio
│   ├── Dashboard.tsx     # Página del dashboard
│   └── Callback.tsx      # Página de callback de Auth0
├── App.tsx               # Componente principal con rutas
├── main.tsx             # Punto de entrada
├── index.css            # Estilos globales
└── vite-env.d.ts        # Tipos de Vite
```

## Notas importantes

- La aplicación está configurada para desarrollo local (puerto 3000)
- Para producción, actualiza las URLs en Auth0 y las variables de entorno
- El token se verifica automáticamente cada 30 segundos
- No se utiliza audiencia (audience) en la configuración de Auth0 