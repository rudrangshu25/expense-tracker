import { StyleSheet, Text, View } from 'react-native';
import type { QuickAmount } from '@/types/dashboard';
import { QuickAddButton } from './quick-add-button';

type QuickAddSectionProps = {
  items: QuickAmount[];
  onPressAmount?: (amount: number) => void;
  disabled?: boolean;
};

export function QuickAddSection({ items, onPressAmount, disabled = false }: QuickAddSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quick Add Cash</Text>
      <View style={styles.grid}>
        {items.map((item) => (
          <QuickAddButton
            key={item.id}
            amount={item.amount}
            onPress={onPressAmount}
            disabled={disabled}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 22,
  },
  title: {
    color: '#393939',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  grid: {
    columnGap: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 10,
  },
});
