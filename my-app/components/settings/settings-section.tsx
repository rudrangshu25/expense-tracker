import { StyleSheet, Text, View } from 'react-native';

import type { SettingItem, SettingSection } from '@/types/settings';
import { SettingsItemRow } from './settings-item-row';

type SettingsSectionProps = {
  section: SettingSection;
  toggleState: Record<string, boolean>;
  onToggle: (id: string, nextValue: boolean) => void;
  onPressLink: (item: SettingItem) => void;
};

export function SettingsSection({ section, toggleState, onToggle, onPressLink }: SettingsSectionProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>{section.title}</Text>

      <View style={styles.card}>
        {section.items.map((item, index) => (
          <View key={item.id} style={index !== section.items.length - 1 ? styles.rowDivider : undefined}>
            <SettingsItemRow
              item={item}
              value={toggleState[item.id]}
              onPressLink={onPressLink}
              onToggle={onToggle}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#878d96',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#e8e8e8',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  rowDivider: {
    borderBottomColor: '#ececef',
    borderBottomWidth: 1,
  },
});
