import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import type { SpendingSummary } from '@/types/charts';

type MonthlySpendingCardProps = {
  summary: SpendingSummary;
};

export function MonthlySpendingCard({ summary }: MonthlySpendingCardProps) {
  const trendIsDown = summary.trendDirection === 'down';

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{summary.label}</Text>
      <Text style={styles.amount}>{summary.amount}</Text>

      <View style={styles.pill}>
        <Ionicons
          name={trendIsDown ? 'trending-down' : 'trending-up'}
          size={13}
          color={trendIsDown ? '#e7ebe0' : '#e1f1df'}
        />
        <Text style={styles.pillText}>{summary.trend}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#5f6d4f',
    borderRadius: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  label: {
    color: '#d9e2cf',
    fontSize: 13,
    fontWeight: '700',
  },
  amount: {
    color: '#ffffff',
    fontSize: 45,
    fontWeight: '800',
    letterSpacing: 0.2,
    marginTop: 2,
  },
  pill: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillText: {
    color: '#edf2e8',
    fontSize: 11,
    fontWeight: '700',
  },
});
