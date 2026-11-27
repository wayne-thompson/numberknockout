import React, { useState } from "react";
import { StyleSheet, View, Text, TextInput, Pressable, ActivityIndicator, ImageBackground, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { useUser } from "@/context/UserContext";
import { GameColors, Spacing, BorderRadius, Typography } from "@/constants/theme";

import authBackground from "../../assets/images/auth-background.png";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { login, register } = useUser();
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const buttonScale = useSharedValue(1);

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handlePressIn = () => {
    buttonScale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handleContinue = async () => {
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setError("Please enter your name");
      return;
    }

    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }

    setIsLoading(true);
    setError("");

    const username = trimmedName.toLowerCase().replace(/\s+/g, "_") + "_" + Date.now();
    
    const success = await register(username, trimmedName);
    
    if (!success) {
      setError("Something went wrong. Please try again.");
    }
    
    setIsLoading(false);
  };

  return (
    <ImageBackground
      source={authBackground}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={[styles.overlay, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <View style={styles.spacer} />

        <View style={styles.formSection}>
          <Text style={styles.subtitle}>What should we call you?</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={displayName}
            onChangeText={(text) => {
              setDisplayName(text);
              setError("");
            }}
            autoCapitalize="words"
            autoCorrect={false}
            maxLength={20}
            testID="input-display-name"
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <AnimatedPressable
            onPress={handleContinue}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[styles.continueButton, buttonAnimatedStyle]}
            disabled={isLoading}
            testID="button-continue"
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.continueButtonText}>LET'S GO</Text>
            )}
          </AnimatedPressable>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
  },
  spacer: {
    flex: 1,
  },
  formSection: {
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing["2xl"],
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  input: {
    width: "100%",
    maxWidth: 300,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    fontSize: 18,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 14,
    marginBottom: Spacing.md,
  },
  continueButton: {
    backgroundColor: GameColors.primary,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["4xl"],
    borderRadius: BorderRadius.full,
    marginTop: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
});
