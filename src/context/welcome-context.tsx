import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SplashScreen } from "expo-router";

const WELCOME_KEY = "@app/has_seen_welcome";

type WelcomeContextValue = {
  hasSeenWelcome: boolean | null;
  markWelcomeSeen: () => Promise<void>;
  resetWelcome: () => Promise<void>;
};

const WelcomeContext = createContext<WelcomeContextValue | null>(null);

export function WelcomeProvider({ children }: { children: ReactNode }) {
  const [hasSeenWelcome, setHasSeenWelcome] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const value = await AsyncStorage.getItem(WELCOME_KEY);
        if (active) {
          setHasSeenWelcome(value === "true");
        }
      } finally {
        if (active) {
          await SplashScreen.hideAsync();
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  async function markWelcomeSeen() {
    await AsyncStorage.setItem(WELCOME_KEY, "true");
    // Update state immediately so <Stack.Protected> unlocks "(tabs)"
    setHasSeenWelcome(true);
  }

  async function resetWelcome() {
    await AsyncStorage.removeItem(WELCOME_KEY);
    setHasSeenWelcome(false);
  }

  return (
    <WelcomeContext.Provider value={{ hasSeenWelcome, markWelcomeSeen, resetWelcome }}>
      {children}
    </WelcomeContext.Provider>
  );
}

export function useWelcome() {
  const ctx = useContext(WelcomeContext);
  if (!ctx) {
    throw new Error("useWelcome must be used inside WelcomeProvider");
  }
  return ctx;
}