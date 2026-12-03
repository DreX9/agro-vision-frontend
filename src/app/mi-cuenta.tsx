import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react-native';
import axios from 'axios';
import { Palette } from '@/constants/theme';
import { AppLayout } from '@/shared/components/layout/app-layout';
import { Boton, Card, Input } from '@/shared/components/ui';
import { useAuthStore } from '@/features/autenticacion';
import { actualizarUsuarioApi } from '@/features/usuarios/api/usuarios.api';
import { soloNumeros } from '@/shared/utils/validaciones-input';

/**
 * @description Pantalla "Mi Cuenta" para que el usuario autenticado actualice sus datos de contacto y contraseña.
 */
export default function MiCuentaScreen() {
  const usuario = useAuthStore((state) => state.usuario);
  const actualizarUsuarioSesion = useAuthStore((state) => state.actualizarUsuarioSesion);

  const [correo, setCorreo] = useState(usuario?.correo || '');
  const [telefono, setTelefono] = useState(usuario?.telefono || '');
  const [direccion, setDireccion] = useState(usuario?.direccion || '');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');

  const [guardando, setGuardando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [exitoMensaje, setExitoMensaje] = useState<string | null>(null);

  useEffect(() => {
    if (usuario) {
      setCorreo(usuario.correo || '');
      setTelefono(usuario.telefono || '');
      setDireccion(usuario.direccion || '');
    }
  }, [usuario]);

  const requiereCambio = Boolean(usuario?.requiereCambioPassword);

  const handleGuardar = async () => {
    if (!usuario) return;
    setErrorMensaje(null);
    setExitoMensaje(null);

    const correoLimpio = correo.trim().toLowerCase();
    if (!correoLimpio || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      setErrorMensaje('Ingresa un correo electrónico válido.');
      return;
    }

    if (telefono.trim() && !/^[0-9]{7,15}$/.test(telefono.trim())) {
      setErrorMensaje('El teléfono debe contener solo números (7 a 15 dígitos).');
      return;
    }

    if (requiereCambio && !password.trim()) {
      setErrorMensaje('Por ser tu primer ingreso, debes establecer una nueva contraseña.');
      return;
    }

    if (password.trim()) {
      if (password.trim().length < 4) {
        setErrorMensaje('La nueva contraseña debe tener al menos 4 caracteres.');
        return;
      }
      if (password !== confirmarPassword) {
        setErrorMensaje('Las contraseñas no coinciden.');
        return;
      }
    }

    setGuardando(true);
    try {
      const actualizado = await actualizarUsuarioApi({
        id: usuario.id,
        datos: {
          nombres: usuario.nombres,
          apellidos: usuario.apellidos,
          rol: usuario.rol as any,
          correo: correoLimpio,
          telefono: telefono.trim() || undefined,
          direccion: direccion.trim() || undefined,
          ...(password.trim() ? { password: password.trim() } : {}),
        },
      });

      actualizarUsuarioSesion({
        correo: actualizado.correo,
        telefono: actualizado.telefono ?? null,
        direccion: actualizado.direccion ?? null,
        ...(password.trim() ? { requiereCambioPassword: false } : {}),
      });

      setPassword('');
      setConfirmarPassword('');
      setExitoMensaje(
        password.trim()
          ? 'Tu información y nueva contraseña se guardaron correctamente.'
          : 'Tu información de cuenta se actualizó correctamente.',
      );
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        setErrorMensaje(String(error.response.data.message));
      } else {
        setErrorMensaje('No se pudo actualizar tu información. Intenta nuevamente.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <AppLayout
      titulo="Mi Cuenta"
      subtitulo="Actualiza tu información de contacto y contraseña de acceso"
    >
      <ScrollView style={styles.scroll} contentContainerStyle={styles.contenido}>
        {requiereCambio && (
          <View style={styles.bannerPrimerIngreso}>
            <ShieldAlert size={20} color="#B45309" />
            <View style={{ flex: 1 }}>
              <Text style={styles.tituloPrimerIngreso}>
                Primer inicio de sesión detectado
              </Text>
              <Text style={styles.textoPrimerIngreso}>
                Por seguridad, cambia tu contraseña temporal antes de continuar usando el sistema.
              </Text>
            </View>
          </View>
        )}

        <Card estilo={styles.tarjeta}>
          {errorMensaje && (
            <View style={styles.alertaError}>
              <AlertCircle size={18} color={Palette.error} />
              <Text style={styles.textoError}>{errorMensaje}</Text>
            </View>
          )}

          {exitoMensaje && (
            <View style={styles.alertaExito}>
              <CheckCircle2 size={18} color="#15803D" />
              <Text style={styles.textoExito}>{exitoMensaje}</Text>
            </View>
          )}

          <Text style={styles.tituloSeccion}>Datos de Contacto</Text>

          <Input
            label="Correo Electrónico *"
            placeholder="usuario@agrovision.pe"
            keyboardType="email-address"
            autoCapitalize="none"
            value={correo}
            maxLength={120}
            onChangeText={(t) => setCorreo(t.replace(/\s/g, ''))}
          />

          <Input
            label="Número de Teléfono"
            placeholder="987654321"
            keyboardType="phone-pad"
            value={telefono}
            maxLength={15}
            onChangeText={(t) => setTelefono(soloNumeros(t))}
          />

          <Input
            label="Dirección"
            placeholder="Ej. Carretera Panamericana Sur Km 300"
            value={direccion}
            maxLength={200}
            onChangeText={setDireccion}
          />

          <Text style={[styles.tituloSeccion, { marginTop: 8 }]}>
            {requiereCambio ? 'Cambio Obligatorio de Contraseña *' : 'Cambiar Contraseña (Opcional)'}
          </Text>

          <Input
            label={requiereCambio ? 'Nueva Contraseña *' : 'Nueva Contraseña'}
            placeholder="Mínimo 4 caracteres"
            esPassword
            value={password}
            onChangeText={setPassword}
          />

          <Input
            label={requiereCambio ? 'Confirmar Nueva Contraseña *' : 'Confirmar Nueva Contraseña'}
            placeholder="Repite tu nueva contraseña"
            esPassword
            value={confirmarPassword}
            onChangeText={setConfirmarPassword}
          />

          <View style={styles.acciones}>
            <Boton
              titulo="Guardar Cambios"
              variante="primario"
              cargando={guardando}
              onPress={handleGuardar}
            />
          </View>
        </Card>
      </ScrollView>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    width: '100%',
  },
  contenido: {
    paddingBottom: 40,
    gap: 16,
  },
  bannerPrimerIngreso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  tituloPrimerIngreso: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
  },
  textoPrimerIngreso: {
    fontSize: 12,
    color: '#78350F',
    marginTop: 2,
    lineHeight: 18,
  },
  tarjeta: {
    padding: 20,
    gap: 4,
  },
  tituloSeccion: {
    fontSize: 15,
    fontWeight: '700',
    color: Palette.forestGreen,
    marginBottom: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  alertaError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    marginBottom: 12,
  },
  textoError: {
    flex: 1,
    fontSize: 13,
    color: Palette.error,
    fontWeight: '600',
  },
  alertaExito: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#DCFCE7',
    marginBottom: 12,
  },
  textoExito: {
    flex: 1,
    fontSize: 13,
    color: '#166534',
    fontWeight: '600',
  },
  acciones: {
    marginTop: 12,
    alignItems: 'flex-end',
  },
});
