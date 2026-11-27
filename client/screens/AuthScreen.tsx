import React, { useState } from "react";
import { StyleSheet, View, Text, TextInput, ActivityIndicator, ImageBackground } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useUser } from "@/context/UserContext";
import { GameColors, GameFonts, Spacing, BorderRadius } from "@/constants/theme";
import { ChunkyButton } from "@/components/ui/ChunkyButton";

import authBackground from "../../assets/images/auth-background.png";

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { login, register } = useUser();
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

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
            placeholderTextColor="rgba(30,42,74,0.35)"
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

          {isLoading ? (
            <ActivityIndicator color={GameColors.primary} style={styles.loader} />
          ) : (
            <ChunkyButton
              label="LET'S GO!"
              icon="arrow-right"
              color={GameColors.accent}
              onPress={handleContinue}
              testID="button-continue"
              style={styles.continueButton}
            />
          )}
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
    paddingBottom: Spacing.xl,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    backgroundColor: GameColors.background,
    borderWidth: 3,
    borderColor: GameColors.ink,
  },
  subtitle: {
    fontFamily: GameFonts.display,
    fontSize: 24,
    color: GameColors.ink,
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  input: {
    width: "100%",
    maxWidth: 300,
    backgroundColor: "#FFFFFF",
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    fontSize: 20,
    fontFamily: GameFonts.heavy,
    color: GameColors.ink,
    textAlign: "center",
    marginBottom: Spacing.md,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
  },
  errorText: {
    fontFamily: GameFonts.bold,
    color: GameColors.error,
    fontSize: 14,
    marginBottom: Spacing.sm,
  },
  continueButton: {
    width: "100%",
    maxWidth: 300,
    marginTop: Spacing.sm,
  },
  loader: {
    marginTop: Spacing.lg,
    height: 56,
  },
});
