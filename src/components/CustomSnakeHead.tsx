import React from 'react';
import { Image, View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Direction } from '../types/game';
import { SnakeTongueImage, getTongueOffset } from './SnakeTongueImage';

interface Props {
  uri: string;
  size: number;
  skinColor?: string;
  style?: ViewStyle;
  variant?: 'preview' | 'game';
  showPhoto?: boolean;
  direction?: Direction;
}

export function CustomSnakeHead({
  uri,
  size,
  skinColor = '#1a8f0a',
  style,
  variant = 'preview',
  showPhoto = true,
  direction = 'RIGHT',
}: Props) {
  const headW = size;
  const headH = Math.round(size * 0.95);
  const faceSize = showPhoto && uri ? Math.round(size * 0.92) : Math.round(size * 0.55);
  const dark = shadeColor(skinColor, -35);
  const hasPhoto = showPhoto && !!uri;
  const tongueSize = Math.max(14, Math.round(size * 0.5));
  const tongueLayout = getTongueOffset(direction, headW);

  return (
    <View style={[styles.wrap, { width: headW + tongueLayout.extraW, height: headH + tongueLayout.extraH }, style]}>
      <View style={{ width: headW, height: headH }}>
        <LinearGradient
          colors={[skinColor, dark]}
          style={[
            styles.skull,
            {
              width: headW,
              height: headH,
              borderRadius: headH / 2,
              opacity: hasPhoto ? 0.2 : 1,
            },
          ]}
        />

        <View
          style={[
            styles.faceWindow,
            {
              width: faceSize,
              height: faceSize,
              borderRadius: faceSize / 2,
              top: (headH - faceSize) / 2,
              borderWidth: hasPhoto ? 2 : 2,
              borderColor: hasPhoto ? skinColor : '#fff',
            },
          ]}
        >
          {hasPhoto ? (
            <Image
              source={{ uri }}
              style={[styles.face, { borderRadius: faceSize / 2 }]}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.placeholder, { borderRadius: faceSize / 2 }]}>
              <Text style={{ fontSize: faceSize * 0.45 }}>🐍</Text>
            </View>
          )}
        </View>

        {!hasPhoto && (
          <>
            <View style={[styles.snakeEye, { left: headW * 0.12, top: headH * 0.18 }]}>
              <View style={styles.pupil} />
            </View>
            <View style={[styles.snakeEye, { right: headW * 0.12, top: headH * 0.18 }]}>
              <View style={styles.pupil} />
            </View>
          </>
        )}

        {variant !== 'game' && !hasPhoto && (
          <SnakeTongueImage
            direction={direction}
            size={tongueSize}
            style={tongueLayout.placement}
          />
        )}
      </View>
    </View>
  );
}

function shadeColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  skull: {
    position: 'absolute',
    top: 0,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  faceWindow: {
    position: 'absolute',
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: '#111',
    zIndex: 2,
  },
  face: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2a4a2a',
  },
  snakeEye: {
    position: 'absolute',
    width: 11,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  pupil: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#111',
  },
});
