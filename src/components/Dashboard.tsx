import { useAuth0 } from '@auth0/auth0-react';

interface DashboardProps {
  tokenExpiry: number | null;
}

const Dashboard = ({ tokenExpiry }: DashboardProps) => {
  const { user, logout, getAccessTokenSilently, getIdTokenClaims, isAuthenticated } = useAuth0();

  // Logs para debugging
  console.log('🎯 Dashboard Component - Renderizando:', {
    isAuthenticated,
    hasUser: !!user,
    userEmail: user?.email,
    tokenExpiry: tokenExpiry ? new Date(tokenExpiry).toLocaleString() : 'No disponible'
  });

  const handleLogout = () => {
    logout({ logoutParams: { returnTo: window.location.origin } });
  };

  const checkTokenExpiry = async () => {
    try {
      console.log('🔍 Verificando token manualmente...');
      
      // Usar ID token por defecto ya que sabemos que funciona
      let token;
      let tokenType = 'id';
      
      try {
        const idTokenClaims = await getIdTokenClaims();
        if (idTokenClaims && idTokenClaims.__raw) {
          token = idTokenClaims.__raw;
          console.log('✅ Token obtenido con ID token');
        } else {
          throw new Error('ID token no disponible');
        }
      } catch (idError) {
        console.log('❌ Error con ID token:', idError);
        console.log('🔄 Intentando con access token como fallback...');
        
        try {
          token = await getAccessTokenSilently();
          tokenType = 'access';
          console.log('✅ Token obtenido con getAccessTokenSilently (fallback)');
        } catch (silentError) {
          console.log('❌ Error con getAccessTokenSilently:', silentError);
          throw new Error('No se pudo obtener ningún token válido');
        }
      }
      
      // Validar que el token existe y tiene el formato correcto
      if (!token || typeof token !== 'string') {
        throw new Error('Token no válido o vacío');
      }
      
      console.log('🔑 Token obtenido:', token.substring(0, 50) + '...', `(Tipo: ${tokenType})`);
      
      // Verificar si es realmente un JWT
      const isJWT = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/.test(token);
      console.log('🔍 ¿Es un JWT válido?', isJWT);
      
      if (!isJWT) {
        console.error('❌ No es un JWT válido. Contenido completo:', token);
        throw new Error('El token obtenido no es un JWT válido');
      }
      
      // Validar que el token tiene la estructura JWT correcta (3 partes separadas por puntos)
      const tokenParts = token.split('.');
      console.log('🔍 Análisis del token:', {
        tokenLength: token.length,
        tokenType: typeof token,
        tokenStartsWith: token.substring(0, 10),
        tokenEndsWith: token.substring(token.length - 10),
        partsCount: tokenParts.length,
        parts: tokenParts.map((part, index) => ({
          index,
          length: part.length,
          content: part.substring(0, 20) + '...'
        }))
      });
      
      if (tokenParts.length !== 3) {
        console.error('❌ Token malformado. Contenido completo:', token);
        throw new Error(`Token JWT malformado - tiene ${tokenParts.length} partes en lugar de 3`);
      }
      
      // Decodificar y validar el payload - usando el método simple que funciona
      let payload;
      try {
        const decodedPayload = atob(tokenParts[1]);
        console.log('📋 Payload decodificado:', decodedPayload);
        payload = JSON.parse(decodedPayload);
        console.log('✅ Payload parseado correctamente:', payload);
      } catch (parseError) {
        console.error('❌ Error parseando payload:', parseError);
        throw new Error('Error al decodificar el payload del token');
      }
      
      // Validar que el payload tiene las propiedades necesarias
      if (!payload.exp || !payload.iat) {
        throw new Error('Payload del token no contiene información de expiración');
      }
      
      const expiryTime = payload.exp * 1000;
      const currentTime = Date.now();
      const timeLeft = expiryTime - currentTime;
      
      console.log('📊 Verificación manual del token:', {
        exp: new Date(expiryTime).toLocaleString(),
        iat: new Date(payload.iat * 1000).toLocaleString(),
        currentTime: new Date(currentTime).toLocaleString(),
        timeLeftSeconds: Math.floor(timeLeft / 1000),
        timeLeftMinutes: Math.floor(timeLeft / 60000),
        timeLeftHours: Math.floor(timeLeft / 3600000),
        isExpired: timeLeft <= 0
      });
      
      if (timeLeft <= 0) {
        alert('El token ha expirado. Serás redirigido a la página de inicio.');
        console.log('⏰ Token expirado detectado, ejecutando logout automático...');
        logout({ logoutParams: { returnTo: window.location.origin } });
      } else {
        const minutesLeft = Math.floor(timeLeft / 60000);
        const secondsLeft = Math.floor((timeLeft % 60000) / 1000);
        const hoursLeft = Math.floor(timeLeft / 3600000);
        
        let message = `Tiempo restante del token: `;
        if (hoursLeft > 0) {
          message += `${hoursLeft} horas, `;
        }
        message += `${minutesLeft} minutos y ${secondsLeft} segundos`;
        
        // Mostrar advertencia si quedan menos de 5 minutos
        if (timeLeft < 300000) { // 5 minutos en milisegundos
          message += '\n\n⚠️ ADVERTENCIA: El token expirará pronto.';
        }
        
        alert(message);
        console.log('✅ Token válido:', message);
      }
    } catch (error) {
      console.error('❌ Error checking token:', error);
      
      const errorObj = error as Error;
      console.log('🔍 Detalles del error:', {
        name: errorObj.name,
        message: errorObj.message,
        stack: errorObj.stack
      });
      
      let errorMessage = 'Error al verificar el token. ';
      if (errorObj.message.includes('Token no válido')) {
        errorMessage += 'El token no es válido.';
      } else if (errorObj.message.includes('malformado')) {
        errorMessage += 'El token tiene un formato incorrecto.';
      } else if (errorObj.message.includes('decodificar')) {
        errorMessage += 'No se pudo decodificar el token.';
      } else if (errorObj.message.includes('expiración')) {
        errorMessage += 'El token no contiene información de expiración.';
      } else {
        errorMessage += 'Revisa la consola para más detalles.';
      }
      
      alert(errorMessage);
      console.log('⚠️ Error verificando token, ejecutando logout automático...');
      logout({ logoutParams: { returnTo: window.location.origin } });
    }
  };

  const formatExpiryTime = () => {
    if (!tokenExpiry) return 'No disponible';
    
    const currentTime = Date.now();
    const timeLeft = tokenExpiry - currentTime;
    
    if (timeLeft <= 0) return 'Expirado';
    
    const minutesLeft = Math.floor(timeLeft / 60000);
    const secondsLeft = Math.floor((timeLeft % 60000) / 1000);
    
    return `${minutesLeft}:${secondsLeft.toString().padStart(2, '0')}`;
  };

  const getExpiryWarning = () => {
    if (!tokenExpiry) return null;
    
    const currentTime = Date.now();
    const timeLeft = tokenExpiry - currentTime;
    
    if (timeLeft <= 0) {
      return {
        type: 'expired',
        message: 'Token expirado - Serás redirigido automáticamente',
        color: '#dc3545'
      };
    } else if (timeLeft < 300000) { // 5 minutos
      return {
        type: 'warning',
        message: `⚠️ Token expirará en ${Math.floor(timeLeft / 60000)} minutos`,
        color: '#ffc107'
      };
    } else if (timeLeft < 600000) { // 10 minutos
      return {
        type: 'info',
        message: `ℹ️ Token expirará en ${Math.floor(timeLeft / 60000)} minutos`,
        color: '#17a2b8'
      };
    }
    
    return null;
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      backgroundColor: '#d4edda',
      color: '#155724'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        textAlign: 'center',
        maxWidth: '500px',
        width: '100%'
      }}>
        <h1 style={{ 
          fontSize: '2.2em', 
          marginBottom: '20px',
          color: '#28a745'
        }}>
          ¡Bienvenido!
        </h1>
        
        <div style={{
          marginBottom: '30px',
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #dee2e6'
        }}>
          <h3 style={{ marginBottom: '10px', color: '#495057' }}>
            Información del Usuario:
          </h3>
          <p style={{ 
            fontSize: '1.1em', 
            margin: '5px 0',
            color: '#6c757d'
          }}>
            <strong>Email:</strong> {user?.email}
          </p>
          <p style={{ 
            fontSize: '1.1em', 
            margin: '5px 0',
            color: '#6c757d'
          }}>
            <strong>Nombre:</strong> {user?.name}
          </p>
        </div>

        <div style={{
          marginBottom: '30px',
          padding: '20px',
          backgroundColor: '#e7f3ff',
          borderRadius: '8px',
          border: '1px solid #b3d9ff'
        }}>
          <h3 style={{ marginBottom: '10px', color: '#004085' }}>
            Estado del Token:
          </h3>
          <p style={{ 
            fontSize: '1.1em', 
            margin: '5px 0',
            color: '#004085'
          }}>
            <strong>Tiempo restante:</strong> {formatExpiryTime()}
          </p>
          <p style={{ 
            fontSize: '0.9em', 
            margin: '5px 0',
            color: '#666'
          }}>
            <strong>Duración total del token:</strong> {tokenExpiry ? 
              Math.floor((tokenExpiry - Date.now()) / 1000 / 60) + ' minutos' : 
              'No disponible'
            }
          </p>
        </div>

        {getExpiryWarning() && (
          <div style={{
            marginBottom: '30px',
            padding: '15px',
            backgroundColor: getExpiryWarning()?.color + '20',
            borderRadius: '8px',
            border: `2px solid ${getExpiryWarning()?.color}`,
            textAlign: 'center'
          }}>
            <p style={{ 
              fontSize: '1em', 
              margin: '0',
              color: getExpiryWarning()?.color,
              fontWeight: 'bold'
            }}>
              {getExpiryWarning()?.message}
            </p>
          </div>
        )}
        
        <div style={{
          display: 'flex',
          gap: '15px',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <button 
            onClick={checkTokenExpiry}
            style={{
              fontSize: '1em',
              padding: '10px 20px',
              backgroundColor: '#17a2b8',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
            onMouseOver={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#138496'
            }
            onMouseOut={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#17a2b8'
            }
          >
            Verificar Token
          </button>
          
          <button 
            onClick={() => {
              console.log('🔍 Información detallada del token solicitada');
              checkTokenExpiry();
            }}
            style={{
              fontSize: '1em',
              padding: '10px 20px',
              backgroundColor: '#6f42c1',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
            onMouseOver={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#5a32a3'
            }
            onMouseOut={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#6f42c1'
            }
          >
            Info Detallada
          </button>
          
          <button 
            onClick={async () => {
              console.log('🔍 Probando ID token...');
              try {
                const idTokenClaims = await getIdTokenClaims();
                console.log('📋 ID Token Claims:', idTokenClaims);
                if (idTokenClaims && idTokenClaims.__raw) {
                  console.log('🔑 ID Token Raw:', idTokenClaims.__raw);
                  alert('ID Token disponible. Revisa la consola para detalles.');
                } else {
                  alert('ID Token no disponible');
                }
              } catch (error) {
                console.error('❌ Error obteniendo ID token:', error);
                alert('Error obteniendo ID token');
              }
            }}
            style={{
              fontSize: '1em',
              padding: '10px 20px',
              backgroundColor: '#fd7e14',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
            onMouseOver={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#e8690b'
            }
            onMouseOut={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#fd7e14'
            }
          >
            Probar ID Token
          </button>
          
          <button 
            onClick={() => {
              console.log('🧪 Probando token específico...');
              const testToken = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IlUwOWNMQXhhUGZ5RjFPeVJ6TWJDciJ9.eyJodHRwczovL3VhbGEtc21lLmNvbS9lbWFpbCI6Im90cm9lbWFpbEBnbWFpbC5jb20iLCJuaWNrbmFtZSI6Im90cm9lbWFpbCIsIm5hbWUiOiJvdHJvZW1haWxAZ21haWwuY29tIiwicGljdHVyZSI6Imh0dHBzOi8vcy5ncmF2YXRhci5jb20vYXZhdGFyLzkxM2YwMmVlYzI5N2M4YWYyN2RkM2Y3YjZhYmU1MTJlP3M9NDgwJnI9cGcmZD1odHRwcyUzQSUyRiUyRmNkbi5hdXRoMC5jb20lMkZhdmF0YXJzJTJGb3QucG5nIiwidXBkYXRlZF9hdCI6IjIwMjUtMDgtMjdUMjI6NTg6NDUuMDQzWiIsImVtYWlsIjoib3Ryb2VtYWlsQGdtYWlsLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJpc3MiOiJodHRwczovL3VhbGEtYXJnLXNtZXMtZGV2LnVzLmF1dGgwLmNvbS8iLCJhdWQiOiJjdm9EY21wOGJkVGhMNEN0djVIM3pxRjk1U3dwMUpiZCIsInN1YiI6ImF1dGgwfDY4YWRkMGE4ZTZkOTMzNWI0ODJmZDU0YiIsImlhdCI6MTc1NjMzNTUyNSwiZXhwIjoxNzU2MzQ0NTI1LCJzaWQiOiJhMS1yTFNGbzJnWjg0aHZjMjJXbTdUNGpNRHlhaGJDMCIsIm5vbmNlIjoiYVdSak1EYzNTazFMTGsweWQxcHdWVGhpWTFOR1N5NTJOUzVGVDFGbVR5NUtPQzF5YkVscmNGbCtidz09In0.yLUV_zp4mX7bOIPT_B7iKKT6sfKHLIXtXyh3AO19PYFx4w1_4xnK5VlRREQM00Pc8Zy8Ztsi_4-zmkpoNFT3mcEgeDhBR-9ms6JjvQqMJ5xGlSjf2JA0FVdCK1hbW8UKeZ5L9US_NkcsNorO9bMvAkvLx5F_MctGXUTy4WZqzgsCjOYFswpVwWCEEbGagzcHldTD4zGVmMtU7kvNnKGCzQT8T17uoDD0legkQXSFPALMrmPiXUgVJQ1kuH3FNMew5jBHDo9u9b_E8tFB5rxHA14_OWAQujHY8q7si95kISuvOntMc0rcdm2cNLFzd7ZYPKwqTPMK7c55VrSVoY4dIg';
              
              try {
                const parts = testToken.split('.');
                console.log('🔍 Analizando token de prueba...');
                console.log('📊 Partes del token:', parts.length);
                
                const payload = JSON.parse(atob(parts[1]));
                console.log('✅ Payload del token de prueba:', payload);
                console.log('⏰ exp:', payload.exp);
                console.log('🕐 iat:', payload.iat);
                console.log('📧 email:', payload.email);
                
                const expiryTime = payload.exp * 1000;
                const currentTime = Date.now();
                const timeLeft = expiryTime - currentTime;
                
                console.log('📊 Tiempos del token de prueba:', {
                  exp: new Date(expiryTime).toLocaleString(),
                  iat: new Date(payload.iat * 1000).toLocaleString(),
                  current: new Date(currentTime).toLocaleString(),
                  timeLeftSeconds: Math.floor(timeLeft / 1000),
                  timeLeftMinutes: Math.floor(timeLeft / 60000)
                });
                
                alert('Token de prueba analizado correctamente. Revisa la consola.');
              } catch (error) {
                console.error('❌ Error analizando token de prueba:', error);
                alert('Error analizando token de prueba');
              }
            }}
            style={{
              fontSize: '1em',
              padding: '10px 20px',
              backgroundColor: '#20c997',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
            onMouseOver={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#1ea085'
            }
            onMouseOut={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#20c997'
            }
          >
            Probar Token Específico
          </button>
          
          <button 
            onClick={handleLogout}
            style={{
              fontSize: '1em',
              padding: '10px 20px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
            onMouseOver={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#c82333'
            }
            onMouseOut={(e: React.MouseEvent<HTMLButtonElement>) => 
              e.currentTarget.style.backgroundColor = '#dc3545'
            }
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 