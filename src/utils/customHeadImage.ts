import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

export const CUSTOM_HEAD_FILENAME = 'custom-snake-head.png';

export function getCustomHeadPath(): string {
  const dir = FileSystem.documentDirectory;
  if (!dir) throw new Error('Storage not available');
  return `${dir}${CUSTOM_HEAD_FILENAME}`;
}

export function getCustomHeadDisplayUri(storedUri: string | null, version = 0): string | null {
  if (!storedUri) return null;
  const sep = storedUri.includes('?') ? '&' : '?';
  return `${storedUri}${sep}v=${version}`;
}

export async function customHeadExists(): Promise<boolean> {
  const info = await FileSystem.getInfoAsync(getCustomHeadPath());
  return info.exists;
}

async function normalizePickerUri(uri: string): Promise<string> {
  if (
    Platform.OS === 'android' &&
    (uri.startsWith('content://') || uri.startsWith('ph://'))
  ) {
    const dest = `${FileSystem.cacheDirectory}head-pick-${Date.now()}.jpg`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  }
  return uri;
}

async function cropForPreview(sourceUri: string): Promise<string> {
  const normalized = await normalizePickerUri(sourceUri);
  const result = await ImageManipulator.manipulateAsync(
    normalized,
    [{ resize: { width: 400, height: 400 } }],
    { compress: 0.9, format: ImageManipulator.SaveFormat.PNG },
  );
  return result.uri;
}

async function processAndSave(sourceUri: string): Promise<string> {
  const normalized = await normalizePickerUri(sourceUri);
  const resized = await ImageManipulator.manipulateAsync(
    normalized,
    [{ resize: { width: 256, height: 256 } }],
    { compress: 0.88, format: ImageManipulator.SaveFormat.PNG },
  );

  const dest = getCustomHeadPath();
  const existing = await FileSystem.getInfoAsync(dest);
  if (existing.exists) {
    await FileSystem.deleteAsync(dest, { idempotent: true });
  }

  await FileSystem.copyAsync({ from: resized.uri, to: dest });

  const saved = await FileSystem.getInfoAsync(dest);
  if (!saved.exists) {
    throw new Error('Face file was not written');
  }

  return dest;
}

export type PickHeadResult =
  | { ok: true; uri: string }
  | { ok: false; reason: 'permission' | 'cancelled' | 'error'; message?: string };

async function pickImageRaw(source: 'gallery' | 'camera'): Promise<PickHeadResult> {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
    exif: false,
    legacy: Platform.OS === 'android',
  };

  const result =
    source === 'gallery'
      ? await ImagePicker.launchImageLibraryAsync(options)
      : await ImagePicker.launchCameraAsync(options);

  if (result.canceled || !result.assets[0]?.uri) {
    return { ok: false, reason: 'cancelled' };
  }

  try {
    const previewUri = await cropForPreview(result.assets[0].uri);
    return { ok: true, uri: previewUri };
  } catch (e) {
    return {
      ok: false,
      reason: 'error',
      message: e instanceof Error ? e.message : 'Could not load image',
    };
  }
}

export async function commitHeadImage(previewUri: string): Promise<string> {
  return processAndSave(previewUri);
}

export async function requestGalleryPermission(): Promise<boolean> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
}

export async function requestCameraPermission(): Promise<boolean> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  return status === 'granted';
}

export async function pickHeadFromGallery(): Promise<PickHeadResult> {
  const granted = await requestGalleryPermission();
  if (!granted) return { ok: false, reason: 'permission' };
  return pickImageRaw('gallery');
}

export async function pickHeadFromCamera(): Promise<PickHeadResult> {
  const granted = await requestCameraPermission();
  if (!granted) return { ok: false, reason: 'permission' };
  return pickImageRaw('camera');
}

export async function removeSavedHeadImage(): Promise<void> {
  const path = getCustomHeadPath();
  const info = await FileSystem.getInfoAsync(path);
  if (info.exists) {
    await FileSystem.deleteAsync(path, { idempotent: true });
  }
}

export async function resolveCustomHeadUri(storedUri: string | null): Promise<string | null> {
  if (!storedUri) return null;
  const exists = await customHeadExists();
  if (exists) return getCustomHeadPath();
  return null;
}
