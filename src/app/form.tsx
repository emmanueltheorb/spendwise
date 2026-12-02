import {
  saveTransaction,
  TransactionCategory,
} from "@/services/transactionService";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  CURRENCY_OPTIONS,
  CurrencyCode,
  convertToNgn,
  getCurrencyConfig,
} from "@/services/currency-service";
import { useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { Colors } from "@/constants/theme";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { AppAlert } from "@/components/app-alert";

const INCOME_CATEGORIES: TransactionCategory[] = [
  "salary",
  "gift",
  "helper",
  "other",
];

const EXPENSE_CATEGORIES: TransactionCategory[] = [
  "food",
  "school",
  "transport",
  "miscellaneous",
  "other",
]

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AddTransactionScreen({ navigation }: any) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedCurrency, setSelectedCurrency] =
    useState<CurrencyCode>("NGN");
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [type, setType] = useState<"income" | "expense">("expense");
  const [category, setCategory] = useState<TransactionCategory>("other");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const router = useRouter();
  const activeCurrencyConfig = getCurrencyConfig(selectedCurrency);

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    // Android closes the modal dialog automatically after selection or dismissal
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }

    if (event.type === "set" && date) {
      setSelectedDate(date);
    }
  };

  const validateForm = (): {
    valid: boolean;
    parsedAmount: number;
    parsedDate: Date;
  } => {
    if (!title.trim()) {
      Alert.alert("Validation Error", "Please enter a transaction title.");
      return { valid: false, parsedAmount: 0, parsedDate: new Date() };
    }

    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert(
        "Validation Error",
        "Please enter a valid amount greater than 0.",
      );
      return { valid: false, parsedAmount: 0, parsedDate: new Date() };
    }

    if (isNaN(selectedDate.getTime())) {
      Alert.alert("Validation Error", "Please select a valid date.");
      return { valid: false, parsedAmount: 0, parsedDate: new Date() };
    }

    return { valid: true, parsedAmount, parsedDate: selectedDate };
  };

  const handleSaveTransaction = async () => {
    const { valid, parsedAmount, parsedDate } = validateForm();

    if (!valid) return;

    setIsCurrencyOpen(false);
    setIsSubmitting(true);

    // Convert entered amount back to base NGN before saving
    const ngnAmount = convertToNgn(parsedAmount, selectedCurrency);

    const result = await saveTransaction({
      title: title.trim(),
      type,
      amount: ngnAmount,
      category,
      date: parsedDate,
    });

    setIsSubmitting(false);

    if (result.success) {
      setTitle("");
      setAmount("");
      setSelectedCurrency("NGN");
      setSelectedDate(new Date());
      setShowSuccessModal(true);
    } else {
      setShowErrorModal(true);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    router.dismissTo("/(tabs)");
  };

  const handleErrorClose = () => {
    setShowErrorModal(false);
  };

  const colorScheme = useColorScheme();

  const colors = Colors[colorScheme === "dark" ? "dark" : "light"];

  const styles = createStyles(colors, colorScheme);

  const CATEGORIES = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ThemedView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container}>
          <ThemedText style={styles.header}>Add Transaction</ThemedText>

          {/* Transaction Type Toggle */}
          <ThemedText style={styles.label}>Type</ThemedText>
          <ThemedView style={styles.typeRow}>
            <Pressable
              style={[
                styles.typeButton,
                type === "expense" && styles.expenseActive,
              ]}
              onPress={() => {
                setType("expense");
              }}
            >
              <ThemedText
                style={[
                  styles.typeText,
                  type === "expense" && styles.activeTypeText,
                ]}
              >
                Expense
              </ThemedText>
            </Pressable>

            <Pressable
              style={[
                styles.typeButton,
                type === "income" && styles.incomeActive,
              ]}
              onPress={() => setType("income")}
            >
              <ThemedText
                style={[
                  styles.typeText,
                  type === "income" && styles.activeTypeText,
                ]}
              >
                Income
              </ThemedText>
            </Pressable>
          </ThemedView>

          {/* Title Input */}
          <ThemedText style={styles.label}>Title</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="e.g., Groceries, Monthly Salary"
            placeholderTextColor="#6B7280"
            value={title}
            onChangeText={setTitle}
          />

          {/* Amount Input */}
          <ThemedText style={styles.label}>Amount</ThemedText>
          <View style={styles.amountRow}>
            <View style={styles.currencyDropdownWrapper}>
              <Pressable
                style={styles.currencyTrigger}
                onPress={() => setIsCurrencyOpen((prev) => !prev)}
              >
                <Text style={styles.currencySymbolText}>
                  {activeCurrencyConfig.symbol}
                </Text>
                <Text style={styles.currencyChevron}>
                  {isCurrencyOpen ? "▴" : "▾"}
                </Text>
              </Pressable>

              {isCurrencyOpen && (
                <View style={styles.currencyMenu}>
                  {CURRENCY_OPTIONS.map((option) => {
                    const isCurrent = option.code === selectedCurrency;
                    return (
                      <Pressable
                        key={option.code}
                        style={[
                          styles.currencyMenuItem,
                          isCurrent && styles.currencyMenuItemActive,
                        ]}
                        onPress={() => {
                          setSelectedCurrency(option.code);
                          setIsCurrencyOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.currencyMenuSymbol,
                            isCurrent && styles.currencyMenuSymbolActive,
                          ]}
                        >
                          {option.symbol}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            <TextInput
              style={[styles.input, styles.amountInput]}
              placeholder="0.00"
              placeholderTextColor="#6B7280"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              onFocus={() => setIsCurrencyOpen(false)}
            />
          </View>

          {/* Category Selector */}
          <ThemedText style={styles.label}>Category</ThemedText>
          <ThemedView style={styles.categoryGrid}>
            {CATEGORIES.map((item) => {
              const isSelected = category === item;
              return (
                <Pressable
                  key={item}
                  style={[
                    styles.categoryChip,
                    isSelected && styles.categoryChipSelected,
                  ]}
                  onPress={() => setCategory(item)}
                >
                  <ThemedText
                    style={[
                      styles.categoryText,
                      isSelected && styles.categoryTextSelected,
                    ]}
                  >
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </ThemedText>
                </Pressable>
              );
            })}
          </ThemedView>

          {/* Date Picker */}
          <ThemedText style={styles.label}>Date</ThemedText>
          <Pressable
            style={styles.input}
            onPress={() => setShowDatePicker(true)}
          >
            <ThemedText style={styles.dateText}>
              {formatDate(selectedDate)}
            </ThemedText>
          </Pressable>

          {showDatePicker && (
            <ThemedView style={styles.pickerContainer}>
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                themeVariant="light"
                onChange={handleDateChange}
              />
              {Platform.OS === "ios" && (
                <Pressable
                  style={styles.doneButton}
                  onPress={() => setShowDatePicker(false)}
                >
                  <ThemedText style={styles.doneButtonText}>Done</ThemedText>
                </Pressable>
              )}
            </ThemedView>
          )}

          {/* Submit Button */}
          <Pressable
            style={[styles.saveButton, isSubmitting && styles.disabledButton]}
            onPress={handleSaveTransaction}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.saveButtonText}>
                Save Transaction
              </ThemedText>
            )}
          </Pressable>
        </ScrollView>

        <AppAlert
          visible={showSuccessModal}
          type="success"
          message="Transaction recorded!"
          buttonText="OK"
          onClose={handleSuccessClose}
        />

        <AppAlert
          visible={showErrorModal}
          type="error"
          message="Failed to save Transaction"
          buttonText="OK"
          onClose={handleErrorClose}
        />
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

function createStyles(themeColors: any, colorScheme: any) {
  const borderColor = colorScheme === "dark" ? "#FFFFFF" : "#D1D5DB";

  return StyleSheet.create({
    container: {
      padding: 20,
      flexGrow: 1,
    },
    header: {
      fontSize: 24,
      fontWeight: "700",
      marginBottom: 20,
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      marginBottom: 8,
      marginTop: 12,
    },
    input: {
      backgroundColor: "#FFFFFF",
      borderWidth: 1,
      borderColor: colorScheme === "dark" ? "#FFFFFF" : "#D1D5DB",
      borderRadius: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 16,
      color: "#111827",
    },
    amountRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      zIndex: 20,
    },
    currencyDropdownWrapper: {
      position: "relative",
      zIndex: 30,
    },
    currencyTrigger: {
      height: 48,
      minWidth: 58,
      paddingHorizontal: 10,
      backgroundColor: "#FFFFFF",
      borderWidth: 1,
      borderColor,
      borderRadius: 8,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 4,
    },
    currencySymbolText: {
      fontSize: 16,
      fontWeight: "600",
      color: "#111827",
    },
    currencyChevron: {
      fontSize: 11,
      color: "#6B7280",
    },
    currencyMenu: {
      position: "absolute",
      top: 52,
      left: 0,
      minWidth: 58,
      backgroundColor: "#FFFFFF",
      borderWidth: 1,
      borderColor,
      borderRadius: 8,
      paddingVertical: 4,
      zIndex: 40,
      elevation: 6,
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.14,
      shadowRadius: 6,
    },
    currencyMenuItem: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      alignItems: "center",
    },
    currencyMenuItemActive: {
      backgroundColor: "#EFF6FF",
    },
    currencyMenuSymbol: {
      fontSize: 16,
      fontWeight: "500",
      color: "#111827",
    },
    currencyMenuSymbolActive: {
      fontWeight: "700",
      color: "#2563EB",
    },
    amountInput: {
      flex: 1,
      height: 48,
    },
    dateText: {
      fontSize: 16,
      color: "#111827",
    },
    pickerContainer: {
      backgroundColor: "#FFFFFF",
      borderWidth: 1,
      borderColor: colorScheme === "dark" ? "#FFFFFF" : "#D1D5DB",
      borderRadius: 8,
      marginTop: 8,
      padding: 8,
    },
    doneButton: {
      alignSelf: "flex-end",
      paddingHorizontal: 14,
      paddingVertical: 6,
      backgroundColor: "#2563EB",
      borderRadius: 6,
      marginTop: 4,
    },
    doneButtonText: {
      color: "#FFFFFF",
      fontWeight: "600",
      fontSize: 14,
    },
    typeRow: {
      flexDirection: "row",
      gap: 12,
    },
    typeButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colorScheme === "dark" ? "#FFFFFF" : "#D1D5DB",
      backgroundColor: "#FFFFFF",
      alignItems: "center",
    },
    expenseActive: {
      backgroundColor: "#DC2626",
      borderColor: "#DC2626",
    },
    incomeActive: {
      backgroundColor: "#16A34A",
      borderColor: "#16A34A",
    },
    typeText: {
      fontSize: 16,
      fontWeight: "600",
      color: "#374151",
    },
    activeTypeText: {
      color: "#FFFFFF",
    },
    categoryGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    categoryChip: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colorScheme === "dark" ? "#FFFFFF" : "#D1D5DB",
      backgroundColor: "#FFFFFF",
    },
    categoryChipSelected: {
      backgroundColor: colorScheme === "dark" ? "#38496d" : "#111827",
      borderColor: colorScheme === "dark" ? "#38496d" : "#111827",
    },
    categoryText: {
      fontSize: 13,
      color: "#374151",
    },
    categoryTextSelected: {
      color: "#FFFFFF",
      fontWeight: "600",
    },
    saveButton: {
      marginTop: 28,
      backgroundColor: "#2563EB",
      paddingVertical: 15,
      borderRadius: 8,
      alignItems: "center",
    },
    disabledButton: {
      opacity: 0.6,
    },
    saveButtonText: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "700",
    },
  });
}
