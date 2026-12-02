import AsyncStorage from "@react-native-async-storage/async-storage";

export type CurrencyCode = "NGN" | "USD" | "JPY" | "GBP" | "EUR";

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  /** Multiplier applied to the base Naira (NGN) amount */
  rateFromNgn: number;
  decimals: number;
}

const CURRENCY_STORAGE_KEY = "@app_selected_currency_v1";

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  NGN: {
    code: "NGN",
    label: "Naira",
    symbol: "₦",
    rateFromNgn: 1,
    decimals: 2,
  },
  USD: {
    code: "USD",
    label: "US Dollar",
    symbol: "$",
    rateFromNgn: 1 / 1600,
    decimals: 2,
  },
  JPY: {
    code: "JPY",
    label: "Japanese Yen",
    symbol: "¥",
    rateFromNgn: 1 / 10.5,
    decimals: 0,
  },
  GBP: {
    code: "GBP",
    label: "British Pound",
    symbol: "£",
    rateFromNgn: 1 / 2020,
    decimals: 2,
  },
  EUR: {
    code: "EUR",
    label: "Euro",
    symbol: "€",
    rateFromNgn: 1 / 1730,
    decimals: 2,
  },
};

export const CURRENCY_OPTIONS: CurrencyConfig[] = [
  CURRENCIES.NGN,
  CURRENCIES.USD,
  CURRENCIES.JPY,
  CURRENCIES.GBP,
  CURRENCIES.EUR,
];

export const getStoredCurrency = async (): Promise<CurrencyCode> => {
  try {
    const saved = await AsyncStorage.getItem(CURRENCY_STORAGE_KEY);
    if (saved && saved in CURRENCIES) {
      return saved as CurrencyCode;
    }
    return "NGN";
  } catch {
    return "NGN";
  }
};

export const setStoredCurrency = async (code: CurrencyCode): Promise<void> => {
  await AsyncStorage.setItem(CURRENCY_STORAGE_KEY, code);
};

export const getCurrencyConfig = (code: CurrencyCode): CurrencyConfig =>
  CURRENCIES[code] ?? CURRENCIES.NGN;

/** Converts an amount in the selected currency back into base Naira (NGN) */
export const convertToNgn = (
  amount: number,
  sourceCurrency: CurrencyCode,
): number => {
  if (sourceCurrency === "NGN") {
    return amount;
  }
  const { rateFromNgn } = getCurrencyConfig(sourceCurrency);
  return amount / rateFromNgn;
};

/** Converts a base NGN transaction amount into the target currency */
export const convertFromNgn = (
  ngnAmount: number,
  targetCurrency: CurrencyCode,
): number => {
  const { rateFromNgn } = getCurrencyConfig(targetCurrency);
  return ngnAmount * rateFromNgn;
};

/** Formats a base NGN amount with the target currency's symbol */
export const formatConvertedAmount = (
  ngnAmount: number,
  targetCurrency: CurrencyCode,
): string => {
  const config = getCurrencyConfig(targetCurrency);
  const converted = convertFromNgn(ngnAmount, targetCurrency);
  const formattedNumber = converted.toLocaleString(undefined, {
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  });

  return `${config.symbol}${formattedNumber}`;
};