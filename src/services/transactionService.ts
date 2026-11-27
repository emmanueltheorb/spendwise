import { db } from "@/config/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";

export type TransactionCategory =
  | "salary"
  | "gift"
  | "helper"
  | "food"
  | "school"
  | "transport"
  | "miscellaneous"
  | "other";

export type Transaction = {
  id: string;
  title: string;
  type: "income" | "expense";
  amount: number;
  category: TransactionCategory;
  date: Date;
};

export type BalanceRecord = {
  balance: number;
  totalIncome: number;
  totalExpense: number;
};

const BALANCE_STORAGE_KEY = "@spendwise_balance_record";
const TRANSACTIONS_COLLECTION = "transactions";

export const getStoredBalanceRecord = async (): Promise<BalanceRecord> => {
  try {
    const raw = await AsyncStorage.getItem(BALANCE_STORAGE_KEY);
    if (!raw) return { balance: 0, totalIncome: 0, totalExpense: 0 };
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to read balance record:", error);
    return { balance: 0, totalIncome: 0, totalExpense: 0 };
  }
};

export const saveTransactionAndCalculateBalance = async (
  transaction: Omit<Transaction, "id">,
): Promise<{
  success: boolean;
  updatedRecord?: BalanceRecord;
  error?: string;
}> => {
  try {
    const docRef = await addDoc(collection(db, "transactions"), {
      title: transaction.title.trim(),
      type: transaction.type,
      amount: transaction.amount,
      category: transaction.category,
      date: Timestamp.fromDate(transaction.date),
    });

    if (!docRef.id) {
      throw new Error("Firestore did not return a document ID.");
    }

    const currentRecords = await getStoredBalanceRecord();

    const isIncome = transaction.type === "income";
    const updatedRecord: BalanceRecord = {
      balance: isIncome
        ? currentRecords.balance + transaction.amount
        : currentRecords.balance - transaction.amount,
      totalIncome: isIncome
        ? currentRecords.totalIncome + transaction.amount
        : currentRecords.totalIncome,
      totalExpense: isIncome
        ? currentRecords.totalExpense
        : currentRecords.totalExpense + transaction.amount,
    };

    await AsyncStorage.setItem(
      BALANCE_STORAGE_KEY,
      JSON.stringify(updatedRecord),
    );

    return { success: true, updatedRecord };
  } catch (error: any) {
    console.error("Transaction failed:", error);
    return {
      success: false,
      error:
        error?.message || "Could not save transaction. Check your connection.",
    };
  }
};

export const loadTransactionHistory = async (): Promise<Transaction[]> => {
  const q = query(
    collection(db, TRANSACTIONS_COLLECTION),
    orderBy("date", "desc"),
  );
  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    const parsedDate =
      data.date instanceof Timestamp
        ? data.date.toDate()
        : data.date
          ? new Date(data.date)
          : new Date();

    return {
      id: docSnap.id,
      title: data.title ?? "Untitled",
      type: data.type === "income" ? "income" : "expense",
      amount: Number(data.amount) || 0,
      category: (data.category as TransactionCategory) ?? "other",
      date: parsedDate,
    };
  });
};

export const deleteTransaction = async (
  transaction: Transaction,
): Promise<{
  success: boolean;
  updatedRecord?: BalanceRecord;
  error?: string;
}> => {
  try {
    if (!transaction.id) {
      throw new Error("Transaction ID is missing.");
    }

    // 1. Delete from Firestore first
    await deleteDoc(doc(db, TRANSACTIONS_COLLECTION, transaction.id));

    // 2. Reverse the transaction's effect on BalanceRecord in AsyncStorage
    const currentRecords = await getStoredBalanceRecord();
    const isIncome = transaction.type === "income";

    const updatedRecord: BalanceRecord = {
      balance: isIncome
        ? currentRecords.balance - transaction.amount
        : currentRecords.balance + transaction.amount,
      totalIncome: isIncome
        ? Math.max(0, currentRecords.totalIncome - transaction.amount)
        : currentRecords.totalIncome,
      totalExpense: isIncome
        ? currentRecords.totalExpense
        : Math.max(0, currentRecords.totalExpense - transaction.amount),
    };

    await AsyncStorage.setItem(
      BALANCE_STORAGE_KEY,
      JSON.stringify(updatedRecord),
    );

    return { success: true, updatedRecord };
  } catch (error: any) {
    console.error("Failed to delete transaction:", error);
    return {
      success: false,
      error:
        error?.message ||
        "Could not delete transaction. Check your connection.",
    };
  }
};

export const syncBalanceRecords = async (): Promise<{
  success: boolean;
  updatedRecord?: BalanceRecord;
  error?: string;
}> => {
  try {
    const transactions = await loadTransactionHistory();

    const newBalanceRecord: BalanceRecord = {
      balance: 0,
      totalIncome: 0,
      totalExpense: 0,
    };

    transactions.forEach((transaction) => {
      const isIncome = transaction.type === "income" ? true : false;

      if (isIncome) {
        newBalanceRecord.balance += transaction.amount;
        newBalanceRecord.totalIncome += transaction.amount;
      } else {
        newBalanceRecord.balance -= transaction.amount;
        newBalanceRecord.totalExpense += transaction.amount;
      }
    });

    await AsyncStorage.setItem(
      BALANCE_STORAGE_KEY,
      JSON.stringify(newBalanceRecord),
    );

    return { success: true, updatedRecord: newBalanceRecord };
  } catch (error: any) {
    console.error("Failed to sync balance records:", error);
    return {
      success: false,
      error:
        error?.message || "Could not sync balance. Maybe Check connection.",
    };
  }
};
