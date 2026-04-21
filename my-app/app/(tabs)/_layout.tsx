import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/use-auth';
import { TabBarIcon } from '@/components/ui/tab-bar-icon';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

const tabIcons: Record<string, IoniconName> = {
	home: 'home',
	history: 'time-outline',
	charts: 'bar-chart-outline',
	settings: 'settings-outline',
	income: 'trending-up-outline',
	expense: 'trending-down-outline',
	profile: 'person-outline',
};

export default function TabsLayout() {
	const insets = useSafeAreaInsets();
	const { status } = useAuth();

	if (status === 'bootstrapping') {
		return (
			<View style={styles.bootContainer}>
				<ActivityIndicator size="large" color="#5f6d4f" />
			</View>
		);
	}

	if (status !== 'authenticated') {
		return <Redirect href="/sign-in" />;
	}

	return (
		<Tabs
			initialRouteName="home"
			screenOptions={({ route }) => ({
				headerShown: false,
				tabBarActiveTintColor: '#1d1d1d',
				tabBarInactiveTintColor: '#acacb2',
				tabBarLabelStyle: styles.tabLabel,
				tabBarStyle: {
					...styles.tabBar,
					height: 62 + Math.max(insets.bottom, 6),
					paddingBottom: Math.max(insets.bottom, 6),
				},
				tabBarIcon: ({ color, focused }) => (
					<TabBarIcon name={tabIcons[route.name] ?? 'ellipse'} color={color} focused={focused} />
				),
			})}>
			<Tabs.Screen name="home" options={{ title: 'Home' }} />
			<Tabs.Screen name="history" options={{ title: 'History' }} />
			<Tabs.Screen name="charts" options={{ title: 'Charts' }} />
			<Tabs.Screen name="settings" options={{ title: 'Settings' }} />
			<Tabs.Screen name="income" options={{ href: null, title: 'Income' }} />
			<Tabs.Screen name="expense" options={{ href: null, title: 'Expense' }} />
			<Tabs.Screen name="profile" options={{ href: null, title: 'Profile' }} />
		</Tabs>
	);
}

const styles = StyleSheet.create({
	bootContainer: {
		alignItems: 'center',
		backgroundColor: '#f3f3f3',
		flex: 1,
		justifyContent: 'center',
	},
	tabBar: {
		backgroundColor: '#ffffff',
		borderTopColor: '#e6e6e6',
		borderTopWidth: 1,
		height: 72,
		paddingBottom: 8,
		paddingTop: 6,
	},
	tabLabel: {
		fontSize: 11,
		fontWeight: '600',
		marginBottom: 3,
	},
});
