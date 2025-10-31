// /app/login.tsx
import axios from 'axios';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Por favor ingresa usuario y contraseña');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('🔄 Iniciando login...');
      
      const res = await axios.post(
        'http://10.183.188.54:8080/realms/test-realm/protocol/openid-connect/token',
        new URLSearchParams({
          client_id: 'react-client',
          client_secret: 'Q4QxjfxUsJCH9C8SCYN03fGTK0mAnaDM',
          grant_type: 'password',
          scope: 'openid profile email',
          username,
          password,
        }),
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }
      );

      console.log('✅ Token obtenido');
      const { access_token } = res.data;
      
      console.log('🔄 Obteniendo datos del usuario...');
      const profile = await axios.get(
        'http://10.183.188.54:8080/realms/test-realm/protocol/openid-connect/userinfo',
        { headers: { Authorization: `Bearer ${access_token}` } }
      );

      console.log('✅ Datos del perfil:', profile.data);

router.push({
  pathname: '/profile',
  params: {
    name: profile.data.firstName || profile.data.username || 'Usuario',
    email: profile.data.email || 'No registrado',
    // Los atributos personalizados están en attributes y son arrays
    direccion: profile.data.attributes?.direccion?.[0] || 'No registrada',
    telefono: profile.data.attributes?.telefono?.[0] || 'No registrado',
    token: access_token,
  },
});
    } catch (err) {
      console.error('❌ Error:', err);
      
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError('Usuario o contraseña incorrectos');
        } else if (err.code === 'ECONNREFUSED' || err.message.includes('Network Error')) {
          setError('No se pudo conectar con Keycloak. Verifica que esté ejecutándose.');
        } else {
          setError(err.response?.data?.error_description || 'Error al iniciar sesión');
        }
      } else {
        setError('Error desconocido');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: 'white' }}>

      <Text style={{ fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 }}>
        Iniciar sesión
      </Text>

      <TextInput
        placeholder="Usuario"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        style={{ 
          borderWidth: 1, 
          borderColor: '#ddd',
          width: '100%',
          marginBottom: 12, 
          padding: 12, 
          borderRadius: 8,
          fontSize: 16
        }}
      />

      <TextInput
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ 
          borderWidth: 1,
          borderColor: '#ddd',
          width: '100%',
          marginBottom: 20, 
          padding: 12, 
          borderRadius: 8,
          fontSize: 16
        }}
      />

      {loading ? (
        <ActivityIndicator size="large" color="#2196F3" />
      ) : (
        <>
          <TouchableOpacity
            style={{ 
              backgroundColor: '#2196F3', 
              padding: 15, 
              borderRadius: 8,
              width: '100%',
              marginBottom: 15
            }}
            onPress={handleLogin}
          >
            <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold', fontSize: 16 }}>
              ENTRAR
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ 
              backgroundColor: '#28a745', 
              padding: 15, 
              borderRadius: 8,
              width: '100%'
            }}
            onPress={() => router.push('/register')}
          >
            <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold', fontSize: 16 }}>
              CREAR CUENTA
            </Text>
          </TouchableOpacity>
        </>
      )}

      {error ? <Text style={{ color: 'red', marginTop: 20, textAlign: 'center' }}>{error}</Text> : null}
      
      <Text style={{ color: '#666', marginTop: 30, fontSize: 12, textAlign: 'center' }}>
        Usuario de prueba: student1{'\n'}Contraseña: clave123
      </Text>
    </View>
  );
}