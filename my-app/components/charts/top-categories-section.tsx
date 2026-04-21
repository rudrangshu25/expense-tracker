import { StyleSheet, Text, View } from 'react-native';

import type { CategorySpending } from '@/types/charts';
import { CategorySpendingRow } from './category-spending-row';

type TopCategoriesSectionProps = {
  items: CategorySpending[];
};

export function TopCategoriesSection({ items }: TopCategoriesSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Top Categories</Text>

      {items.map((item) => (
        <CategorySpendingRow key={item.id} item={item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#9ea3ac',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
});
