import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';

const AuthDebugger = () => {
  const { 
    isAuthenticated, 
    isLoading, 
    error, 
    user, 
    getAccessTokenSilently,
    getIdTokenClaims,
    logout 
  } = useAuth0();
  
  const [tokenInfo, setTokenInfo] = useState<any>(null);

  useEffect(() => {
        const getTokenInfo = async () => {
      if (isAuthenticated) {
        try {
          console.log('🔍 AuthDebugger - Obteniendo información del token...');
          
          // Usar ID token por defecto ya que sabemos que funciona
          const idTokenClaims = await getIdTokenClaims();
          if (!idTokenClaims || !idTokenClaims.__raw) {
            throw new Error('ID token no disponible');
          }
          
          const token = idTokenClaims.__raw;
          const tokenPayload = JSON.parse(atob(token.split('.')[1]));
          
          setTokenInfo({
            accessToken: {
              token: token.substring(0, 50) + '...',
              payload: tokenPayload,
              exp: new Date(tokenPayload.exp * 1000).toLocaleString(),
              iat: new Date(tokenPayload.iat * 1000).toLocaleString(),
              timeLeft: Math.floor((tokenPayload.exp * 1000 - Date.now()) / 1000) + ' segundos'
            }
          });
          
          console.log('✅ AuthDebugger - Información del token obtenida:', {
            token: tokenPayload
          });
          
        } catch (error) {
          console.error('❌ AuthDebugger - Error obteniendo token:', error);
          setTokenInfo({ error: error instanceof Error ? error.message : 'Error desconocido' });
        }
      }
    };

    getTokenInfo();
  }, [isAuthenticated, getIdTokenClaims]);

  const handleForceLogout = () => {
    console.log('🚪 AuthDebugger - Forzando logout...');
    logout({ logoutParams: { returnTo: window.location.origin } });
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      width: '400px',
      maxHeight: '80vh',
      backgroundColor: '#f8f9fa',
      border: '2px solid #007bff',
      borderRadius: '8px',
      padding: '15px',
      fontSize: '12px',
      overflowY: 'auto',
      zIndex: 1000,
      fontFamily: 'monospace'
    }}>
      <h3 style={{ margin: '0 0 10px 0', color: '#007bff' }}>🔍 Auth0 Debugger</h3>
      
      <div style={{ marginBottom: '10px' }}>
        <strong>Estado:</strong>
        <div>✅ Autenticado: {isAuthenticated ? 'Sí' : 'No'}</div>
        <div>⏳ Cargando: {isLoading ? 'Sí' : 'No'}</div>
        <div>❌ Error: {error ? error.message : 'No'}</div>
      </div>

      <div style={{ marginBottom: '10px' }}>
        <strong>Usuario:</strong>
        <div>📧 Email: {user?.email}</div>
        <div>👤 Nombre: {user?.name}</div>
        <div>🆔 ID: {user?.sub}</div>
      </div>

      {tokenInfo && (
        <div style={{ marginBottom: '10px' }}>
          <strong>Access Token:</strong>
          <div>⏰ Expira: {tokenInfo.accessToken?.exp}</div>
          <div>🕐 Creado: {tokenInfo.accessToken?.iat}</div>
          <div>⏱️ Tiempo restante: {tokenInfo.accessToken?.timeLeft}</div>
          <div>📊 Duración total: {tokenInfo.accessToken?.payload ? 
            Math.floor((tokenInfo.accessToken.payload.exp - tokenInfo.accessToken.payload.iat) / 60) + ' min' : 
            'N/A'
          }</div>
          <div>🔑 Token: {tokenInfo.accessToken?.token}</div>
        </div>
      )}

      {tokenInfo?.error && (
        <div style={{ marginBottom: '10px', color: 'red' }}>
          <strong>Error:</strong> {tokenInfo.error}
        </div>
      )}

      <button 
        onClick={handleForceLogout}
        style={{
          padding: '5px 10px',
          backgroundColor: '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '11px'
        }}
      >
        🚪 Force Logout
      </button>
    </div>
  );
};

export default AuthDebugger; 