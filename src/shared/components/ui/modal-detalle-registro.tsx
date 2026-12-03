import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { Palette } from '@/constants/theme';

export interface ModalDetalleRegistroProps {
  visible: boolean;
  onCerrar: () => void;
  cabecera: React.ReactNode;
  children: React.ReactNode;
  pie?: React.ReactNode;
}

/**
 * @description Modal reutilizable con tarjeta desplazable para mostrar el detalle completo de un registro.
 */
export const ModalDetalleRegistro: React.FC<ModalDetalleRegistroProps> = ({
  visible,
  onCerrar,
  cabecera,
  children,
  pie,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
      <Pressable style={styles.backdrop} onPress={onCerrar}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <View style={styles.cabecera}>
            <View style={styles.cabeceraContenido}>{cabecera}</View>
            <Pressable onPress={onCerrar} style={styles.botonCerrar} hitSlop={8}>
              <X size={18} color="#475569" />
            </Pressable>
          </View>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContenido}>
            {children}
          </ScrollView>

          {pie ? <View style={styles.pie}>{pie}</View> : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export interface FilaDetalleModalProps {
  etiqueta: string;
  children: React.ReactNode;
}

/**
 * @description Fila estándar etiqueta + valor dentro de ModalDetalleRegistro.
 */
export const FilaDetalleModal: React.FC<FilaDetalleModalProps> = ({ etiqueta, children }) => (
  <View style={styles.filaDetalle}>
    <Text style={styles.etiquetaDetalle}>{etiqueta}</Text>
    <View style={styles.valorDetalle}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '85%',
    backgroundColor: Palette.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cabecera: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cabeceraContenido: {
    flex: 1,
    minWidth: 0,
  },
  botonCerrar: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  body: {
    width: '100%',
  },
  bodyContenido: {
    gap: 12,
  },
  pie: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  filaDetalle: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  etiquetaDetalle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  valorDetalle: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
});
