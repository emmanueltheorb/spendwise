import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import profilePlaceholder from "@/assets/images/profile_icon.png";
import { useFocusEffect } from "expo-router";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import {
  CURRENCY_OPTIONS,
  CurrencyCode,
  getStoredCurrency,
  setStoredCurrency,
} from "@/services/currency-service";

const ProfileScreen = () => {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>("NGN");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadCurrency = async () => {
        setIsLoading(true);
        const current = await getStoredCurrency();
        if (isActive) {
          setSelectedCurrency(current);
          setIsLoading(false);
        }
      };

      loadCurrency();

      return () => {
        isActive = false;
      };
    }, []),
  );

  const handleSelectCurrency = async (code: CurrencyCode) => {
    if (code === selectedCurrency || isSaving) return;
    setIsSaving(true);
    setSelectedCurrency(code);
    await setStoredCurrency(code);
    setIsSaving(false);
  };

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.contentWrapper}>
        {/* Top Placeholder Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Image
              source={profilePlaceholder}
              style={styles.profilePic}
              resizeMode="cover"
            />
          </View>
          <View style={styles.profileMeta}>
            <ThemedText type="title" style={styles.profileTitle}>
              My Profile
            </ThemedText>
            <Text style={styles.profileSubtitle}>change your currency below</Text>
          </View>
        </View>

        {/* Simplified Currency Picker */}
        {isLoading ? (
          <ActivityIndicator size="small" color="#2563EB" />
        ) : (
          <View style={styles.list}>
            {CURRENCY_OPTIONS.map((option) => {
              const isSelected = option.code === selectedCurrency;
              return (
                <Pressable
                  key={option.code}
                  style={[styles.row, isSelected && styles.rowSelected]}
                  onPress={() => handleSelectCurrency(option.code)}
                >
                  <Text style={styles.rowLeft}>
                    ({option.symbol}) {option.label}
                  </Text>
                  <Text
                    style={[styles.status, isSelected && styles.statusSelected]}
                  >
                    {isSelected ? "Active" : "Select"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </ThemedView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: 64,
  },
  contentWrapper: {
    width: "100%",
    maxWidth: MaxContentWidth,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: "50%",
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
  },
  profilePic: {
    tintColor: "#FFFFFF",
    width: 30,
    height: 30,
  },
  profileMeta: {
    flex: 1,
  },
  profileTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  profileSubtitle: {
    fontSize: 13,
    color: "#64748B",
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: '#ffff',
    borderColor: "#E2E8F0",
  },
  rowSelected: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },
  rowLeft: {
    fontSize: 15,
    fontWeight: "500",
    color: "#0F172A",
  },
  status: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  statusSelected: {
    color: "#2563EB",
  },
});