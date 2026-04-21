import { StyleSheet, Text, View } from 'react-native';

import type { ProfileBudget } from '@/types/profile';

type ProfileBudgetCardProps = {
  budget: ProfileBudget;
};

export function ProfileBudgetCard({ budget }: ProfileBudgetCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.title}>Monthly Budget</Text>
        <Text style={styles.percent}>{budget.usedPercent}% used</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${budget.usedPercent}%` }]} />
      </View>

      <View style={styles.valuesRow}>
        <View>
          <Text style={styles.label}>Limit</Text>
          <Text style={styles.value}>{budget.monthlyLimit}</Text>
        </View>

        <View>
          <Text style={styles.label}>Spent</Text>
          <Text style={styles.value}>{budget.spent}</Text>
        </View>

        <View>
          <Text style={styles.label}>Remaining</Text>
          <Text style={styles.value}>{budget.remaining}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#5f6d4f',
    borderRadius: 16,
    marginBottom: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    color: '#eff4eb',
    fontSize: 14,
    fontWeight: '700',
  },
  percent: {
    color: '#dce7d1',
    fontSize: 12,
    fontWeight: '700',
  },
  track: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    height: 8,
    marginBottom: 12,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    height: '100%',
  },
  valuesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: '#dce3d3',
    fontSize: 11,
    fontWeight: '600',
  },
  value: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
});
