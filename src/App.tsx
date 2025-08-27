import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import Callback from './components/Callback';
import AuthDebugger from './components/AuthDebugger';
import TokenTester from './components/TokenTester';

function App() {
  const { isAuthenticated, isLoading, getAccessTokenSilently, getIdTokenClaims, user } = useAuth0();
  const [tokenExpiry, setTokenExpiry] = useState<number | null>(null);

  // Logs para debugging
  console.log('🔍 App Component - Estado actual:', {
    isAuthenticated,
    isLoading,
    hasUser: !!user,
    userEmail: user?.email,
    tokenExpiry
  });

  // SOLO OBTENER INFORMACIÓN DEL TOKEN - SIN LOGOUT AUTOMÁTICO
  useEffect(() => {
    console.log('🔄 useEffect - Obtención de información del token, isAuthenticated:', isAuthenticated);
    
    if (!isAuthenticated) {
      console.log('❌ useEffect - Usuario no autenticado, saliendo');
      return;
    }

        const getTokenInfo = async () => {
      console.log('🔍 Obteniendo información del token...');
      try {
        // Usar ID token por defecto ya que sabemos que funciona
        const idTokenClaims = await getIdTokenClaims();
        if (!idTokenClaims || !idTokenClaims.__raw) {
          throw new Error('ID token no disponible');
        }
        
        const token = idTokenClaims.__raw;
        console.log('✅ Token obtenido exitosamente (ID token)');
        
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('📋 Payload completo del token:', payload);
        
        const expiryTime = payload.exp * 1000; // Convertir a milisegundos
        const currentTime = Date.now();
        const timeLeft = Math.floor((expiryTime - currentTime) / 1000);
        
        console.log('📊 Información del token:', {
          exp: new Date(expiryTime).toLocaleString(),
          iat: new Date(payload.iat * 1000).toLocaleString(),
          currentTime: new Date(currentTime).toLocaleString(),
          timeLeftSeconds: timeLeft,
          timeLeftMinutes: Math.floor(timeLeft / 60),
          timeLeftHours: Math.floor(timeLeft / 3600),
          isExpired: currentTime >= expiryTime,
          tokenDuration: Math.floor((expiryTime - payload.iat * 1000) / 1000) + ' segundos'
        });
        
        setTokenExpiry(expiryTime);
        console.log('✅ Token info guardada - NO HAY LOGOUT AUTOMÁTICO');
        
      } catch (error) {
        console.error('❌ Error obteniendo token:', error);
        
        const errorObj = error as Error;
        console.log('🔍 Detalles del error en App:', {
          name: errorObj.name,
          message: errorObj.message,
          stack: errorObj.stack
        });
        
        console.log('⚠️ Error obteniendo token, pero NO se hará logout automático');
      }
    };

    // Obtener información inmediatamente
    console.log('🚀 Obtención inmediata de información del token');
    getTokenInfo();

    return () => {
      console.log('🧹 Limpiando useEffect');
    };
  }, [isAuthenticated, getAccessTokenSilently]);

  if (isLoading) {
    console.log('⏳ App Component - Estado de carga activo');
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '1.2em'
      }}>
        Cargando...
      </div>
    );
  }

  console.log('🎯 App Component - Renderizando rutas, isAuthenticated:', isAuthenticated);

  return (
    <Router>
      <AuthDebugger />
      <TokenTester />
      <Routes>
        <Route path="/callback" element={<Callback />} />
        <Route 
          path="/dashboard" 
          element={
            isAuthenticated ? (
              <Dashboard tokenExpiry={tokenExpiry} />
            ) : (
              <Navigate to="/" replace />
            )
          } 
        />
        <Route 
          path="/" 
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Home />
            )
          } 
        />
      </Routes>
    </Router>
  );
}

export default App; 