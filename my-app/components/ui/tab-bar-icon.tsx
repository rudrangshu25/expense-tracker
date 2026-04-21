import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

type TabBarIconProps = {
  name: ComponentProps<typeof Ionicons>['name'];
  color: string;
  focused: boolean;
};

export function TabBarIcon({ name, color, focused }: TabBarIconProps) {
  return <Ionicons name={name} size={focused ? 22 : 20} color={color} />;
}
