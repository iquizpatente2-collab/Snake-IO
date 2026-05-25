import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlayerSettings, PlayerDifficulty } from '../types/game';
import { SNAKE_SKIN_COLORS, PLAYER_DIFFICULTY_LABELS } from '../constants/gameConstants';
import { theme, fonts } from '../constants/theme';
import { CustomSnakeHead } from '../components/CustomSnakeHead';
import { FaceConfirmModal } from '../components/FaceConfirmModal';
import {
  pickHeadFromGallery,
  pickHeadFromCamera,
  removeSavedHeadImage,
  getCustomHeadDisplayUri,
  commitHeadImage,
} from '../utils/customHeadImage';

const DIFFICULTIES: PlayerDifficulty[] = ['easy', 'medium', 'hard'];

interface Props {
  settings: PlayerSettings;
  onSave: (settings: PlayerSettings) => void;
  onBack: () => void;
}

export function SettingsScreen({ settings, onSave, onBack }: Props) {
  const [loading, setLoading] = useState(false);
  const [pendingUri, setPendingUri] = useState<string | null>(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const skin = SNAKE_SKIN_COLORS.find((s) => s.id === settings.snakeSkinColor) ?? SNAKE_SKIN_COLORS[0];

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
              ? 'Allow access to your photos so you can set a face as the snake head.'
              : 'Allow camera access so you can take a photo for the snake head.',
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
      const savedUri = await commitHeadImage(pendingUri);
      onSave({
        ...settings,
        customHeadUri: savedUri,
        customHeadVersion: settings.customHeadVersion + 1,
      });
      setConfirmVisible(false);
      setPendingUri(null);
      Alert.alert('Saved!', 'Your snake face is ready. Start a new game to see it.');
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

  const removeHeadImage = async () => {
    await removeSavedHeadImage();
    onSave({ ...settings, customHeadUri: null, customHeadVersion: 0 });
  };

  const facePreviewUri = getCustomHeadDisplayUri(settings.customHeadUri, settings.customHeadVersion);

  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientEnd]} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>⚙️ Settings</Text>

          <Text style={styles.sectionTitle}>🎯 Game Difficulty</Text>
          <Text style={styles.hint}>
            Easy is now much slower. Pick before starting a new game.
          </Text>
          <View style={styles.difficultyRow}>
            {DIFFICULTIES.map((d) => (
              <TouchableOpacity
                key={d}
                style={[
                  styles.difficultyBtn,
                  settings.difficulty === d && styles.difficultySelected,
                ]}
                onPress={() => onSave({ ...settings, difficulty: d })}
              >
                <Text
                  style={[
                    styles.difficultyText,
                    settings.difficulty === d && styles.difficultyTextSelected,
                  ]}
                >
                  {PLAYER_DIFFICULTY_LABELS[d]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>🐍 Snake Face (Cartoon Style)</Text>
          <Text style={styles.hint}>
            Pick a photo, crop it, then tap SAVE. Your face appears inside a cartoony snake head
            — same size as the snake body, with snake eyes and tongue.
          </Text>

          <View style={styles.previewCard}>
            <View style={styles.snakeMock}>
              <View style={[styles.bodySeg, { backgroundColor: skin.body }]} />
              <View style={[styles.bodySeg, { backgroundColor: skin.body, opacity: 0.85 }]} />
              {facePreviewUri ? (
                <CustomSnakeHead
                  uri={facePreviewUri}
                  size={48}
                  skinColor={skin.body}
                  variant="preview"
                />
              ) : (
                <View style={[styles.defaultHead, { backgroundColor: skin.head }]}>
                  <Text style={styles.defaultEmoji}>🐍</Text>
                </View>
              )}
            </View>
            <Text style={styles.previewLabel}>Saved snake head preview</Text>
          </View>

          {loading && !confirmVisible ? (
            <ActivityIndicator color={theme.accent} size="large" style={styles.loader} />
          ) : (
            <>
              <TouchableOpacity style={styles.pickBtn} onPress={() => handlePick('gallery')}>
                <Text style={styles.pickText}>🖼️ Choose from Gallery</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.pickBtn} onPress={() => handlePick('camera')}>
                <Text style={styles.pickText}>📸 Take Selfie</Text>
              </TouchableOpacity>

              {facePreviewUri && (
                <Text style={styles.savedBadge}>✓ Face saved on snake</Text>
              )}

              {facePreviewUri && (
                <TouchableOpacity style={styles.removeBtn} onPress={removeHeadImage}>
                  <Text style={styles.removeText}>✕ Remove Custom Face</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          <Text style={styles.sectionTitle}>Snake Skin Color</Text>
          <View style={styles.colorGrid}>
            {SNAKE_SKIN_COLORS.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[
                  styles.colorBtn,
                  { backgroundColor: s.head },
                  settings.snakeSkinColor === s.id && styles.colorSelected,
                ]}
                onPress={() => onSave({ ...settings, snakeSkinColor: s.id })}
              >
                {settings.snakeSkinColor === s.id && (
                  <Text style={styles.check}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backText}>← BACK</Text>
          </TouchableOpacity>
        </ScrollView>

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
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    color: theme.text,
    fontSize: fonts.title,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    color: theme.textMuted,
    fontSize: fonts.small,
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 16,
  },
  hint: {
    color: theme.textMuted,
    fontSize: fonts.small,
    lineHeight: 20,
    marginBottom: 12,
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  difficultyBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.cardBorder,
    backgroundColor: theme.card,
  },
  difficultySelected: {
    borderColor: theme.accent,
    backgroundColor: 'rgba(57, 255, 20, 0.12)',
  },
  difficultyText: {
    color: theme.textMuted,
    fontWeight: '700',
    fontSize: fonts.small,
  },
  difficultyTextSelected: {
    color: theme.accent,
  },
  savedBadge: {
    color: theme.accent,
    fontSize: fonts.tiny,
    marginBottom: 8,
    fontWeight: '700',
    textAlign: 'center',
  },
  previewCard: {
    backgroundColor: theme.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.cardBorder,
    marginBottom: 16,
  },
  snakeMock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  bodySeg: {
    width: 24,
    height: 24,
    borderRadius: 8,
  },
  defaultHead: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  defaultEmoji: { fontSize: 28 },
  previewLabel: {
    color: theme.textMuted,
    fontSize: fonts.tiny,
  },
  loader: { marginVertical: 20 },
  pickBtn: {
    backgroundColor: theme.card,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    marginBottom: 10,
    alignItems: 'center',
  },
  pickText: {
    color: theme.text,
    fontWeight: '700',
    fontSize: fonts.body,
  },
  removeBtn: {
    padding: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  removeText: {
    color: theme.danger,
    fontSize: fonts.small,
    fontWeight: '600',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  colorBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSelected: {
    borderColor: theme.text,
  },
  check: {
    color: '#000',
    fontWeight: '900',
    fontSize: 18,
  },
  backBtn: {
    backgroundColor: theme.card,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.cardBorder,
    marginTop: 16,
  },
  backText: {
    color: theme.text,
    fontWeight: '700',
    fontSize: fonts.body,
  },
});
