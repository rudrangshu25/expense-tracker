import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiRequestError } from '@/api/http';
import { settingsApi } from '@/api/settings';
import { PageTitleHeader } from '@/components/ui/page-title-header';
import { useAuth } from '@/hooks/use-auth';
import { settingsOverview, settingsSections, SettingsOverviewCard, SettingsSection } from '@/components/settings';
import type { UpdateUserSettingsRequestDto } from '@/types/settings-api';
import type { SettingItem } from '@/types/settings';

const currencyLabels: Record<string, string> = {
  INR: 'Indian Rupee',
  USD: 'US Dollar',
  EUR: 'Euro',
};

const resolveRequestError = (error: unknown): string => {
  if (error instanceof ApiRequestError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Please try again.';
};

export default function SettingsRootScreen() {
  const { token } = useAuth();
  const initialToggleState = useMemo(
    () =>
      settingsSections.reduce((acc, section) => {
        section.items.forEach((item) => {
          if (item.type === 'toggle') {
            acc[item.id] = item.defaultValue ?? false;
          }
        });

        return acc;
      }, {} as Record<string, boolean>),
    []
  );

  const [toggleState, setToggleState] = useState<Record<string, boolean>>(initialToggleState);
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    let isCancelled = false;

    const loadSettings = async () => {
      setIsLoadingSettings(true);

      try {
        const response = await settingsApi.get(token);
        if (isCancelled) {
          return;
        }

        const settings = response.settings;
        setCurrencyCode(settings.currency);
        setToggleState((prev) => ({
          ...prev,
          notifications: settings.notifications.enabled,
          reminders: settings.notifications.reminders,
          'dark-mode': settings.theme === 'dark',
          biometric: settings.security.biometricLock,
        }));
      } catch (error) {
        if (isCancelled) {
          return;
        }

        console.warn('Failed to load settings', error);
      } finally {
        if (!isCancelled) {
          setIsLoadingSettings(false);
        }
      }
    };

    void loadSettings();

    return () => {
      isCancelled = true;
    };
  }, [token]);

  const persistSettingsUpdate = async (
    payload: UpdateUserSettingsRequestDto,
    rollback: () => void,
  ): Promise<void> => {
    if (!token) {
      rollback();
      Alert.alert('Session expired', 'Please sign in again to update settings.');
      return;
    }

    try {
      const response = await settingsApi.update(token, payload);
      setCurrencyCode(response.settings.currency);
    } catch (error) {
      rollback();
      Alert.alert('Could not save settings', resolveRequestError(error));
    }
  };

  const handleToggle = (id: string, nextValue: boolean) => {
    const previousValue = toggleState[id] ?? false;
    setToggleState((prev) => ({ ...prev, [id]: nextValue }));

    let payload: UpdateUserSettingsRequestDto | null = null;
    if (id === 'notifications') {
      payload = {
        notifications: {
          enabled: nextValue,
          budgetAlerts: nextValue,
          weeklySummary: nextValue,
        },
      };
    } else if (id === 'reminders') {
      payload = {
        notifications: {
          reminders: nextValue,
        },
      };
    } else if (id === 'dark-mode') {
      payload = {
        theme: nextValue ? 'dark' : 'system',
      };
    } else if (id === 'biometric') {
      payload = {
        security: {
          biometricLock: nextValue,
        },
      };
    }

    if (!payload) {
      return;
    }

    void persistSettingsUpdate(payload, () => {
      setToggleState((prev) => ({ ...prev, [id]: previousValue }));
    });
  };

  const handleChangeCurrency = (nextCurrency: string) => {
    const normalizedCurrency = nextCurrency.toUpperCase();
    const previousCurrency = currencyCode;

    setCurrencyCode(normalizedCurrency);
    void persistSettingsUpdate(
      {
        currency: normalizedCurrency,
      },
      () => {
        setCurrencyCode(previousCurrency);
      },
    );
  };

  const handlePressLink = (item: SettingItem) => {
    if (item.id === 'currency') {
      Alert.alert('Select Currency', 'Choose the currency to display amounts in.', [
        { text: 'INR', onPress: () => handleChangeCurrency('INR') },
        { text: 'USD', onPress: () => handleChangeCurrency('USD') },
        { text: 'EUR', onPress: () => handleChangeCurrency('EUR') },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }

    Alert.alert(item.title, 'This settings page will be added next.');
  };

  const resolvedCurrencyLabel = currencyLabels[currencyCode] ?? 'Preferred Currency';

  const resolvedSections = useMemo(
    () =>
      settingsSections.map((section) => ({
        ...section,
        items: section.items.map((item) => {
          if (item.id !== 'currency') {
            return item;
          }

          return {
            ...item,
            subtitle: `${resolvedCurrencyLabel} (${currencyCode})`,
          };
        }),
      })),
    [currencyCode, resolvedCurrencyLabel],
  );

  const overviewTag = isLoadingSettings ? 'Syncing...' : `${currencyCode} Enabled`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <PageTitleHeader title="Settings" />
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <SettingsOverviewCard
            title={settingsOverview.title}
            subtitle={settingsOverview.subtitle}
            tag={overviewTag}
          />

          {resolvedSections.map((section) => (
            <SettingsSection
              key={section.id}
              section={section}
              toggleState={toggleState}
              onToggle={handleToggle}
              onPressLink={handlePressLink}
            />
          ))}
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
