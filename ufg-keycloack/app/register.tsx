// /app/register.tsx
import axios from 'axios';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function RegisterScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Obtener token usando service account con el client secret correcto
  const getAdminToken = async () => {
    try {
      const response = await axios.post(
        'http://10.183.188.54:8080/realms/test-realm/protocol/openid-connect/token',
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: 'react-client',
          client_secret: 'Q4QxjfxUsJCH9C8SCYN03fGTK0mAnaDM',
        }),
        {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }
      );

      return response.data.access_token;
    } catch (error) {
      console.error('Error obteniendo token:', error);
      throw new Error('Error al obtener token de administrador');
    }
  };

  const handleRegister = async () => {
    // Validaciones
    if (!firstName || !lastName || !telefono || !direccion || !username || !password) {
      setError('Por favor completa todos los campos');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres');
      return;
    }

    if (telefono.length < 8) {
      setError('El teléfono debe tener al menos 8 dígitos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('🔄 Obteniendo token de admin...');
      const adminToken = await getAdminToken();
      console.log('✅ Token obtenido exitosamente');

      console.log('🔄 Creando usuario...');
      const createUserResponse = await axios.post(
        'http://10.183.188.54:8080/admin/realms/test-realm/users',
        {
          username: username,
          enabled: true,
          emailVerified: true,
          firstName: firstName,
          lastName: lastName,
          email: `${username}@ufg.edu.sv`,
          attributes: {
            telefono: [telefono],
            direccion: [direccion],
          },
          credentials: [
            {
              type: 'password',
              value: password,
              temporary: false,
            },
          ],
        },
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (createUserResponse.status === 201) {
        console.log('✅ Usuario creado exitosamente');
        
        Alert.alert(
          '¡Registro exitoso!',
          `Usuario ${username} creado correctamente. Ahora puedes iniciar sesión.`,
          [
            {
              text: 'Ir a Login',
              onPress: () => router.replace('/login'),
            },
          ]
        );
      }
    } catch (err) {
      console.error('❌ Error:', err);
      
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 409) {
          setError('El usuario ya existe. Por favor elige otro nombre de usuario.');
        } else if (err.response?.status === 403) {
          setError('No tienes permisos para crear usuarios. Verifica la configuración del cliente.');
        } else if (err.response?.data?.errorMessage) {
          setError(err.response.data.errorMessage);
        } else {
          setError('Error al crear el usuario. Intenta de nuevo.');
        }
      } else {
        setError('Error de conexión. Verifica que Keycloak esté ejecutándose.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: 'white' }}>
      <View style={{ padding: 20, paddingTop: 60 }}>
        <Text style={{ fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 }}>
          Registro de Usuario
        </Text>
        
        <Text style={{ fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 30 }}>
          Completa todos los campos para crear tu cuenta
        </Text>

        <TextInput
          placeholder="Nombre"
          value={firstName}
          onChangeText={setFirstName}
          style={{
            borderWidth: 1,
            borderColor: '#ddd',
            width: '100%',
            marginBottom: 15,
            padding: 12,
            borderRadius: 8,
            fontSize: 16,
            backgroundColor: '#f9f9f9',
          }}
        />

        <TextInput
          placeholder="Apellido"
          value={lastName}
          onChangeText={setLastName}
          style={{
            borderWidth: 1,
            borderColor: '#ddd',
            width: '100%',
            marginBottom: 15,
            padding: 12,
            borderRadius: 8,
            fontSize: 16,
            backgroundColor: '#f9f9f9',
          }}
        />

        <TextInput
          placeholder="Teléfono"
          value={telefono}
          onChangeText={setTelefono}
          keyboardType="phone-pad"
          style={{
            borderWidth: 1,
            borderColor: '#ddd',
            width: '100%',
            marginBottom: 15,
            padding: 12,
            borderRadius: 8,
            fontSize: 16,
            backgroundColor: '#f9f9f9',
          }}
        />

        <TextInput
          placeholder="Dirección"
          value={direccion}
          onChangeText={setDireccion}
          multiline
          numberOfLines={2}
          style={{
            borderWidth: 1,
            borderColor: '#ddd',
            width: '100%',
            marginBottom: 15,
            padding: 12,
            borderRadius: 8,
            fontSize: 16,
            backgroundColor: '#f9f9f9',
            minHeight: 60,
          }}
        />

        <TextInput
          placeholder="Usuario"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          style={{
            borderWidth: 1,
            borderColor: '#ddd',
            width: '100%',
            marginBottom: 15,
            padding: 12,
            borderRadius: 8,
            fontSize: 16,
            backgroundColor: '#f9f9f9',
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
            marginBottom: 15,
            padding: 12,
            borderRadius: 8,
            fontSize: 16,
            backgroundColor: '#f9f9f9',
          }}
        />

        <TextInput
          placeholder="Confirmar Contraseña"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          style={{
            borderWidth: 1,
            borderColor: '#ddd',
            width: '100%',
            marginBottom: 20,
            padding: 12,
            borderRadius: 8,
            fontSize: 16,
            backgroundColor: '#f9f9f9',
          }}
        />

        {loading ? (
          <ActivityIndicator size="large" color="#28a745" />
        ) : (
          <>
            <TouchableOpacity
              style={{
                backgroundColor: '#28a745',
                padding: 15,
                borderRadius: 8,
                width: '100%',
                marginBottom: 15,
              }}
              onPress={handleRegister}
            >
              <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold', fontSize: 16 }}>
                REGISTRAR
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: '#6c757d',
                padding: 15,
                borderRadius: 8,
                width: '100%',
              }}
              onPress={() => router.back()}
            >
              <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold', fontSize: 16 }}>
                VOLVER AL LOGIN
              </Text>
            </TouchableOpacity>
          </>
        )}

        {error ? (
          <Text style={{ color: 'red', marginTop: 20, textAlign: 'center' }}>
            {error}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}