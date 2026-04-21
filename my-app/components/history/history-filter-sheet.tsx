import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import type { TransactionFilter } from '@/types/history';

type HistoryFilterSheetProps = {
  visible: boolean;
  selectedFilter: TransactionFilter;
  filters: TransactionFilter[];
  onSelectFilter: (filter: TransactionFilter) => void;
  onClose: () => void;
};

export function HistoryFilterSheet({
  visible,
  selectedFilter,
  filters,
  onSelectFilter,
  onClose,
}: HistoryFilterSheetProps) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Filter Transactions</Text>

        <View style={styles.optionsWrap}>
          {filters.map((filter) => {
            const isActive = filter === selectedFilter;

            return (
              <Pressable
                key={filter}
                onPress={() => onSelectFilter(filter)}
                style={[styles.optionButton, isActive ? styles.optionButtonActive : styles.optionButtonIdle]}>
                <Text style={[styles.optionText, isActive ? styles.optionTextActive : styles.optionTextIdle]}>
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.doneButton} onPress={onClose}>
          <Text style={styles.doneButtonText}>Done</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    flex: 1,
  },
  sheet: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingBottom: 24,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: '#d4d4d7',
    borderRadius: 20,
    height: 5,
    marginBottom: 14,
    width: 46,
  },
  title: {
    color: '#30333a',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 14,
  },
  optionsWrap: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  optionButton: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  optionButtonActive: {
    backgroundColor: '#5f6d4f',
  },
  optionButtonIdle: {
    backgroundColor: '#ececee',
  },
  optionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  optionTextActive: {
    color: '#ffffff',
  },
  optionTextIdle: {
    color: '#666c76',
  },
  doneButton: {
    alignItems: 'center',
    backgroundColor: '#262a31',
    borderRadius: 14,
    paddingVertical: 12,
  },
  doneButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});
