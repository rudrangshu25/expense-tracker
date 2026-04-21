import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { HistoryFilterOption, HistoryPeriod, TransactionFilter } from '@/types/history';

type HistoryPeriodFilterProps = {
  options: HistoryFilterOption[];
  selectedPeriod: HistoryPeriod;
  selectedFilter: TransactionFilter;
  onSelectPeriod: (period: HistoryPeriod) => void;
  onOpenFilter: () => void;
};

export function HistoryPeriodFilter({
  options,
  selectedPeriod,
  selectedFilter,
  onSelectPeriod,
  onOpenFilter,
}: HistoryPeriodFilterProps) {
  const hasActiveFilter = selectedFilter !== 'All';

  return (
    <View style={styles.container}>
      <View style={styles.leftPills}>
        {options.map((option) => {
          const isSelected = option.label === selectedPeriod;

          return (
            <Pressable
              key={option.id}
              onPress={() => onSelectPeriod(option.label)}
              style={[styles.periodPill, isSelected ? styles.periodPillActive : styles.periodPillIdle]}>
              <Text style={[styles.periodText, isSelected ? styles.periodTextActive : styles.periodTextIdle]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable onPress={onOpenFilter} style={[styles.filterButton, hasActiveFilter && styles.filterButtonActive]}>
        <Ionicons name="funnel" size={17} color={hasActiveFilter ? '#5f6d4f' : '#72777f'} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  leftPills: {
    flexDirection: 'row',
    gap: 8,
  },
  periodPill: {
    borderRadius: 18,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  periodPillActive: {
    backgroundColor: '#5f6d4f',
  },
  periodPillIdle: {
    backgroundColor: '#e4e4e6',
  },
  periodText: {
    fontSize: 12,
    fontWeight: '700',
  },
  periodTextActive: {
    color: '#ffffff',
  },
  periodTextIdle: {
    color: '#6e6e73',
  },
  filterButton: {
    alignItems: 'center',
    borderRadius: 12,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  filterButtonActive: {
    backgroundColor: '#e8eddf',
  },
});
