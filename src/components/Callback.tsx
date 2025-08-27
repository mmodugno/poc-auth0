import { useAuth0 } from '@auth0/auth0-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Callback = () => {
  const { isLoading, error, isAuthenticated, user } = useAuth0();
  const navigate = useNavigate();

  // Logs para debugging
  console.log('🔄 Callback Component - Estado actual:', {
    isLoading,
    isAuthenticated,
    hasError: !!error,
    errorMessage: error?.message,
    hasUser: !!user,
    userEmail: user?.email
  });

  useEffect(() => {
    console.log('🔄 Callback useEffect - Ejecutándose');
    
    // Si hay un error, mostrar mensaje
    if (error) {
      console.error('❌ Error durante la autenticación:', error);
    }
    
    // Si la autenticación fue exitosa, redirigir al dashboard
    if (isAuthenticated) {
      console.log('✅ Usuario autenticado, redirigiendo al dashboard en 2 segundos...');
      setTimeout(() => {
        console.log('🚀 Navegando a /dashboard');
        navigate('/dashboard');
      }, 2000); // Esperar 2 segundos para mostrar el mensaje de éxito
    } else {
      console.log('⏳ Usuario aún no autenticado, esperando...');
    }
  }, [error, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#f8f9fa'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '40px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          maxWidth: '400px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #007bff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <h2 style={{ color: '#333', marginBottom: '10px' }}>
            Procesando autenticación...
          </h2>
          <p style={{ color: '#666' }}>
            Por favor espera mientras completamos tu inicio de sesión.
          </p>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#f8d7da'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '40px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          maxWidth: '500px'
        }}>
          <h2 style={{ color: '#721c24', marginBottom: '20px' }}>
            Error de Autenticación
          </h2>
          <p style={{ color: '#721c24', marginBottom: '20px' }}>
            Ha ocurrido un error durante el proceso de autenticación.
          </p>
          <p style={{ color: '#721c24', fontSize: '0.9em', marginBottom: '30px' }}>
            {error.message}
          </p>
          <button 
            onClick={() => navigate('/')}
            style={{
              padding: '10px 20px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '1em'
            }}
          >
            Volver al Inicio
          </button>
        </div>
      </div>
    );
  }

  // Si la autenticación fue exitosa, redirigir al dashboard
  if (isAuthenticated) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#d4edda'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '40px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          maxWidth: '400px'
        }}>
          <h2 style={{ color: '#155724', marginBottom: '20px' }}>
            ¡Autenticación Exitosa!
          </h2>
          <p style={{ color: '#155724', marginBottom: '30px' }}>
            Has sido autenticado correctamente. Redirigiendo al dashboard...
          </p>
          <div style={{
            width: '30px',
            height: '30px',
            border: '3px solid #f3f3f3',
            borderTop: '3px solid #28a745',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }}></div>
        </div>
      </div>
    );
  }

  // Fallback - redirigir al inicio
  return null;
};

export default Callback; 