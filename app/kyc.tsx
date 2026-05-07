import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useKycStore } from '@/store/kycStore';
import { runIdv, runAccreditation } from '@/services/plaidIdv';

export default function KycScreen() {
  const router = useRouter();
  const setStatus = useKycStore((s) => s.setStatus);
  const [step, setStep] = useState<'idle' | 'idv' | 'accred' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  const start = async () => {
    setError(null);
    setStep('idv');
    const idv = await runIdv();
    if (idv.outcome !== 'success') {
      setError(`IDV ${idv.outcome}`);
      setStep('idle');
      return;
    }
    setStep('accred');
    const acc = await runAccreditation(idv.userId);
    if (!acc.eligible) {
      setError('Accredited investor check failed');
      setStep('idle');
      return;
    }
    setStatus('verified');
    setStep('done');
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Investor accreditation</Text>
      <Text style={styles.body}>
        We use Plaid IDV for identity, then Plaid Income + manual review for accreditation under Reg D 506(c).
      </Text>

      <View style={styles.steps}>
        <Step n={1} label="ID document + selfie" active={step === 'idv'} done={step === 'accred' || step === 'done'} />
        <Step n={2} label="Accreditation evidence" active={step === 'accred'} done={step === 'done'} />
        <Step n={3} label="Approved by ops" active={step === 'done'} done={step === 'done'} />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={styles.cta} onPress={start} disabled={step !== 'idle'}>
        {step !== 'idle' && step !== 'done' ? (
          <ActivityIndicator color="#0A0E1A" />
        ) : (
          <Text style={styles.ctaText}>{step === 'done' ? 'Done' : 'Begin verification'}</Text>
        )}
      </Pressable>
    </View>
  );
}

function Step({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <View style={[styles.step, active && styles.stepActive, done && styles.stepDone]}>
      <Text style={[styles.stepN, (active || done) && styles.stepNActive]}>{done ? '✓' : n}</Text>
      <Text style={styles.stepLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A', padding: 24 },
  title: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  body: { color: '#7A89AA', fontSize: 14, marginTop: 8, lineHeight: 20 },
  steps: { marginTop: 28, gap: 10 },
  step: { backgroundColor: '#131A2E', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: '#131A2E' },
  stepActive: { borderColor: '#5AC9A0' },
  stepDone: { opacity: 0.7 },
  stepN: { color: '#7A89AA', fontSize: 18, fontWeight: '700', width: 28, textAlign: 'center' },
  stepNActive: { color: '#5AC9A0' },
  stepLabel: { color: '#FFFFFF', fontSize: 15, flex: 1 },
  error: { color: '#FF6B7E', marginTop: 16 },
  cta: { backgroundColor: '#5AC9A0', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 32 },
  ctaText: { color: '#0A0E1A', fontSize: 16, fontWeight: '700' },
});
