import { useAuth0 } from '@auth0/auth0-react';

const Home = () => {
  const { loginWithRedirect, isAuthenticated } = useAuth0();

  // Logs para debugging
  console.log('🏠 Home Component - Renderizando:', {
    isAuthenticated
  });

  const handleLogin = () => {
    loginWithRedirect();
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px',
      textAlign: 'center'
    }}>
      <h1 style={{ 
        fontSize: '2.5em', 
        marginBottom: '30px',
        color: '#333'
      }}>
        Bienvenido a la Home
      </h1>
      
      <p style={{ 
        fontSize: '1.2em', 
        marginBottom: '40px',
        color: '#666',
        maxWidth: '500px'
      }}>
        Esta es la página de inicio de nuestra aplicación. 
        Haz clic en el botón de abajo para iniciar sesión con Auth0.
      </p>
      
      <button 
        onClick={handleLogin}
        style={{
          fontSize: '1.1em',
          padding: '12px 24px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          transition: 'background-color 0.3s'
        }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0056b3'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#007bff'}
      >
        Iniciar Sesión con Auth0
      </button>
    </div>
  );
};

export default Home; 