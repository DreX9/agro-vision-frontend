import React, { useState } from 'react';
import { StyleSheet, Pressable, Text, View, Platform, Share } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { ArrowLeft, CheckCircle2, Copy, Check } from 'lucide-react-native';
import axios from 'axios';
import { Palette } from '@/constants/theme';
import { AppLayout } from '@/shared/components/layout/app-layout';
import { Boton, FilaDetalleModal, ModalDetalleRegistro } from '@/shared/components/ui';
import { generarPasswordInicial } from '@/shared/utils/validaciones-input';
import { UsuarioFormulario } from '../components/usuario-formulario';
import { UsuarioFormularioValores } from '../schemas/crear-usuario.schema';
import { useCrearUsuarioMutation } from '../api/usuarios.api';

interface CredencialesGeneradas {
  nombreCompleto: string;
  correo: string;
  password: string;
  codigoEmpleado?: string | null;
}

/**
 * @description Contenedor para la página dedicada de registro de nuevos usuarios.
 */
export const UsuarioRegistroContainer: React.FC = () => {
  const router = useRouter();
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [credenciales, setCredenciales] = useState<CredencialesGeneradas | null>(null);
  const [copiado, setCopiado] = useState(false);

  const crearMutation = useCrearUsuarioMutation();

  const handleEnviar = (datos: UsuarioFormularioValores) => {
    setErrorMensaje(null);

    const passwordGenerada =
      datos.password?.trim() ||
      generarPasswordInicial(datos.nombres, datos.apellidos, datos.numeroDocumento);

    crearMutation.mutate(
      {
        ...datos,
        password: passwordGenerada,
      },
      {
        onSuccess: (usuarioCreado) => {
          setCopiado(false);
          setCredenciales({
            nombreCompleto: `${datos.nombres} ${datos.apellidos}`.trim(),
            correo: datos.correo.trim().toLowerCase(),
            password: passwordGenerada,
            codigoEmpleado: usuarioCreado?.codigoEmpleado,
          });
        },
        onError: (error: unknown) => {
          if (axios.isAxiosError(error) && error.response?.data?.message) {
            setErrorMensaje(String(error.response.data.message));
          } else {
            setErrorMensaje('Ocurrió un error al registrar el usuario. Revisa los datos.');
          }
        },
      },
    );
  };

  const handleCopiarCredenciales = async () => {
    if (!credenciales) return;
    const texto = `Agro Vision - Credenciales de Acceso\nUsuario: ${credenciales.correo}\nContraseña: ${credenciales.password}${credenciales.codigoEmpleado ? `\nCódigo: ${credenciales.codigoEmpleado}` : ''}`;

    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(texto).catch(() => {});
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
      return;
    }

    await Share.share({ message: texto }).catch(() => {});
    setCopiado(true);
  };

  const handleCancelar = () => {
    router.push('/usuarios' as Href);
  };

  const handleCerrarYVolver = () => {
    setCredenciales(null);
    router.push('/usuarios' as Href);
  };

  return (
    <AppLayout
      titulo="Registrar Nuevo Usuario"
      subtitulo="Formulario de alta para personal técnico y administrativo"
      accionEncabezado={
        <Pressable
          onPress={handleCancelar}
          style={({ pressed }) => [styles.botonVolver, pressed && styles.botonVolverPresionado]}
        >
          <ArrowLeft size={18} color={Palette.forestGreen} />
          <Text style={styles.textoVolver}>Volver al listado</Text>
        </Pressable>
      }
    >
      <View style={styles.contenedor}>
        <UsuarioFormulario
          onEnviar={handleEnviar}
          onCancelar={handleCancelar}
          estaCargando={crearMutation.isPending}
          errorMensaje={errorMensaje}
        />
      </View>

      <ModalDetalleRegistro
        visible={Boolean(credenciales)}
        onCerrar={handleCerrarYVolver}
        cabecera={
          <View style={styles.cabeceraExito}>
            <CheckCircle2 size={22} color="#16A34A" />
            <View style={{ flex: 1 }}>
              <Text style={styles.tituloExito}>¡Usuario Registrado!</Text>
              <Text style={styles.subtituloExito}>
                Guarda o comparte estas credenciales de acceso inicial.
              </Text>
            </View>
          </View>
        }
        pie={
          <View style={styles.pieModal}>
            <Boton
              titulo={copiado ? '¡Copiado!' : 'Copiar credenciales'}
              variante="outline"
              iconoIzquierda={
                copiado ? (
                  <Check size={16} color={Palette.forestGreen} />
                ) : (
                  <Copy size={16} color={Palette.forestGreen} />
                )
              }
              onPress={handleCopiarCredenciales}
            />
            <Boton
              titulo="Ir al listado"
              variante="primario"
              onPress={handleCerrarYVolver}
            />
          </View>
        }
      >
        {credenciales && (
          <>
            <FilaDetalleModal etiqueta="Colaborador">
              <Text style={styles.valorCredencial}>{credenciales.nombreCompleto}</Text>
            </FilaDetalleModal>
            {credenciales.codigoEmpleado ? (
              <FilaDetalleModal etiqueta="Código de Empleado">
                <Text style={styles.valorCodigo}>{credenciales.codigoEmpleado}</Text>
              </FilaDetalleModal>
            ) : null}
            <FilaDetalleModal etiqueta="Usuario (Correo)">
              <Text selectable style={styles.valorCredencial}>
                {credenciales.correo}
              </Text>
            </FilaDetalleModal>
            <FilaDetalleModal etiqueta="Contraseña Temporal">
              <Text selectable style={styles.valorPassword}>
                {credenciales.password}
              </Text>
            </FilaDetalleModal>
          </>
        )}
      </ModalDetalleRegistro>
    </AppLayout>
  );
};

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    width: '100%',
  },
  botonVolver: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F7F0',
    borderWidth: 1,
    borderColor: '#D4E2CA',
  },
  botonVolverPresionado: {
    opacity: 0.8,
  },
  textoVolver: {
    fontSize: 13,
    fontWeight: '600',
    color: Palette.forestGreen,
  },
  cabeceraExito: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tituloExito: {
    fontSize: 16,
    fontWeight: '700',
    color: '#14532D',
  },
  subtituloExito: {
    fontSize: 12,
    color: '#475569',
    marginTop: 2,
  },
  valorCredencial: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  valorCodigo: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.forestGreen,
  },
  valorPassword: {
    fontSize: 16,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.5,
  },
  pieModal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    width: '100%',
  },
});
