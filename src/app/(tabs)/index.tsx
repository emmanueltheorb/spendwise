import React, { useCallback, useState, useRef, useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Button,
} from "react-native";
import { useFocusEffect, useRouter, Stack } from "expo-router";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import reloadIcon from "@/assets/images/reload-icon.png";
import {
  BalanceRecord,
  loadTransactionHistory,
  syncBalanceRecords,
  Transaction,
} from "@/services/transactionService";
import {
  CurrencyCode,
  formatConvertedAmount,
  getStoredCurrency,
} from "@/services/currency-service";
import { router } from "expo-router";
import { useWelcome } from "@/context/welcome-context";
import { AppAlert } from "@/components/app-alert";

const MAX_HOME_TRANSACTIONS = 5;

const formatCurrency = (value: number) =>
  value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatShortDate = (date: Date) =>
  date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

const HomeScreen = () => {
  const router = useRouter();

  const { resetWelcome } = useWelcome();
  const [resetting, setResetting] = useState(false);

  async function handleResetWelcome() {
    if (resetting) return;
    setResetting(true);
    try {
      await resetWelcome();
      router.replace("/welcome");
    } finally {
      setResetting(false);
    }
  }

  const [currency, setCurrency] = useState<CurrencyCode>("NGN");

  const [records, setRecords] = useState<BalanceRecord>({
    balance: 0,
    totalIncome: 0,
    totalExpense: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const isMountedRef = useRef(true);
  const [alertVisible, setAlertVisible] = useState(false);
  const [syncErrorVisible, setSyncErrorVisible] = useState(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadHomeData = useCallback(async () => {
    try {
      setLoadError(false);
      setAlertVisible(false);
      setSyncErrorVisible(false);
      setIsLoading(true);

      const [syncResult, allTransactions, activeCurrency] = await Promise.all([
        syncBalanceRecords(),
        loadTransactionHistory(),
        getStoredCurrency(),
      ]);

      if (!isMountedRef.current) return;

      setCurrency(activeCurrency);
      if (syncResult.success && syncResult.updatedRecord) {
        setRecords(syncResult.updatedRecord);
      } else {
        if (!isMountedRef.current) return;
        setSyncErrorVisible(true);
      }
      setRecentTransactions(allTransactions.slice(0, MAX_HOME_TRANSACTIONS));
      setIsLoading(false);
    } catch (error) {
      if (!isMountedRef.current) return;

      setAlertVisible(true);
      setLoadError(true);
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {

      loadHomeData();

    }, [loadHomeData]),
  );

  const renderTransactionItem = ({ item }: { item: Transaction }) => {
    const isIncome = item.type === "income";

    return (
      <View style={styles.txRow}>
        <View style={styles.txLeft}>
          <View
            style={[
              styles.categoryDot,
              { backgroundColor: isIncome ? "#DCFCE7" : "#FEE2E2" },
            ]}
          >
            <Text
              style={[
                styles.categoryBadgeText,
                { color: isIncome ? "#15803D" : "#B91C1C" },
              ]}
            >
              {item.category.slice(0, 2).toUpperCase()}
            </Text>
          </View>

          <View style={styles.txMeta}>
            <Text style={styles.txTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.txSubtitle}>
              {item.category} · {formatShortDate(item.date)}
            </Text>
          </View>
        </View>

        <Text
          style={[styles.txAmount, { color: isIncome ? "#16A34A" : "#DC2626" }]}
        >
          {isIncome ? "+" : "-"}
          {formatConvertedAmount(item.amount, currency)}
        </Text>
      </View>
    );
  };

  return (
    <ThemedView style={styles.screen}>
      <View style={styles.contentWrapper}>
        {/* Top Banking Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.cardTopRow}>
            <Text style={styles.cardLabel}>Total Balance</Text>
            <Pressable
              style={styles.quickAddButton}
              onPress={() => router.push("/form")}
            >
              <Text style={styles.quickAddText}>+ Add</Text>
            </Pressable>
          </View>

          <Text style={styles.balanceValue}>
            {/* {formatCurrency(records.balance)} */}
            {formatConvertedAmount(records.balance, currency)}
          </Text>

          <View style={styles.summaryRow}>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Income</Text>
              <Text style={styles.incomeValue}>
                {/* +{formatCurrency(records.totalIncome)} */}+
                {formatConvertedAmount(records.totalIncome, currency)}
              </Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Expenses</Text>
              <Text style={styles.expenseValue}>
                {/* -{formatCurrency(records.totalExpense)} */}-
                {formatConvertedAmount(records.totalExpense, currency)}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Transactions Section */}
        <View style={styles.sectionHeader}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Recent Transactions
          </ThemedText>
        </View>

        {isLoading && !loadError ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="small" color="#2563EB" />
          </View>
        ) : !isLoading && loadError ? (
          <View style={styles.emptyState}>
            <TouchableOpacity
              onPress={() => {
                loadHomeData();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Retry loading"
            >
              <Image
                source={reloadIcon}
                style={styles.retryIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={recentTransactions}
            keyExtractor={(item) => item.id}
            renderItem={renderTransactionItem}
            scrollEnabled={false}
            contentContainerStyle={styles.listContainer}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No transactions yet</Text>
                <Text style={styles.emptySubtext}>
                  Tap "+ Add" above to record your first income or expense.
                </Text>
              </View>
            }
            ListFooterComponent={
              <Pressable
                style={styles.seeAllButton}
                onPress={() => router.push("/transaction-list")}
              >
                <Text style={styles.seeAllText}>See all transactions</Text>
              </Pressable>
            }
          />
        )}
      </View>

      {/* <Button
        title="Reset Welcome Flow"
        onPress={handleResetWelcome}
        disabled={resetting}
      /> */}
      <AppAlert
        visible={alertVisible}
        type="error"
        message="Failed to Load transactions. Check your internet connection."
        onClose={() => setAlertVisible(false)}
      />

      <AppAlert
        visible={syncErrorVisible}
        type="error"
        message="Failed to sync transactions."
        onClose={() => setSyncErrorVisible(false)}
      />
    </ThemedView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: 80,
    paddingBottom: 0,
  },
  contentWrapper: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
  },
  balanceCard: {
    backgroundColor: "#0F172A",
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLabel: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "500",
  },
  quickAddButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  quickAddText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  balanceValue: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "700",
    marginTop: 8,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: "row",
    backgroundColor: "#1E293B",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  summaryBox: {
    flex: 1,
  },
  summaryDivider: {
    width: 1,
    height: "80%",
    backgroundColor: "#334155",
    marginHorizontal: 12,
  },
  summaryLabel: {
    color: "#94A3B8",
    fontSize: 12,
    marginBottom: 2,
  },
  incomeValue: {
    color: "#4ADE80",
    fontSize: 15,
    fontWeight: "700",
  },
  expenseValue: {
    color: "#F87171",
    fontSize: 15,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  listContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  txLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  categoryDot: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  txMeta: {
    flex: 1,
  },
  txTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  txSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    textTransform: "capitalize",
  },
  txAmount: {
    fontSize: 15,
    fontWeight: "700",
  },
  separator: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginLeft: 66,
  },
  emptyState: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#334155",
  },
  emptySubtext: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
  },
  seeAllButton: {
    paddingVertical: 12,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    backgroundColor: "#F8FAFC",
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563EB",
  },
  retryIcon: {
    width: 24,
    height: 24,
    tintColor: "#DC2626",
  },
});
