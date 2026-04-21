import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SpendingCategory } from '@/types/dashboard';
import { CategoryProgressRow } from './category-progress-row';

type SpendingByCategoryProps = {
  items: SpendingCategory[];
  onPressViewAll?: () => void;
};

export function SpendingByCategory({ items, onPressViewAll }: SpendingByCategoryProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Spending by Category</Text>
        <Pressable onPress={onPressViewAll} disabled={!onPressViewAll}>
          <Text style={styles.link}>View All</Text>
        </Pressable>
      </View>

      <View>
        {items.map((item) => (
          <CategoryProgressRow key={item.id} item={item} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#e8e8e8',
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 0,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    color: '#3a3a3a',
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    color: '#6763d0',
    fontSize: 13,
    fontWeight: '700',
  },
});
