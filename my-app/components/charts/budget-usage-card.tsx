import { StyleSheet, View } from 'react-native';

import type { BudgetSegment } from '@/types/charts';
import { BudgetDonutChart } from './budget-donut-chart';

type BudgetUsageCardProps = {
  usedPercent: number;
  segments: BudgetSegment[];
};

export function BudgetUsageCard({ usedPercent, segments }: BudgetUsageCardProps) {
  return (
    <View style={styles.card}>
      <BudgetDonutChart usedPercent={usedPercent} segments={segments} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#d9dde3',
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    paddingVertical: 14,
  },
});
