import React from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";

export type AppPromptType = "default" | "danger";

interface AppPromptProps {
  visible: boolean;
  type?: AppPromptType;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const DEFAULT_CONTENT: Record<
  AppPromptType,
  {
    title: string;
    message: string;
    icon: string;
    badgeBg: string;
    iconColor: string;
    confirmBg: string;
  }
> = {
  default: {
    title: "Confirm Action",
    message: "Are you sure you want to continue?",
    icon: "?",
    badgeBg: "#DBEAFE",
    iconColor: "#2563EB",
    confirmBg: "#2563EB",
  },
  danger: {
    title: "Delete Item",
    message: "Are you sure you want to delete this item? This action cannot be undone.",
    icon: "!",
    badgeBg: "#FEE2E2",
    iconColor: "#DC2626",
    confirmBg: "#DC2626",
  },
};

export function AppPrompt({
  visible,
  type = "default",
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
}: AppPromptProps) {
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
      onRequestClose={onCancel}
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

          <View style={styles.buttonRow}>
            <Pressable
              style={[
                styles.button,
                {
                  backgroundColor: isDark ? "#374151" : "#E5E7EB",
                },
              ]}
              onPress={onCancel}
            >
              <Text
                style={[
                  styles.cancelButtonText,
                  { color: isDark ? "#F3F4F6" : "#1F2937" },
                ]}
              >
                {cancelText}
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.button,
                { backgroundColor: variant.confirmBg },
              ]}
              onPress={onConfirm}
            >
              <Text style={styles.confirmButtonText}>{confirmText}</Text>
            </Pressable>
          </View>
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
  buttonRow: {
    width: "100%",
    flexDirection: "row",
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});