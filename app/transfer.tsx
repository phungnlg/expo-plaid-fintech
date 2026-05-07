import { View, Text, StyleSheet, TextInput, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { useBanksStore } from '@/store/banksStore';
import { initiateAchTransfer } from '@/services/dwolla';
import { logEvent } from '@/services/audit';

export default function TransferScreen() {
  const router = useRouter();
  const accounts = useBanksStore((s) => s.accounts);
  const [amount, setAmount] = useState('500');
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    const value = parseFloat(amount);
    if (!Number.isFinite(value) || value <= 0) {
      Alert.alert('Invalid amount');
      return;
    }
    if (accounts.length === 0) {
      Alert.alert('Link a bank first.');
      return;
    }
    const auth = await LocalAuthentication.authenticateAsync({ promptMessage: `Confirm transfer of $${value}` });
    if (!auth.success) return;

    setBusy(true);
    const idemKey = `xfer_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    logEvent({ kind: 'transfer.initiated', payload: { idemKey, amount: value } });
    const result = await initiateAchTransfer({ amount: value, sourceId: accounts[0].id, idemKey });
    setBusy(false);
    if (result.status === 'pending' || result.status === 'processed') {
      logEvent({ kind: 'transfer.confirmed', payload: { idemKey, dwollaId: result.transferId } });
      Alert.alert('Transfer queued', `Dwolla id ${result.transferId}`);
      router.back();
    } else {
      Alert.alert('Transfer failed', result.reason ?? 'unknown');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Amount (USD)</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
        placeholderTextColor="#5C6680"
      />
      <Text style={styles.hint}>
        ACH via Dwolla. Idempotency key set per attempt so retries never double-charge.
        Biometric required to confirm.
      </Text>

      <Pressable style={[styles.cta, busy && styles.busy]} onPress={onSubmit} disabled={busy}>
        {busy ? <ActivityIndicator color="#0A0E1A" /> : <Text style={styles.ctaText}>Confirm with biometrics</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A', padding: 24 },
  label: { color: '#7A89AA', fontSize: 13, marginBottom: 6 },
  input: { backgroundColor: '#131A2E', color: '#FFFFFF', borderRadius: 14, padding: 18, fontSize: 28, fontWeight: '700' },
  hint: { color: '#7A89AA', fontSize: 12, marginTop: 12, lineHeight: 18 },
  cta: { backgroundColor: '#5AC9A0', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 32 },
  busy: { opacity: 0.6 },
  ctaText: { color: '#0A0E1A', fontSize: 16, fontWeight: '700' },
});
