import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useAuditStore } from '@/store/auditStore';

export default function AuditScreen() {
  const events = useAuditStore((s) => s.events);
  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={events}
      keyExtractor={(e) => e.id}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text style={styles.kind}>{item.kind}</Text>
          <Text style={styles.ts}>{new Date(item.at).toLocaleString()}</Text>
          <Text style={styles.payload}>{JSON.stringify(item.payload)}</Text>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No events yet.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { padding: 16, gap: 8 },
  row: { backgroundColor: '#131A2E', borderRadius: 10, padding: 12 },
  kind: { color: '#5AC9A0', fontSize: 13, fontWeight: '700' },
  ts: { color: '#7A89AA', fontSize: 11, marginTop: 2 },
  payload: { color: '#FFFFFF', fontSize: 12, marginTop: 6, fontFamily: 'Menlo' },
  empty: { color: '#5C6680', textAlign: 'center', marginTop: 40 },
});
