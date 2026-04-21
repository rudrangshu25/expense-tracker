import { StyleSheet, Text, View } from 'react-native';
import type { SpendingCategory } from '@/types/dashboard';

type CategoryProgressRowProps = {
  item: SpendingCategory;
};

export function CategoryProgressRow({ item }: CategoryProgressRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.textRow}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.amount}>{item.amount}</Text>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { backgroundColor: item.color, width: `${item.progress * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 14,
  },
  textRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  name: {
    color: '#616161',
    fontSize: 13,
    fontWeight: '600',
  },
  amount: {
    color: '#5c5c5c',
    fontSize: 13,
    fontWeight: '700',
  },
  track: {
    backgroundColor: '#e4e4e4',
    borderRadius: 99,
    height: 6,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    borderRadius: 99,
    height: '100%',
  },
});
