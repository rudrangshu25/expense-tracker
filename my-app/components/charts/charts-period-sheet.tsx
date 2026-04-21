import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ChartPeriod } from '@/types/charts';

type ChartsPeriodSheetProps = {
  visible: boolean;
  options: ChartPeriod[];
  selectedPeriod: ChartPeriod;
  onSelectPeriod: (period: ChartPeriod) => void;
  onClose: () => void;
};

export function ChartsPeriodSheet({
  visible,
  options,
  selectedPeriod,
  onSelectPeriod,
  onClose,
}: ChartsPeriodSheetProps) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Choose Period</Text>

        {options.map((period) => {
          const isActive = period === selectedPeriod;

          return (
            <Pressable
              key={period}
              onPress={() => {
                onSelectPeriod(period);
                onClose();
              }}
              style={[styles.optionButton, isActive ? styles.optionButtonActive : styles.optionButtonIdle]}>
              <Text style={[styles.optionText, isActive ? styles.optionTextActive : styles.optionTextIdle]}>
                {period}
              </Text>
            </Pressable>
          );
        })}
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
    marginBottom: 12,
  },
  optionButton: {
    borderRadius: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionButtonActive: {
    backgroundColor: '#e9eddf',
  },
  optionButtonIdle: {
    backgroundColor: '#f0f1f3',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '700',
  },
  optionTextActive: {
    color: '#4f5d42',
  },
  optionTextIdle: {
    color: '#626a74',
  },
});
