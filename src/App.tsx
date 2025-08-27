import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import Callback from './components/Callback';
import AuthDebugger from './components/AuthDebugger';
import TokenTester from './components/TokenTester';

function App() {
  const { isAuthenticated, isLoading, getAccessTokenSilently, getIdTokenClaims, logout, user } = useAuth0();
  const [tokenExpiry, setTokenExpiry] = useState<number | null>(null);

  // Logs para debugging
  console.log('🔍 App Component - Estado actual:', {
    isAuthenticated,
    isLoading,
    hasUser: !!user,
    userEmail: user?.email,
    tokenExpiry
  });

    // VERIFICACIÓN AUTOMÁTICA DEL TOKEN CON LOGOUT CUANDO EXPIRE
  useEffect(() => {
    console.log('🔄 useEffect - Verificación automática del token, isAuthenticated:', isAuthenticated);
    
    if (!isAuthenticated) {
      console.log('❌ useEffect - Usuario no autenticado, saliendo');
      return;
    }

    const checkTokenExpiry = async () => {
      console.log('🔍 Verificando expiración del token...');
      try {
        // Usar ID token por defecto ya que sabemos que funciona
        const idTokenClaims = await getIdTokenClaims();
        if (!idTokenClaims || !idTokenClaims.__raw) {
          throw new Error('ID token no disponible');
        }
        
        const token = idTokenClaims.__raw;
        const payload = JSON.parse(atob(token.split('.')[1]));
        
        const expiryTime = payload.exp * 1000; // Convertir a milisegundos
        const currentTime = Date.now();
        const timeLeft = Math.floor((expiryTime - currentTime) / 1000);
        
        console.log('📊 Verificación del token:', {
          exp: new Date(expiryTime).toLocaleString(),
          currentTime: new Date(currentTime).toLocaleString(),
          timeLeftSeconds: timeLeft,
          timeLeftMinutes: Math.floor(timeLeft / 60),
          isExpired: currentTime >= expiryTime
        });
        
        setTokenExpiry(expiryTime);
        
        // Si el token ha expirado, hacer logout automático
        if (currentTime >= expiryTime) {
          console.log('⏰ Token expirado, ejecutando logout automático...');
          logout({ logoutParams: { returnTo: window.location.origin } });
        } else {
          console.log('✅ Token válido, tiempo restante:', timeLeft, 'segundos');
        }
        
      } catch (error) {
        console.error('❌ Error verificando token:', error);
        console.log('🚪 Error verificando token, ejecutando logout automático...');
        logout({ logoutParams: { returnTo: window.location.origin } });
      }
    };

    // Verificar inmediatamente
    console.log('🚀 Verificación inmediata del token');
    checkTokenExpiry();
    
    // Configurar verificación cada 30 segundos
    const interval = setInterval(checkTokenExpiry, 30000);
    console.log('⏱️ Verificación automática configurada cada 30 segundos');

    return () => {
      console.log('🧹 Limpiando verificación automática');
      clearInterval(interval);
    };
  }, [isAuthenticated, getIdTokenClaims, logout]);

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