import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuth } from '@/hooks/use-auth';

export default function AuthLayout() {
	const { status } = useAuth();

	if (status === 'bootstrapping') {
		return (
			<View style={styles.bootContainer}>
				<ActivityIndicator size="large" color="#5f6d4f" />
			</View>
		);
	}

	if (status === 'authenticated') {
		return <Redirect href="/(tabs)/home" />;
	}

	return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
	bootContainer: {
		alignItems: 'center',
		backgroundColor: '#f3f3f3',
		flex: 1,
		justifyContent: 'center',
	},
});
