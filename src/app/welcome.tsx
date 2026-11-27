import { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  useColorScheme,
} from "react-native";
import { router } from "expo-router";
import { useWelcome } from "../context/welcome-context";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import spendWiseLogo from "@/assets/images/spendwise-logo.png";
import { Colors } from "@/constants/theme";

export default function WelcomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const colors = Colors[isDark ? "dark" : "light"];

  const styles = createStyles(isDark);

  const { markWelcomeSeen } = useWelcome();
  const [submitting, setSubmitting] = useState(false);

  async function handleGetStarted() {
    if (submitting) return;
    setSubmitting(true);
    try {
      await markWelcomeSeen();
      router.replace("/(tabs)");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.logoBadge}>
          <Image
            source={spendWiseLogo}
            style={styles.logo}
            resizeMode="cover"
          />
        </View>
          
      </View>

      <View style={styles.footer}>
        <ThemedText style={styles.text}>
          Keep track of your spending and control your cashflow
        </ThemedText>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && !submitting && styles.buttonPressed,
            submitting && styles.buttonDisabled,
          ]}
          onPress={handleGetStarted}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Get Started"
        >
          <ThemedText style={styles.buttonText}>
            {submitting ? "Setting up..." : "Get Started"}
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

function createStyles(
  isDark: boolean
) {
  const accentBg = isDark ? "#FFFFFF" : "#111111";
  const accentText = isDark ? "#111111" : "#FFFFFF";
  const mutedText = isDark ? "#A1A1AA" : "#52525B";
  const badgeBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(17,17,17,0.05)";

  return StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "space-between",
      paddingHorizontal: 24,
      paddingTop: 48,
      paddingBottom: 100,
    },
    hero: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      gap: 16,
    },
    logoBadge: {
      width: 150,
      height: 150,
      borderRadius: 28,
      backgroundColor: badgeBg,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    logo: {
      width: 120,
      height: 120,
      tintColor: isDark ? "#FFFFFF" : "#111111",
    },
    text: {
      fontSize: 15,
      lineHeight: 22,
      textAlign: "center",
      alignSelf: 'center',
      maxWidth: 320,
      marginBottom: 30,
    },
    footer: {
      width: "100%",
    },
    button: {
      backgroundColor: accentBg,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.99 }],
    },
    buttonDisabled: {
      opacity: 0.6,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: "600",
      color: accentText,
    },
  });
}