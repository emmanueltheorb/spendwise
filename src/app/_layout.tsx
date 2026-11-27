import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "react-native";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { WelcomeProvider, useWelcome } from "@/context/welcome-context";

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { hasSeenWelcome } = useWelcome();

  if (hasSeenWelcome === null) {
    return null;
  }

  return (
    <Stack>
      <Stack.Protected guard={!hasSeenWelcome}>
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={hasSeenWelcome}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="transaction-list"
          options={{ title: "Transactions", headerShown: true }}
        />
        <Stack.Screen
          name="form"
          options={{ title: "Add Transaction", headerShown: true }}
        />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <WelcomeProvider>
        <RootNavigator />
      </WelcomeProvider>
    </ThemeProvider>
  );
}
