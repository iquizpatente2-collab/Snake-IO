import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlayerSettings } from '../types/game';
import { SNAKE_SKIN_COLORS } from '../constants/gameConstants';
import { theme, fonts } from '../constants/theme';
import { CustomSnakeHead } from '../components/CustomSnakeHead';
import { FaceConfirmModal } from '../components/FaceConfirmModal';
import {
  pickHeadFromGallery,
  pickHeadFromCamera,
  getCustomHeadDisplayUri,
  commitHeadImage,
} from '../utils/customHeadImage';

interface Props {
  settings: PlayerSettings;
  onSaveSettings: (settings: PlayerSettings) => void | Promise<void>;
  onContinue: () => void;
  onSkip: () => void;
}

export function CustomHeadSetupScreen({
  settings,
  onSaveSettings,
  onContinue,
  onSkip,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [pendingUri, setPendingUri] = useState<string | null>(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [savedUri, setSavedUri] = useState<string | null>(settings.customHeadUri);

  const skin = SNAKE_SKIN_COLORS.find((s) => s.id === settings.snakeSkinColor) ?? SNAKE_SKIN_COLORS[0];
  const previewUri = getCustomHeadDisplayUri(
    savedUri ?? settings.customHeadUri,
    settings.customHeadVersion,
  );

  const handlePick = async (source: 'gallery' | 'camera') => {
    setLoading(true);
    try {
      const result =
        source === 'gallery' ? await pickHeadFromGallery() : await pickHeadFromCamera();

      if (!result.ok) {
        if (result.reason === 'permission') {
          Alert.alert(
            'Permission needed',
            source === 'gallery'
              ? 'Allow access to your photos to set your snake face.'
              : 'Allow camera access to take a photo for your snake face.',
          );
        } else if (result.reason === 'error') {
          Alert.alert('Could not load image', result.message ?? 'Try another photo.');
        }
        return;
      }

      setPendingUri(result.uri);
      setConfirmVisible(true);
    } catch {
      Alert.alert('Error', 'Could not load the image. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSave = async () => {
    if (!pendingUri) return;
    setLoading(true);
    try {
      const storedUri = await commitHeadImage(pendingUri);
      const updated = {
        ...settings,
        customHeadUri: storedUri,
        customHeadVersion: settings.customHeadVersion + 1,
      };
      await onSaveSettings(updated);
      setSavedUri(storedUri);
      setConfirmVisible(false);
      setPendingUri(null);
    } catch (e) {
      Alert.alert('Save failed', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCancel = () => {
    setConfirmVisible(false);
    setPendingUri(null);
  };

  const hasFace = !!previewUri;

  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <View style={styles.content}>
          <Text style={styles.emoji}>🐍📸</Text>
          <Text style={styles.title}>Set Your Snake Face</Text>
          <Text style={styles.subtitle}>
            Hi {settings.playerName}! Upload a photo or take a selfie — it becomes your snake&apos;s
            head. You can skip and use the default look.
          </Text>

          <View style={styles.previewCard}>
            {hasFace ? (
              <CustomSnakeHead
                uri={previewUri!}
                size={72}
                skinColor={skin.body}
                variant="preview"
                showPhoto
              />
            ) : (
              <View style={[styles.defaultHead, { backgroundColor: skin.head }]}>
                <Text style={styles.defaultEmoji}>🐍</Text>
              </View>
            )}
            <Text style={styles.previewLabel}>
              {hasFace ? '✓ Face ready!' : 'Default snake head'}
            </Text>
          </View>

          {loading && !confirmVisible ? (
            <ActivityIndicator color={theme.accent} size="large" style={styles.loader} />
          ) : (
            <>
              <TouchableOpacity style={styles.pickBtn} onPress={() => handlePick('gallery')}>
                <Text style={styles.pickText}>🖼️ Upload from Gallery</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.pickBtn} onPress={() => handlePick('camera')}>
                <Text style={styles.pickText}>📸 Take a Selfie</Text>
              </TouchableOpacity>

              {hasFace && (
                <TouchableOpacity style={styles.continueBtn} onPress={onContinue}>
                  <Text style={styles.continueText}>CONTINUE TO GAME →</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </View>

        <FaceConfirmModal
          visible={confirmVisible}
          previewUri={pendingUri}
          skinColor={skin.body}
          onSave={handleConfirmSave}
          onCancel={handleConfirmCancel}
          saving={loading}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    alignItems: 'center',
  },
  emoji: { fontSize: 52, marginBottom: 12 },
  title: {
    color: theme.text,
    fontSize: fonts.title,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: theme.textMuted,
    fontSize: fonts.body,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  previewCard: {
    alignItems: 'center',
    marginBottom: 24,
    padding: 16,
    backgroundColor: theme.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    width: '100%',
  },
  defaultHead: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultEmoji: { fontSize: 36 },
  previewLabel: {
    color: theme.textMuted,
    fontSize: fonts.small,
    marginTop: 10,
  },
  loader: { marginVertical: 20 },
  pickBtn: {
    backgroundColor: theme.card,
    borderRadius: 14,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  pickText: {
    color: theme.text,
    fontWeight: '700',
    fontSize: fonts.body,
  },
  continueBtn: {
    backgroundColor: theme.accent,
    borderRadius: 14,
    paddingVertical: 16,
    width: '100%',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 4,
  },
  continueText: {
    color: '#000',
    fontWeight: '800',
    fontSize: fonts.body,
  },
  skipBtn: {
    marginTop: 16,
    paddingVertical: 12,
  },
  skipText: {
    color: theme.textMuted,
    fontSize: fonts.body,
    fontWeight: '600',
  },
});
