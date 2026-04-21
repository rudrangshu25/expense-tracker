import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { budgetApi } from '@/api/budget';
import { ApiRequestError } from '@/api/http';
import { transactionApi } from '@/api/transaction';
import {
  profileActionSections,
  ProfileActionsSection,
  ProfileBudgetCard,
  ProfileHeroCard,
  ProfileInsightsRow,
  ProfileSignoutButton,
} from '@/components/profile';
import { useAuth } from '@/hooks/use-auth';
import { PageTitleHeader } from '@/components/ui/page-title-header';
import type { ProfileActionItem, ProfileBudget, ProfileInsight } from '@/types/profile';
import type { TransactionDto } from '@/types/transaction-api';

const toCurrencyAmount = (amount: number, currency: string): string => {
  const normalizedCurrency = currency.trim().toUpperCase();

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: normalizedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${amount.toFixed(2)}`;
  }
};

const toProfileBudget = (budget: {
  monthlyLimit: number;
  spent: number;
  remaining: number;
  usedPercent: number;
  currency: string;
}): ProfileBudget => {
  return {
    monthlyLimit: toCurrencyAmount(budget.monthlyLimit, budget.currency),
    spent: toCurrencyAmount(budget.spent, budget.currency),
    remaining: toCurrencyAmount(Math.max(budget.remaining, 0), budget.currency),
    usedPercent: Math.max(0, Math.min(100, Number(budget.usedPercent.toFixed(0)))),
  };
};

const getCurrentMonthRange = (): { from: string; to: string } => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  monthStart.setHours(0, 0, 0, 0);

  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  monthEnd.setHours(0, 0, 0, 0);

  return {
    from: monthStart.toISOString(),
    to: monthEnd.toISOString(),
  };
};

const buildProfileInsights = (transactions: TransactionDto[], currency: string): ProfileInsight[] => {
  const totals = transactions.reduce(
    (acc, transaction) => {
      if (transaction.type === 'income') {
        acc.income += transaction.amount;
      } else {
        acc.expense += transaction.amount;
        acc.expenseCount += 1;
      }

      return acc;
    },
    { income: 0, expense: 0, expenseCount: 0 },
  );

  const averageExpense = totals.expenseCount > 0 ? totals.expense / totals.expenseCount : 0;

  return [
    {
      id: 'insight-transactions',
      label: 'Transactions',
      value: `${transactions.length}`,
      color: '#5f6d4f',
      backgroundColor: '#e7ecde',
    },
    {
      id: 'insight-income',
      label: 'Income This Month',
      value: toCurrencyAmount(totals.income, currency),
      color: '#6150cd',
      backgroundColor: '#e3def7',
    },
    {
      id: 'insight-average-expense',
      label: 'Avg Expense',
      value: toCurrencyAmount(averageExpense, currency),
      color: '#7a756c',
      backgroundColor: '#ebe8e3',
    },
  ];
};

const defaultBudgetCardData: ProfileBudget = toProfileBudget({
  monthlyLimit: 0,
  spent: 0,
  remaining: 0,
  usedPercent: 0,
  currency: 'INR',
});

const defaultProfileInsights: ProfileInsight[] = buildProfileInsights([], 'INR');

export default function ProfileScreen() {
  const { isSubmitting, signOut, token, user } = useAuth();
  const [budgetCardData, setBudgetCardData] = useState<ProfileBudget>(defaultBudgetCardData);
  const [profileInsightItems, setProfileInsightItems] = useState<ProfileInsight[]>(defaultProfileInsights);

  const identity = {
    name: user?.name ?? 'Your Account',
    email: user?.email ?? 'Sign in to continue',
    memberSince: user?.memberSince ?? 'Member since -',
    plan: user?.plan ?? 'Free Plan',
  };

  const handlePressAction = (item: ProfileActionItem) => {
    Alert.alert(item.title, 'This setting screen will be added next.');
  };

  useEffect(() => {
    if (!token) {
      setBudgetCardData(defaultBudgetCardData);
      setProfileInsightItems(defaultProfileInsights);
      return;
    }

    let isCancelled = false;

    const loadProfileSummary = async () => {
      try {
        const currentMonthRange = getCurrentMonthRange();
        const [budgetResponse, transactions] = await Promise.all([
          budgetApi.get(token),
          transactionApi.listAll(token, {
            from: currentMonthRange.from,
            to: currentMonthRange.to,
          }),
        ]);

        if (isCancelled) {
          return;
        }

        const resolvedCurrency = transactions[0]?.currency ?? budgetResponse.budget.currency ?? 'INR';

        setBudgetCardData(
          toProfileBudget({
            ...budgetResponse.budget,
            currency: resolvedCurrency,
          }),
        );
        setProfileInsightItems(buildProfileInsights(transactions, resolvedCurrency));
      } catch (error) {
        if (isCancelled) {
          return;
        }

        if (error instanceof ApiRequestError && error.statusCode === 401) {
          return;
        }

        console.warn('Failed to load profile data', error);
      }
    };

    void loadProfileSummary();

    return () => {
      isCancelled = true;
    };
  }, [token]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <PageTitleHeader title="Profile" />
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ProfileHeroCard
            name={identity.name}
            email={identity.email}
            memberSince={identity.memberSince}
            plan={identity.plan}
          />
          <ProfileInsightsRow items={profileInsightItems} />
          <ProfileBudgetCard budget={budgetCardData} />

          {profileActionSections.map((section) => (
            <ProfileActionsSection key={section.id} section={section} onPressAction={handlePressAction} />
          ))}

          <ProfileSignoutButton
            disabled={isSubmitting}
            onPress={() => {
              void signOut();
            }}
          />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#f3f3f3',
    flex: 1,
  },
  container: {
    flex: 1,
  },
  headerWrap: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 10,
    paddingHorizontal: 12,
    paddingTop: 0,
  },
});
