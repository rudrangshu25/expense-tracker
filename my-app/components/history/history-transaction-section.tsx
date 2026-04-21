import { View } from 'react-native';

import type { TransactionSection } from '@/types/history';
import { HistorySectionTitle } from './history-section-title';
import { HistoryTransactionCard } from './history-transaction-card';

type HistoryTransactionSectionProps = {
  section: TransactionSection;
};

export function HistoryTransactionSection({ section }: HistoryTransactionSectionProps) {
  return (
    <View>
      <HistorySectionTitle title={section.title} />
      {section.items.map((item) => (
        <HistoryTransactionCard key={item.id} item={item} />
      ))}
    </View>
  );
}
