import React from 'react'
import ReactDOM from 'react-dom/client'
import { Auth0Provider } from '@auth0/auth0-react'
import App from './App.tsx'
import './index.css'

const domain = import.meta.env.VITE_AUTH0_DOMAIN || '';
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID || '';

console.log('🚀 Iniciando aplicación con configuración Auth0:', {
  domain: domain ? 'Configurado' : 'NO CONFIGURADO',
  clientId: clientId ? 'Configurado' : 'NO CONFIGURADO',
  redirectUri: `${window.location.origin}/callback`
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: `${window.location.origin}/callback`
      }}
    >
      <App />
    </Auth0Provider>
  </React.StrictMode>,
) 