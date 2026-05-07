import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { useEffect } from 'react';
import { usePortfolioStore } from '@/store/portfolioStore';
import { useKycStore } from '@/store/kycStore';
import { useBanksStore } from '@/store/banksStore';

export default function DashboardScreen() {
  const { totalValue, positions, hydrate } = usePortfolioStore();
  const kycStatus = useKycStore((s) => s.status);
  const linkedBanks = useBanksStore((s) => s.accounts.length);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.balance}>
        <Text style={styles.balanceLabel}>Portfolio value</Text>
        <Text style={styles.balanceValue}>${totalValue.toLocaleString()}</Text>
        <Text style={styles.balanceSub}>{positions.length} active positions</Text>
      </View>

      <View style={styles.statRow}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>KYC</Text>
          <Text style={[styles.statValue, kycStatus === 'verified' && styles.ok]}>{kycStatus}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Banks</Text>
          <Text style={styles.statValue}>{linkedBanks}</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Accreditation</Text>
          <Text style={[styles.statValue, kycStatus === 'verified' && styles.ok]}>
            {kycStatus === 'verified' ? 'gated' : 'pending'}
          </Text>
        </View>
      </View>

      {kycStatus !== 'verified' && (
        <Link href="/kyc" asChild>
          <Pressable style={styles.primary}>
            <Text style={styles.primaryText}>Complete accreditation (Plaid IDV)</Text>
          </Pressable>
        </Link>
      )}

      <Link href="/link-bank" asChild>
        <Pressable style={styles.primary}>
          <Text style={styles.primaryText}>Link bank (Plaid Link)</Text>
        </Pressable>
      </Link>

      <Link href="/transfer" asChild>
        <Pressable style={styles.secondary}>
          <Text style={styles.secondaryText}>Move money (Dwolla)</Text>
        </Pressable>
      </Link>

      <Link href="/audit" asChild>
        <Pressable style={styles.secondary}>
          <Text style={styles.secondaryText}>Audit trail</Text>
        </Pressable>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { padding: 20, gap: 12 },
  balance: { backgroundColor: '#131A2E', borderRadius: 22, padding: 24 },
  balanceLabel: { color: '#7A89AA', fontSize: 13 },
  balanceValue: { color: '#FFFFFF', fontSize: 42, fontWeight: '800', marginTop: 6 },
  balanceSub: { color: '#5AC9A0', fontSize: 13, marginTop: 4 },
  statRow: { flexDirection: 'row', gap: 10, marginVertical: 10 },
  stat: { flex: 1, backgroundColor: '#131A2E', borderRadius: 12, padding: 12, alignItems: 'center' },
  statLabel: { color: '#7A89AA', fontSize: 11 },
  statValue: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', marginTop: 4 },
  ok: { color: '#5AC9A0' },
  primary: { backgroundColor: '#5AC9A0', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  primaryText: { color: '#0A0E1A', fontSize: 16, fontWeight: '700' },
  secondary: { backgroundColor: '#131A2E', borderRadius: 14, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: '#1F2940' },
  secondaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
