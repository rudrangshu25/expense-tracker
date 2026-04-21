import type Ionicons from '@expo/vector-icons/Ionicons';

export type SettingsItemType = 'link' | 'toggle';

export type SettingItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  iconBackgroundColor: string;
  type: SettingsItemType;
  defaultValue?: boolean;
};

export type SettingSection = {
  id: string;
  title: string;
  items: SettingItem[];
};
