import type { ProfileActionSection } from '@/types/profile';

export const profileActionSections: ProfileActionSection[] = [
  {
    id: 'section-account',
    title: 'Account',
    items: [
      {
        id: 'profile-details',
        title: 'Personal Details',
        subtitle: 'Name, photo, and contact information',
        icon: 'person-circle',
        iconColor: '#5c6a4b',
        iconBackgroundColor: '#e8ecdf',
      },
      {
        id: 'payment-methods',
        title: 'Payment Methods',
        subtitle: 'Cards, UPI, and linked bank accounts',
        icon: 'card',
        iconColor: '#6354c9',
        iconBackgroundColor: '#e4dff7',
      },
    ],
  },
  {
    id: 'section-security',
    title: 'Preferences & Security',
    items: [
      {
        id: 'notifications',
        title: 'Notifications',
        subtitle: 'Budget alerts and reminders',
        icon: 'notifications',
        iconColor: '#7a7467',
        iconBackgroundColor: '#ebe8e2',
      },
      {
        id: 'privacy',
        title: 'Privacy & Lock',
        subtitle: 'App lock, biometrics, and PIN',
        icon: 'lock-closed',
        iconColor: '#596e8f',
        iconBackgroundColor: '#e0e6ef',
      },
      {
        id: 'help',
        title: 'Help Center',
        subtitle: 'FAQs and support',
        icon: 'help-circle',
        iconColor: '#6d6d74',
        iconBackgroundColor: '#e7e7eb',
      },
      {
        id: 'security',
        title: 'Security Checks',
        subtitle: '2FA and login activity',
        icon: 'shield-checkmark',
        iconColor: '#4f7c5f',
        iconBackgroundColor: '#dce9df',
      },
    ],
  },
];