export type ProfileInsight = {
  id: string;
  label: string;
  value: string;
  color: string;
  backgroundColor: string;
};

export type ProfileBudget = {
  monthlyLimit: string;
  spent: string;
  remaining: string;
  usedPercent: number;
};

export type ProfileActionItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: 'person-circle' | 'card' | 'notifications' | 'lock-closed' | 'help-circle' | 'shield-checkmark';
  iconColor: string;
  iconBackgroundColor: string;
};

export type ProfileActionSection = {
  id: string;
  title: string;
  items: ProfileActionItem[];
};
