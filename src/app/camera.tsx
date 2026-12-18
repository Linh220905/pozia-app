import { Ionicons } from '@expo/vector-icons';
import {
  CameraView,
  useCameraPermissions,
  type CameraType,
  type FlashMode,
} from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { PaywallModal } from '@/components/PaywallModal';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/design';
import {
  useAppState,
  type LookPreset,
  type RingLightColor,
} from '@/context/AppStateContext';
import { useSubscription } from '@/context/SubscriptionContext';
import { getPoses, type PoseItem } from '@/data/poses';
import { tr } from '@/i18n';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const OPACITY_SLIDER_WIDTH = 120;

type TimerOption = 0 | 3 | 10;
type OverlayMode = 'ghost' | 'outline';

const RING_COLORS: Record<RingLightColor, string | null> = {
  off: null,
  white: 'rgba(255, 255, 255, 0.92)',
  pink: 'rgba(244, 165, 184, 0.92)',
  sunset: 'rgba(255, 159, 104, 0.92)',
  ice: 'rgba(168, 224, 255, 0.92)',
  violet: 'rgba(199, 168, 255, 0.92)',
};

const RING_ORDER: RingLightColor[] = ['off', 'white', 'pink', 'sunset', 'ice', 'violet'];

const LOOK_TINTS: Record<LookPreset, string | null> = {
  original: null,
  clean: 'rgba(255, 255, 255, 0.06)',
  film: 'rgba(218, 198, 165, 0.12)',
  golden: 'rgba(255, 190, 110, 0.14)',
  moody: 'rgba(20, 28, 42, 0.22)',
  noir: 'rgba(12, 12, 14, 0.30)',
};

const LOOK_ORDER: LookPreset[] = ['original', 'clean', 'film', 'golden', 'moody', 'noir'];

export default function CameraScreen() {
  const { poseId } = useLocalSearchParams<{ poseId?: string }>();
  const { isPro } = useSubscription();
  const {
    ringLight,
    setRingLight,
    lookPreset,
    setLookPreset,
    lastCapturedUri,
    setLastCapturedUri,
  } = useAppState();

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();

  const cameraRef = useRef<CameraView | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  const initialPose = useMemo(
    () => getPoses().find((p) => p.id === poseId) ?? getPoses()[0],
    [poseId]
  );

  const [activePose, setActivePose] = useState<PoseItem>(initialPose);
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('ghost');
  const [customOverlayUri, setCustomOverlayUri] = useState<string | null>(null);

  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [showGrid, setShowGrid] = useState(false);
  const [flippedX, setFlippedX] = useState(false);

  const [timerMode, setTimerMode] = useState<TimerOption>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [paywallVisible, setPaywallVisible] = useState(false);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const overlayOpacity = useSharedValue(0.55);
  const [opacityPercent, setOpacityPercent] = useState(55);
  const sliderStartOpacity = useSharedValue(0.55);

  const shutterFlashOpacity = useSharedValue(0);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2200);
  }, []);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    });

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      savedScale.value = scale.value;
    })
    .onUpdate((e) => {
      const next = Math.max(0.45, Math.min(2.4, savedScale.value * e.scale));
      scale.value = next;
    });

  const overlayGesture = Gesture.Simultaneous(panGesture, pinchGesture);

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
      { scaleX: flippedX ? -1 : 1 },
    ],
  }));

  const opacitySliderGesture = Gesture.Pan()
    .onStart(() => {
      sliderStartOpacity.value = overlayOpacity.value;
    })
    .onUpdate((e) => {
      const delta = e.translationX / OPACITY_SLIDER_WIDTH;
      const next = Math.max(0.1, Math.min(1.0, sliderStartOpacity.value + delta));
      overlayOpacity.value = next;
      runOnJS(setOpacityPercent)(Math.round(next * 100));
    });

  const opacityFillStyle = useAnimatedStyle(() => ({
    width: `${Math.round(overlayOpacity.value * 100)}%`,
  }));

  const shutterFlashStyle = useAnimatedStyle(() => ({
    opacity: shutterFlashOpacity.value,
  }));

  const resetOverlayTransform = () => {
    translateX.value = withTiming(0, { duration: 200 });
    translateY.value = withTiming(0, { duration: 200 });
    scale.value = withTiming(1, { duration: 200 });
    setFlippedX(false);
    const baseOp = overlayMode === 'ghost' ? 0.55 : 0.85;
    overlayOpacity.value = baseOp;
    setOpacityPercent(Math.round(baseOp * 100));
  };

  const toggleOverlayMode = (mode: OverlayMode) => {
    setCustomOverlayUri(null);
    setOverlayMode(mode);
    const nextOp = mode === 'ghost' ? 0.55 : 0.85;
    overlayOpacity.value = nextOp;
    setOpacityPercent(Math.round(nextOp * 100));
  };

  const capturePhoto = useCallback(async () => {
    shutterFlashOpacity.value = withSequence(
      withTiming(0.85, { duration: 60 }),
      withTiming(0, { duration: 220 })
    );

    if (!cameraRef.current || !cameraReady) {
      showToast('Studio preview mode — captured locally');
      return;
    }

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.92 });
      if (!photo?.uri) return;

      setLastCapturedUri(photo.uri);

      if (Platform.OS !== 'web') {
        let hasMediaPerm = mediaPermission?.granted;
        if (!hasMediaPerm) {
          const req = await requestMediaPermission();
          hasMediaPerm = req.granted;
        }
        if (hasMediaPerm) {
          await MediaLibrary.saveToLibraryAsync(photo.uri);
          showToast('Saved to Photos');
        } else {
          showToast('Captured (library permission needed to save)');
        }
      } else {
        showToast('Photo captured');
      }
    } catch {
      showToast('Unable to capture photo');
    }
  }, [
    cameraReady,
    mediaPermission?.granted,
    requestMediaPermission,
    setLastCapturedUri,
    showToast,
    shutterFlashOpacity,
  ]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      capturePhoto();
      return;
    }
    const timeout = setTimeout(() => {
      setCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => clearTimeout(timeout);
  }, [countdown, capturePhoto]);

  const handleShutterPress = () => {
    if (countdown !== null) {
      setCountdown(null);
      return;
    }
    if (timerMode > 0) {
      setCountdown(timerMode);
    } else {
      capturePhoto();
    }
  };

  const cycleFlash = () => {
    setFlash((prev) => (prev === 'off' ? 'on' : prev === 'on' ? 'auto' : 'off'));
  };

  const cycleTimer = () => {
    setTimerMode((prev) => (prev === 0 ? 3 : prev === 3 ? 10 : 0));
  };

  const cycleRingLight = () => {
    const idx = RING_ORDER.indexOf(ringLight);
    const next = RING_ORDER[(idx + 1) % RING_ORDER.length];
    setRingLight(next);
    showToast(next === 'off' ? 'Ring Light Off' : `Ring Light: ${next.toUpperCase()}`);
  };

  const cycleLook = () => {
    const idx = LOOK_ORDER.indexOf(lookPreset);
    const next = LOOK_ORDER[(idx + 1) % LOOK_ORDER.length];
    setLookPreset(next);
    showToast(`Look: ${next.toUpperCase()}`);
  };

  const handleCustomOverlay = async () => {
    if (!isPro) {
      setPaywallVisible(true);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setCustomOverlayUri(result.assets[0].uri);
      overlayOpacity.value = 0.45;
      setOpacityPercent(45);
      showToast('Custom overlay loaded — pinch or drag to align');
    }
  };

  const handleSelectPoseFromTray = (pose: PoseItem) => {
    if (pose.isPro && !isPro) {
      setPaywallVisible(true);
      return;
    }
    setCustomOverlayUri(null);
    setActivePose(pose);
  };

  const activeCountdownTip = useMemo(() => {
    if (countdown === null || timerMode !== 10) return null;
    const elapsed = 10 - countdown;
    const tipIndex = Math.min(2, Math.floor(elapsed / 3.4));
    return activePose.tips[tipIndex];
  }, [activePose.tips, countdown, timerMode]);

  const isWebWithoutCamera = Platform.OS === 'web';
  const hasPermission = cameraPermission?.granted;
  const ringBorderColor = RING_COLORS[ringLight];
  const lookTintColor = LOOK_TINTS[lookPreset];

  const activeOverlaySource = customOverlayUri
    ? { uri: customOverlayUri }
    : overlayMode === 'ghost'
    ? activePose.ghostImage
    : activePose.contourImage;

  return (
    <View style={styles.container}>
      {isWebWithoutCamera || !hasPermission ? (
        <View style={styles.studioFallback}>
          <View style={styles.studioGlow} />
          <Text style={styles.studioLabel}>STUDIO PREVIEW</Text>
          {!isWebWithoutCamera && !hasPermission ? (
            <Pressable onPress={requestCameraPermission} style={styles.grantPermBtn}>
              <Text style={styles.grantPermText}>Enable Camera Access</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          flash={flash}
          onCameraReady={() => setCameraReady(true)}
        />
      )}

      {/* Look Preset Tint */}
      {lookTintColor ? (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: lookTintColor }]}
        />
      ) : null}

      {/* Rule of Thirds Grid */}
      {showGrid && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={[styles.gridLineV, { left: '33.33%' }]} />
          <View style={[styles.gridLineV, { left: '66.66%' }]} />
          <View style={[styles.gridLineH, { top: '33.33%' }]} />
          <View style={[styles.gridLineH, { top: '66.66%' }]} />
        </View>
      )}

      {/* Floating Overlay (Ghost Mannequin / White Contour / Custom) */}
      <View style={styles.overlayStage} pointerEvents="box-none">
        <GestureDetector gesture={overlayGesture}>
          <Animated.View style={[styles.overlayWrapper, overlayAnimatedStyle]}>
            <Image
              source={activeOverlaySource}
              style={styles.overlayImage}
              resizeMode="contain"
            />
          </Animated.View>
        </GestureDetector>
      </View>

      {/* Screen Ring Light Glow Border */}
      {ringBorderColor ? (
        <View
          pointerEvents="none"
          style={[styles.ringLightFrame, { borderColor: ringBorderColor }]}
        />
      ) : null}

      {/* Shutter Flash Feedback */}
      <Animated.View
        pointerEvents="none"
        style={[styles.shutterFlash, shutterFlashStyle]}
      />

      {/* Countdown & Live Micro-Tip */}
      {countdown !== null && (
        <View style={styles.countdownOverlay} pointerEvents="none">
          <Text style={styles.countdownNumber}>{countdown}</Text>
          {activeCountdownTip ? (
            <View style={styles.liveTipPill}>
              <View style={styles.roseDot} />
              <Text style={styles.liveTipText}>{activeCountdownTip}</Text>
            </View>
          ) : null}
        </View>
      )}

      {/* Top Bar */}
      <SafeAreaView style={styles.topControls} pointerEvents="box-none">
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.circleControl} hitSlop={8}>
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </Pressable>

          <View style={styles.topRightControls}>
            <Pressable
              onPress={cycleRingLight}
              style={[
                styles.circleControl,
                ringLight !== 'off' && styles.circleControlActive,
              ]}
            >
              <Ionicons
                name="sunny-outline"
                size={19}
                color={ringLight !== 'off' ? COLORS.roseBright : '#FFFFFF'}
              />
            </Pressable>

            <Pressable onPress={cycleFlash} style={styles.pillControl}>
              <Ionicons
                name={flash === 'off' ? 'flash-off-outline' : 'flash-outline'}
                size={17}
                color={flash === 'on' ? COLORS.roseBright : '#FFFFFF'}
              />
              <Text style={styles.pillControlText}>{flash.toUpperCase()}</Text>
            </Pressable>

            <Pressable
              onPress={() => setShowGrid((g) => !g)}
              style={[styles.circleControl, showGrid && styles.circleControlActive]}
            >
              <Ionicons
                name="grid-outline"
                size={18}
                color={showGrid ? COLORS.roseBright : '#FFFFFF'}
              />
            </Pressable>

            <Pressable
              onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
              style={styles.circleControl}
            >
              <Ionicons name="camera-reverse-outline" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        {toastMessage ? (
          <View style={styles.toastPill}>
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        ) : null}
      </SafeAreaView>

      {/* Bottom Controls */}
      <SafeAreaView style={styles.bottomControls} pointerEvents="box-none">
        {/* Mode & Look Switch Row */}
        <View style={styles.modeRow}>
          <View style={styles.modeSwitcher}>
            <Pressable
              onPress={() => toggleOverlayMode('ghost')}
              style={[
                styles.modePill,
                !customOverlayUri && overlayMode === 'ghost' && styles.modePillActive,
              ]}
            >
              <Text
                style={[
                  styles.modePillText,
                  !customOverlayUri && overlayMode === 'ghost' && styles.modePillTextActive,
                ]}
              >
                {tr('Ma-nơ-canh', 'Mannequin')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => toggleOverlayMode('outline')}
              style={[
                styles.modePill,
                !customOverlayUri && overlayMode === 'outline' && styles.modePillActive,
              ]}
            >
              <Text
                style={[
                  styles.modePillText,
                  !customOverlayUri && overlayMode === 'outline' && styles.modePillTextActive,
                ]}
              >
                {tr('Viền nét', 'Outline')}
              </Text>
            </Pressable>
          </View>

          <Pressable onPress={cycleLook} style={styles.lookChip}>
            <Ionicons name="color-filter-outline" size={14} color={COLORS.roseBright} />
            <Text style={styles.lookChipText}>
              {lookPreset === 'original' ? 'Look' : lookPreset.toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* Overlay Adjustments Row */}
        <View style={styles.adjustRow}>
          <View style={styles.adjustGroup}>
            <Pressable
              onPress={() => setFlippedX((v) => !v)}
              style={[styles.miniBtn, flippedX && styles.miniBtnActive]}
            >
              <Ionicons name="swap-horizontal-outline" size={16} color="#FFFFFF" />
            </Pressable>
            <Pressable onPress={resetOverlayTransform} style={styles.miniBtn}>
              <Ionicons name="refresh-outline" size={16} color="#FFFFFF" />
            </Pressable>
          </View>

          <GestureDetector gesture={opacitySliderGesture}>
            <View style={styles.sliderContainer}>
              <Ionicons name="eye-outline" size={14} color="#8E8E93" />
              <View style={styles.sliderTrack}>
                <Animated.View style={[styles.sliderFill, opacityFillStyle]} />
              </View>
              <Text style={styles.sliderPct}>{opacityPercent}%</Text>
            </View>
          </GestureDetector>

          <Pressable
            onPress={customOverlayUri ? () => setCustomOverlayUri(null) : handleCustomOverlay}
            style={[styles.customBtn, customOverlayUri && styles.customBtnActive]}
          >
            <Ionicons
              name={customOverlayUri ? 'close-circle-outline' : 'image-outline'}
              size={14}
              color={isPro ? COLORS.roseBright : '#FFFFFF'}
            />
            <Text style={styles.customBtnText}>
              {customOverlayUri ? 'Clear' : isPro ? 'Custom' : 'Custom PRO'}
            </Text>
          </Pressable>
        </View>

        {/* Quick Pose Switcher Tray */}
        <FlatList
          horizontal
          data={getPoses().slice(0, 30)}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.trayList}
          renderItem={({ item }) => {
            const selected = !customOverlayUri && item.id === activePose.id;
            const locked = item.isPro && !isPro;
            return (
              <Pressable
                onPress={() => handleSelectPoseFromTray(item)}
                style={[styles.trayItem, selected && styles.trayItemSelected]}
              >
                <Image
                  source={item.cardImage}
                  style={[styles.trayImage, locked && { opacity: 0.45 }]}
                  resizeMode="cover"
                />
                {locked && (
                  <View style={styles.trayLock}>
                    <Ionicons name="lock-closed" size={10} color={COLORS.roseBright} />
                  </View>
                )}
              </Pressable>
            );
          }}
        />

        {/* Shutter Bar */}
        <View style={styles.shutterBar}>
          <View style={styles.shutterSide}>
            {lastCapturedUri ? (
              <Image source={{ uri: lastCapturedUri }} style={styles.thumbPreview} />
            ) : (
              <View style={styles.thumbPlaceholder} />
            )}
          </View>

          <Pressable
            onPress={handleShutterPress}
            style={({ pressed }) => [
              styles.shutterOuter,
              pressed && { transform: [{ scale: 0.94 }] },
            ]}
          >
            <View
              style={[
                styles.shutterInner,
                countdown !== null && styles.shutterInnerCounting,
              ]}
            />
          </Pressable>

          <View style={styles.shutterSide}>
            <Pressable
              onPress={cycleTimer}
              style={[styles.timerPill, timerMode > 0 && styles.timerPillActive]}
            >
              <Ionicons
                name="timer-outline"
                size={16}
                color={timerMode > 0 ? COLORS.roseBright : '#FFFFFF'}
              />
              <Text
                style={[
                  styles.timerText,
                  timerMode > 0 && { color: COLORS.roseBright },
                ]}
              >
                {timerMode === 0 ? tr('Tắt', 'Off') : `${timerMode}s`}
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>

      <PaywallModal visible={paywallVisible} onClose={() => setPaywallVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  studioFallback: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0D0D10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  studioGlow: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(244, 165, 184, 0.06)',
  },
  studioLabel: {
    position: 'absolute',
    top: '44%',
    ...TYPOGRAPHY.overline,
    color: 'rgba(255,255,255,0.2)',
  },
  grantPermBtn: {
    position: 'absolute',
    bottom: 260,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  grantPermText: { ...TYPOGRAPHY.caption, color: '#0B0B0B', fontWeight: '700' },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  overlayStage: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayWrapper: { alignItems: 'center', justifyContent: 'center' },
  overlayImage: {
    width: SCREEN_WIDTH * 0.84,
    height: SCREEN_WIDTH * 1.12,
  },
  ringLightFrame: {
    ...StyleSheet.absoluteFill,
    borderWidth: 16,
    opacity: 0.9,
  },
  shutterFlash: { ...StyleSheet.absoluteFill, backgroundColor: '#FFFFFF' },
  countdownOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    paddingHorizontal: SPACING.xl,
  },
  countdownNumber: {
    fontSize: 88,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  liveTipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(11,11,11,0.84)',
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  roseDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: COLORS.rose },
  liveTipText: { ...TYPOGRAPHY.headline, fontSize: 14, color: '#FFFFFF' },
  topControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    alignItems: 'center',
    gap: 10,
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRightControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  circleControl: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(11,11,11,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleControlActive: {
    borderColor: COLORS.roseBorder,
    backgroundColor: 'rgba(244,165,184,0.2)',
  },
  pillControl: {
    height: 38,
    paddingHorizontal: 11,
    borderRadius: 19,
    backgroundColor: 'rgba(11,11,11,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pillControlText: { fontSize: 11, fontWeight: '600', color: '#FFFFFF' },
  toastPill: {
    backgroundColor: 'rgba(22,22,24,0.9)',
    borderWidth: 1,
    borderColor: '#262628',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  toastText: { ...TYPOGRAPHY.caption, color: '#FFFFFF' },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(11,11,11,0.78)',
    paddingTop: 10,
    paddingBottom: 14,
    gap: 10,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
  },
  modeSwitcher: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkSurface,
    borderRadius: RADIUS.pill,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
  },
  modePill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  modePillActive: { backgroundColor: '#FFFFFF' },
  modePillText: { fontSize: 12, fontWeight: '600', color: '#8E8E93' },
  modePillTextActive: { color: '#0B0B0B' },
  lookChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.darkSurface,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
  },
  lookChipText: { fontSize: 11.5, fontWeight: '600', color: '#FFFFFF' },
  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  adjustGroup: { flexDirection: 'row', gap: 6 },
  miniBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.darkSurface,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniBtnActive: {
    borderColor: COLORS.roseBorder,
    backgroundColor: COLORS.roseMuted,
  },
  sliderContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.darkSurface,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
    paddingHorizontal: 10,
    height: 32,
  },
  sliderTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.16)',
    overflow: 'hidden',
  },
  sliderFill: { height: '100%', backgroundColor: COLORS.rose, borderRadius: 2 },
  sliderPct: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8E8E93',
    width: 34,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  customBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.darkSurface,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
  },
  customBtnActive: {
    borderColor: COLORS.roseBorder,
    backgroundColor: COLORS.roseMuted,
  },
  customBtnText: { fontSize: 11, fontWeight: '600', color: '#FFFFFF' },
  trayList: { paddingHorizontal: SPACING.md, gap: 8 },
  trayItem: {
    width: 48,
    height: 62,
    borderRadius: 10,
    backgroundColor: COLORS.darkSurface,
    borderWidth: 1.5,
    borderColor: COLORS.darkBorder,
    overflow: 'hidden',
    position: 'relative',
  },
  trayItemSelected: { borderColor: COLORS.rose },
  trayImage: { width: '100%', height: '100%' },
  trayLock: {
    position: 'absolute',
    top: 3,
    right: 3,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 8,
    padding: 2,
  },
  shutterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: 2,
  },
  shutterSide: { width: 68, alignItems: 'center', justifyContent: 'center' },
  thumbPreview: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  thumbPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
  },
  shutterOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FFFFFF',
  },
  shutterInnerCounting: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: COLORS.rose,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.darkSurface,
    borderWidth: 1,
    borderColor: COLORS.darkBorder,
  },
  timerPillActive: {
    borderColor: COLORS.roseBorder,
    backgroundColor: COLORS.roseMuted,
  },
  timerText: { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
});
