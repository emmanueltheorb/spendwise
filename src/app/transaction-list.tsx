import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import { AppPrompt } from "@/components/app-prompt";
import { AppAlert } from "@/components/app-alert";
import { useFocusEffect, Stack } from "expo-router";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import {
  deleteTransaction,
  loadTransactionHistory,
  Transaction,
} from "@/services/transactionService";
import {
  CurrencyCode,
  formatConvertedAmount,
  getStoredCurrency,
} from "@/services/currency-service";

type FilterType = "all" | "income" | "expense";

const formatCurrency = (value: number) =>
  value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatFullDate = (date: Date) =>
  date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const TransactionListScreen = () => {
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [item, setItem] = useState<Transaction>({
    id: "",
    title: "",
    type: "income",
    amount: 0,
    category: "other",
    date: new Date()
  })
  const [isLoading, setIsLoading] = useState(true);
  const [showDeletePrompt, setShowDeletePrompt] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    const data = await loadTransactionHistory();
    setTransactions(data);
    setIsLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const run = async () => {
        setIsLoading(true);
        const [data, activeCurrency] = await Promise.all([
          loadTransactionHistory(),
          getStoredCurrency(),
        ]);
        if (isActive) {
          setTransactions(data);
          setCurrency(activeCurrency);
          setSelectedTxId(null);
          setIsLoading(false);
        }
      };

      run();

      return () => {
        isActive = false;
      };
    }, []),
  );

  const filteredTransactions = useMemo(() => {
    if (filter === "all") return transactions;
    return transactions.filter((tx) => tx.type === filter);
  }, [transactions, filter]);

  const handleConfirmDelete = async (item: Transaction) => {
    setDeletingId(item.id);
    setSelectedTxId(null);

    const result = await deleteTransaction(item);

    setDeletingId(null);

    if (result.success) {
      const transactions = await loadTransactionHistory();
      setTransactions(transactions);
    } else {
      setShowErrorAlert(true);
    }
  };

  const renderTransactionItem = ({ item }: { item: Transaction }) => {
    const isIncome = item.type === "income";
    const isMenuOpen = selectedTxId === item.id;
    const isDeleting = deletingId === item.id;

    return (
      <View
        style={[styles.itemWrapper, isMenuOpen && styles.itemWrapperElevated]}
      >
        {/* Floating popup above the card when long-pressed */}
        {isMenuOpen && (
          <View style={styles.popupContainer}>
            <Pressable
              style={styles.deletePillButton}
              onPress={() => {
                setItem(item)
                setShowDeletePrompt(true)
              }}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.deletePillText}>Delete</Text>
              )}
            </Pressable>
          </View>
        )}

        <Pressable
          onLongPress={() =>
            setSelectedTxId((prev) => (prev === item.id ? null : item.id))
          }
          onPress={() => {
            if (selectedTxId) {
              setSelectedTxId(null);
            }
          }}
          delayLongPress={260}
          style={({ pressed }) => [
            styles.card,
            isMenuOpen && styles.cardSelected,
            pressed && !isMenuOpen && styles.cardPressed,
          ]}
        >
          <View style={styles.cardTopRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.txTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.txDate}>{formatFullDate(item.date)}</Text>
            </View>

            <Text
              style={[
                styles.txAmount,
                { color: isIncome ? "#16A34A" : "#DC2626" },
              ]}
            >
              {isIncome ? "+" : "-"}
              {/* {formatCurrency(item.amount)} */}
              {formatConvertedAmount(item.amount, currency)}
            </Text>
          </View>

          <View style={styles.cardBottomRow}>
            {/* Full category label positioned cleanly in the card */}
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{item.category}</Text>
            </View>

            <Text
              style={[
                styles.typeTag,
                { color: isIncome ? "#15803D" : "#B91C1C" },
              ]}
            >
              {isIncome ? "Income" : "Expense"}
            </Text>
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    <ThemedView style={styles.screen}>
      {/* Tapping outside a card dismisses the Delete popup */}
      <Pressable
        style={styles.dismissOverlay}
        onPress={() => {
          if (selectedTxId) setSelectedTxId(null);
        }}
      >
        <View style={styles.contentWrapper}>
          <View style={styles.headerRow}>
            <ThemedText type="title" style={styles.headerTitle}>
              Transactions
            </ThemedText>
            <Text style={styles.countText}>
              {filteredTransactions.length}{" "}
              {filteredTransactions.length === 1 ? "item" : "items"}
            </Text>
          </View>

          {/* Top Filter Bar */}
          <View style={styles.filterBar}>
            {(
              [
                { key: "all", label: "All" },
                { key: "income", label: "Income" },
                { key: "expense", label: "Expense" },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  style={[
                    styles.filterButton,
                    active && styles.filterButtonActive,
                  ]}
                  onPress={() => {
                    setSelectedTxId(null);
                    setFilter(tab.key);
                  }}
                >
                  <Text
                    style={[
                      styles.filterButtonText,
                      active && styles.filterButtonTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.hintText}>
            Press and hold any transaction to delete
          </Text>

          {isLoading ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="large" color="#2563EB" />
            </View>
          ) : (
            <FlatList
              data={filteredTransactions}
              keyExtractor={(item) => item.id}
              renderItem={renderTransactionItem}
              onScrollBeginDrag={() => {
                if (selectedTxId) setSelectedTxId(null);
              }}
              refreshing={isLoading}
              onRefresh={fetchTransactions}
              contentContainerStyle={styles.listContent}
              ItemSeparatorComponent={() => <View style={styles.gap} />}
              ListEmptyComponent={
                <View style={styles.centerState}>
                  <Text style={styles.emptyTitle}>No transactions found</Text>
                  <Text style={styles.emptySubtext}>
                    {filter === "all"
                      ? "Your recorded transactions will appear here."
                      : `No ${filter} transactions match this filter.`}
                  </Text>
                </View>
              }
            />
          )}
        </View>
      </Pressable>
      
      <AppPrompt
        visible={showDeletePrompt}
        type="danger"
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction?"
        confirmText="Delete"
        cancelText="Cancel"
        onCancel={() => setShowDeletePrompt(false)}
        onConfirm={() => {
          handleConfirmDelete(item)
          setShowDeletePrompt(false);
        }}
      />
      
      <AppAlert
        visible={showErrorAlert}
        type="error"
        message="Delete Failed"
        onClose={() => setShowErrorAlert(false)}
      />
    </ThemedView>
  );
};

export default TransactionListScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: Platform.OS === "ios" ? 90 : 0,
  },
  dismissOverlay: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: 0,
  },
  contentWrapper: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
  },
  countText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  filterBar: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: "center",
  },
  filterButtonActive: {
    backgroundColor: "#0F172A",
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  filterButtonTextActive: {
    color: "#FFFFFF",
  },
  hintText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 10,
    marginBottom: 12,
  },
  listContent: {
    paddingTop: 15,
    paddingBottom: BottomTabInset + Spacing.four,
    flexGrow: 1,
  },
  gap: {
    height: 12,
  },
  itemWrapper: {
    position: "relative",
  },
  itemWrapperElevated: {
    zIndex: 20,
    elevation: 20,
  },
  popupContainer: {
    position: "absolute",
    top: -14,
    right: "50%",
    transform: "translateX(40%)",
    zIndex: 30,
    elevation: 30,
  },
  deletePillButton: {
    backgroundColor: "#DC2626",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    minWidth: 68,
    alignItems: "center",
  },
  deletePillText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardSelected: {
    borderColor: "#DC2626",
    backgroundColor: "#FFFBFB",
  },
  cardPressed: {
    opacity: 0.96,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  txTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
  },
  txDate: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: "700",
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  categoryChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#334155",
    textTransform: "capitalize",
  },
  typeTag: {
    fontSize: 12,
    fontWeight: "600",
  },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
  },
  emptySubtext: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
    textAlign: "center",
  },
});
