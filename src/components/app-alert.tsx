import React from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";

export type AppAlertType = "success" | "error";

interface AppAlertProps {
  visible: boolean;
  type: AppAlertType;
  title?: string;
  message?: string;
  buttonText?: string;
  onClose: () => void;
}

const DEFAULT_CONTENT: Record<
  AppAlertType,
  {
    title: string;
    message: string;
    icon: string;
    badgeBg: string;
    iconColor: string;
  }
> = {
  success: {
    title: "Success",
    message: "Worked Successfully!",
    icon: "✓",
    badgeBg: "#DCFCE7",
    iconColor: "#16A34A",
  },
  error: {
    title: "Error",
    message: "Something went wrong",
    icon: "✕",
    badgeBg: "#FEE2E2",
    iconColor: "#DC2626",
  },
};

export function AppAlert({
  visible,
  type,
  title,
  message,
  buttonText = "OK",
  onClose,
}: AppAlertProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const variant = DEFAULT_CONTENT[type];
  const resolvedTitle = title ?? variant.title;
  const resolvedMessage = message ?? variant.message;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#1b1b1b" : "#ffffff",
              borderColor: isDark ? "#374151" : "#E5E7EB",
            },
          ]}
        >
          <View style={[styles.badge, { backgroundColor: variant.badgeBg }]}>
            <Text style={[styles.icon, { color: variant.iconColor }]}>
              {variant.icon}
            </Text>
          </View>

          <Text
            style={[
              styles.title,
              { color: isDark ? "#F9FAFB" : "#111827" },
            ]}
          >
            {resolvedTitle}
          </Text>

          <Text
            style={[
              styles.message,
              { color: isDark ? "#D1D5DB" : "#4B5563" },
            ]}
          >
            {resolvedMessage}
          </Text>

          <Pressable style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>{buttonText}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 14,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  icon: {
    fontSize: 22,
    fontWeight: "700",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
    textAlign: "center",
  },
  message: {
    maxWidth: 250,
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 20,
  },
  button: {
    width: "100%",
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});