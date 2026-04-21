import { StyleSheet, View } from 'react-native';
import type { SummaryStat } from '@/types/dashboard';
import { SummaryStatCard } from './summary-stat-card';

type SummaryCardsProps = {
  items: SummaryStat[];
  onPressItem?: (item: SummaryStat) => void;
};

export function SummaryCards({ items, onPressItem }: SummaryCardsProps) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <SummaryStatCard key={item.id} item={item} onPress={onPressItem ? () => onPressItem(item) : undefined} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
});
