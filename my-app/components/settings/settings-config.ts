import type { SettingSection } from '@/types/settings';

export const settingsOverview = {
  title: 'Smart Controls',
  subtitle: 'Manage preferences for tracking, notifications, and security.',
};

export const settingsSections: SettingSection[] = [
  {
    id: 'preferences',
    title: 'Preferences',
    items: [
      {
        id: 'currency',
        title: 'Currency',
        subtitle: 'Preferred currency',
        icon: 'cash',
        iconColor: '#5c6b4d',
        iconBackgroundColor: '#e8ecdf',
        type: 'link',
      },
      {
        id: 'notifications',
        title: 'Notifications',
        subtitle: 'Budget alerts and spending summaries',
        icon: 'notifications',
        iconColor: '#6b5cca',
        iconBackgroundColor: '#e3def7',
        type: 'toggle',
        defaultValue: true,
      },
      {
        id: 'reminders',
        title: 'Expense Reminders',
        subtitle: 'Get daily reminders to log expenses',
        icon: 'alarm',
        iconColor: '#7a756d',
        iconBackgroundColor: '#ebe8e3',
        type: 'toggle',
        defaultValue: true,
      },
      {
        id: 'dark-mode',
        title: 'Dark Mode',
        subtitle: 'Use dark appearance across app',
        icon: 'moon',
        iconColor: '#586474',
        iconBackgroundColor: '#e1e6ed',
        type: 'toggle',
        defaultValue: false,
      },
    ],
  },
  {
    id: 'security-support',
    title: 'Security & Support',
    items: [
      {
        id: 'biometric',
        title: 'Biometric Lock',
        subtitle: 'Unlock app with fingerprint or face',
        icon: 'shield-checkmark',
        iconColor: '#4f7e60',
        iconBackgroundColor: '#dde9e0',
        type: 'toggle',
        defaultValue: true,
      },
      {
        id: 'sync',
        title: 'Sync & Backup',
        subtitle: 'Cloud backup and sync preferences',
        icon: 'sync',
        iconColor: '#646c7a',
        iconBackgroundColor: '#e3e6eb',
        type: 'link',
      },
      {
        id: 'language',
        title: 'Language',
        subtitle: 'English (India)',
        icon: 'language',
        iconColor: '#7a756d',
        iconBackgroundColor: '#ebe8e3',
        type: 'link',
      },
      {
        id: 'help',
        title: 'Help & Support',
        subtitle: 'FAQs and contact support',
        icon: 'help-circle',
        iconColor: '#6f7380',
        iconBackgroundColor: '#e8e9ec',
        type: 'link',
      },
    ],
  },
];