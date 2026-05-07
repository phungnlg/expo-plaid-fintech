import { View, Text, StyleSheet, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { openPlaidLink, fetchLinkToken } from '@/services/plaidLink';
import { useBanksStore } from '@/store/banksStore';
import { logEvent } from '@/services/audit';

export default function LinkBankScreen() {
  const [linking, setLinking] = useState(false);
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const accounts = useBanksStore((s) => s.accounts);
  const addAccount = useBanksStore((s) => s.addAccount);

  useEffect(() => {
    fetchLinkToken().then(setLinkToken);
  }, []);

  const onLink = async () => {
    if (!linkToken) return;
    setLinking(true);
    const result = await openPlaidLink(linkToken);
    setLinking(false);
    if (result.outcome === 'success' && result.account) {
      addAccount(result.account);
      logEvent({ kind: 'bank.linked', payload: { mask: result.account.mask } });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.help}>
        Plaid Link → public_token → backend exchange for access_token.
        Tokens are never stored on the device.
      </Text>

      <Pressable style={[styles.cta, (!linkToken || linking) && styles.ctaBusy]} onPress={onLink} disabled={!linkToken || linking}>
        {linking ? <ActivityIndicator color="#0A0E1A" /> : <Text style={styles.ctaText}>Open Plaid Link</Text>}
      </Pressable>

      <Text style={styles.section}>Linked accounts</Text>
      <FlatList
        data={accounts}
        keyExtractor={(a) => a.id}
        contentContainerStyle={{ gap: 8, paddingTop: 8 }}
        renderItem={({ item }) => (
          <View style={styles.account}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bank}>{item.institution}</Text>
              <Text style={styles.mask}>•••• {item.mask} · {item.subtype}</Text>
            </View>
            <Text style={styles.balance}>${item.balance.toLocaleString()}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No accounts linked yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A', padding: 20 },
  help: { color: '#7A89AA', fontSize: 13, lineHeight: 18 },
  cta: { backgroundColor: '#5AC9A0', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 18 },
  ctaBusy: { opacity: 0.6 },
  ctaText: { color: '#0A0E1A', fontSize: 16, fontWeight: '700' },
  section: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', marginTop: 24 },
  account: { backgroundColor: '#131A2E', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center' },
  bank: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  mask: { color: '#7A89AA', fontSize: 12, marginTop: 4 },
  balance: { color: '#5AC9A0', fontSize: 16, fontWeight: '700' },
  empty: { color: '#5C6680', textAlign: 'center', marginTop: 24, fontSize: 13 },
});
