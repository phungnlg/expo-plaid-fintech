import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#0A0E1A' },
          headerTintColor: '#FFFFFF',
          contentStyle: { backgroundColor: '#0A0E1A' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Investor' }} />
        <Stack.Screen name="kyc" options={{ title: 'Accreditation' }} />
        <Stack.Screen name="link-bank" options={{ title: 'Link Bank' }} />
        <Stack.Screen name="transfer" options={{ title: 'Move Money' }} />
        <Stack.Screen name="audit" options={{ title: 'Audit Trail' }} />
      </Stack>
    </>
  );
}
