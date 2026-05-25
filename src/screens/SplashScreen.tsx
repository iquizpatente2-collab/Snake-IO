import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme, fonts } from '../constants/theme';

const splashImage = require('../../assets/splash.png');

interface Props {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: Props) {
  const scale = useRef(new Animated.Value(0.3)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ]),
    ).start();

    const timer = setTimeout(onFinish, 3200);
    return () => clearTimeout(timer);
  }, [scale, opacity, glow, onFinish]);

  const glowOpacity = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  return (
    <LinearGradient colors={[theme.gradientStart, theme.gradientMid, theme.gradientEnd]} style={styles.container}>
      <Animated.View style={[styles.logoWrap, { transform: [{ scale }], opacity }]}>
        <Animated.View style={[styles.imageGlow, { opacity: glowOpacity }]}>
          <Image source={splashImage} style={styles.splashImage} resizeMode="cover" />
        </Animated.View>
        <Text style={styles.title}>Queen Cobra Zainab</Text>
        <Text style={styles.welcome}>Hey, you snake in human form… welcome to your kingdom! 😄</Text>
      </Animated.View>
      <Animated.Text style={[styles.loading, { opacity }]}>
        Loading...
      </Animated.Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  imageGlow: {
    width: 168,
    height: 168,
    borderRadius: 34,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: theme.accent,
    shadowColor: theme.accent,
    shadowRadius: 18,
    shadowOpacity: 0.9,
    shadowOffset: { width: 0, height: 0 },
    elevation: 12,
    overflow: 'hidden',
  },
  splashImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: theme.accent,
    letterSpacing: 1,
    textAlign: 'center',
    textShadowColor: theme.accent,
    textShadowRadius: 16,
  },
  welcome: {
    color: theme.text,
    fontSize: fonts.body,
    marginTop: 14,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '600',
  },
  loading: {
    position: 'absolute',
    bottom: 60,
    color: theme.textMuted,
    fontSize: fonts.small,
  },
});
