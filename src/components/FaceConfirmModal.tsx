import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import { CustomSnakeHead } from './CustomSnakeHead';
import { theme, fonts } from '../constants/theme';

interface Props {
  visible: boolean;
  previewUri: string | null;
  skinColor: string;
  onSave: () => void;
  onCancel: () => void;
  saving?: boolean;
}

export function FaceConfirmModal({
  visible,
  previewUri,
  skinColor,
  onSave,
  onCancel,
  saving = false,
}: Props) {
  if (!previewUri) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>Save snake face?</Text>
          <Text style={styles.subtitle}>
            This is how your face will look on the snake head in game.
          </Text>

          <View style={styles.previewRow}>
            <View style={[styles.body, { backgroundColor: skinColor, opacity: 0.7 }]} />
            <CustomSnakeHead
              uri={previewUri}
              size={52}
              skinColor={skinColor}
              variant="preview"
            />
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.btnDisabled]}
            onPress={onSave}
            disabled={saving}
          >
            <Text style={styles.saveText}>💾 SAVE FACE</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} disabled={saving}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: theme.card,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  title: {
    color: theme.text,
    fontSize: fonts.heading,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: theme.textMuted,
    fontSize: fonts.small,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 24,
  },
  body: {
    width: 24,
    height: 24,
    borderRadius: 8,
  },
  saveBtn: {
    backgroundColor: theme.accent,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  saveText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: fonts.body,
  },
  cancelBtn: {
    padding: 10,
  },
  cancelText: {
    color: theme.textMuted,
    fontSize: fonts.body,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
