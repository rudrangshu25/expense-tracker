import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

type BalanceCardProps = {
  totalBalance: string;
  trend: string;
};

export function BalanceCard({ totalBalance, trend }: BalanceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.backgroundOrb} />
      <Text style={styles.caption}>Total Balance</Text>
      <Text style={styles.balance}>{totalBalance}</Text>

      <View style={styles.trendPill}>
        <Ionicons name="trending-up" size={13} color="#f0f4ed" />
        <Text style={styles.trendText}>{trend}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#5f6d4f',
    borderRadius: 22,
    marginBottom: 18,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 18,
    position: 'relative',
  },
  backgroundOrb: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 56,
    height: 112,
    position: 'absolute',
    right: -14,
    top: -34,
    width: 112,
  },
  caption: {
    color: '#dce6d2',
    fontSize: 13,
    fontWeight: '600',
  },
  balance: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginTop: 8,
  },
  trendPill: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 18,
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  trendText: {
    color: '#f0f4ed',
    fontSize: 12,
    fontWeight: '700',
  },
});
