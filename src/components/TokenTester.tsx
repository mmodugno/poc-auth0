import { useAuth0 } from '@auth0/auth0-react';

const TokenTester = () => {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();

  const testTokenStepByStep = async () => {
    if (!isAuthenticated) {
      alert('No estás autenticado');
      return;
    }

    try {
      console.log('🧪 Iniciando prueba paso a paso del token...');
      
      // Paso 1: Obtener el token
      console.log('📥 Paso 1: Obteniendo token...');
      const token = await getAccessTokenSilently();
      console.log('✅ Token obtenido:', token ? 'SÍ' : 'NO');
      console.log('🔑 Token (primeros 100 caracteres):', token ? token.substring(0, 100) + '...' : 'NULO');
      
      if (!token) {
        throw new Error('Token es null o undefined');
      }
      
      // Paso 2: Verificar estructura JWT
      console.log('🔍 Paso 2: Verificando estructura JWT...');
      const parts = token.split('.');
      console.log('📊 Número de partes del token:', parts.length);
      console.log('📋 Partes del token:', parts.map((part, index) => `Parte ${index}: ${part.substring(0, 20)}...`));
      
      if (parts.length !== 3) {
        throw new Error(`Token JWT malformado. Tiene ${parts.length} partes en lugar de 3`);
      }
      
      // Paso 3: Decodificar header
      console.log('🔓 Paso 3: Decodificando header...');
      try {
        const header = JSON.parse(atob(parts[0]));
        console.log('✅ Header decodificado:', header);
      } catch (error) {
        console.log('❌ Error decodificando header:', error);
      }
      
      // Paso 4: Decodificar payload
      console.log('🔓 Paso 4: Decodificando payload...');
      let payload;
      try {
        const payloadString = atob(parts[1]);
        console.log('📋 Payload string:', payloadString);
        payload = JSON.parse(payloadString);
        console.log('✅ Payload decodificado:', payload);
      } catch (error) {
        console.error('❌ Error decodificando payload:', error);
        throw new Error(`Error decodificando payload: ${error}`);
      }
      
      // Paso 5: Verificar propiedades del payload
      console.log('🔍 Paso 5: Verificando propiedades del payload...');
      console.log('📊 Propiedades del payload:', Object.keys(payload));
      console.log('⏰ exp:', payload.exp);
      console.log('🕐 iat:', payload.iat);
      console.log('👤 sub:', payload.sub);
      console.log('📧 email:', payload.email);
      
      if (!payload.exp) {
        throw new Error('Payload no contiene propiedad "exp"');
      }
      
      if (!payload.iat) {
        throw new Error('Payload no contiene propiedad "iat"');
      }
      
      // Paso 6: Calcular tiempos
      console.log('⏱️ Paso 6: Calculando tiempos...');
      const expiryTime = payload.exp * 1000;
      const currentTime = Date.now();
      const timeLeft = expiryTime - currentTime;
      
      console.log('📊 Tiempos calculados:', {
        exp: new Date(expiryTime).toLocaleString(),
        iat: new Date(payload.iat * 1000).toLocaleString(),
        current: new Date(currentTime).toLocaleString(),
        timeLeftSeconds: Math.floor(timeLeft / 1000),
        timeLeftMinutes: Math.floor(timeLeft / 60000),
        timeLeftHours: Math.floor(timeLeft / 3600000)
      });
      
      alert('✅ Prueba completada exitosamente. Revisa la consola para detalles.');
      
    } catch (error) {
      const errorObj = error as Error;
      console.error('❌ Error en prueba del token:', errorObj);
      alert(`❌ Error en prueba: ${errorObj.message}`);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '10px',
      right: '10px',
      zIndex: 1000
    }}>
      <button 
        onClick={testTokenStepByStep}
        style={{
          padding: '8px 12px',
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '11px',
          fontFamily: 'monospace'
        }}
      >
        🧪 Test Token
      </button>
    </div>
  );
};

export default TokenTester; 