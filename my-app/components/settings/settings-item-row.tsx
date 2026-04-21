import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import type { SettingItem } from '@/types/settings';

type SettingsItemRowProps = {
  item: SettingItem;
  value?: boolean;
  onToggle: (id: string, nextValue: boolean) => void;
  onPressLink: (item: SettingItem) => void;
};

export function SettingsItemRow({ item, value, onToggle, onPressLink }: SettingsItemRowProps) {
  const isToggle = item.type === 'toggle';

  return (
    <Pressable
      disabled={isToggle}
      onPress={() => onPressLink(item)}
      style={styles.row}>
      <View style={styles.leftWrap}>
        <View style={[styles.iconWrap, { backgroundColor: item.iconBackgroundColor }]}>
          <Ionicons name={item.icon} size={16} color={item.iconColor} />
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </View>

      {isToggle ? (
        <Switch
          onValueChange={(nextValue) => onToggle(item.id, nextValue)}
          thumbColor="#ffffff"
          trackColor={{ false: '#c9ced6', true: '#7a8f63' }}
          value={Boolean(value)}
        />
      ) : (
        <Ionicons name="chevron-forward" size={16} color="#8f949d" />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  leftWrap: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 10,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 12,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    color: '#32363d',
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    color: '#8b9099',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
});
