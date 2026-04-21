import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuth } from '@/hooks/use-auth';

export default function Index() {
	const { status } = useAuth();

	if (status === 'bootstrapping') {
		return (
			<View style={styles.bootContainer}>
				<ActivityIndicator size="large" color="#5f6d4f" />
			</View>
		);
	}

	return <Redirect href={status === 'authenticated' ? '/(tabs)/home' : '/sign-in'} />;
}

const styles = StyleSheet.create({
	bootContainer: {
		alignItems: 'center',
		backgroundColor: '#f3f3f3',
		flex: 1,
		justifyContent: 'center',
	},
});
