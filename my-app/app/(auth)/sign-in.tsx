import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthHeader, AuthInput, AuthPrimaryButton } from '@/components/auth';
import { useAuth } from '@/hooks/use-auth';

export default function SignInScreen() {
	const { clearError, errorMessage, isSubmitting, signIn } = useAuth();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [hidePassword, setHidePassword] = useState(true);

	const handleSignIn = async () => {
		const normalizedEmail = email.trim().toLowerCase();

		if (!normalizedEmail || !password.trim()) {
			Alert.alert('Missing details', 'Please enter both email and password.');
			return;
		}

		try {
			await signIn({
				email: normalizedEmail,
				password,
			});
		} catch {
			// Context state handles error display.
		}
	};

	return (
		<SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
			<ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
				<AuthHeader title="Sign In" subtitle="Welcome back to your Expense Tracker" />

				<AuthInput
					icon="mail"
					label="EMAIL"
					onChangeText={(text) => {
						clearError();
						setEmail(text);
					}}
					placeholder="you@example.com"
					value={email}
				/>

				<AuthInput
					icon="lock-closed"
					label="PASSWORD"
					onChangeText={(text) => {
						clearError();
						setPassword(text);
					}}
					onToggleSecure={() => setHidePassword((prev) => !prev)}
					placeholder="Enter your password"
					secureTextEntry={hidePassword}
					value={password}
				/>

				<Pressable style={styles.forgotWrap}>
					<Text style={styles.forgotText}>Forgot password?</Text>
				</Pressable>

				{errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

				<AuthPrimaryButton
					disabled={isSubmitting}
					title={isSubmitting ? 'Signing In...' : 'Sign In'}
					onPress={() => {
						void handleSignIn();
					}}
				/>

				<View style={styles.footerRow}>
					<Text style={styles.footerText}>New here?</Text>
					<Link href="/sign-up" style={styles.footerLink}>
						Create Account
					</Link>
				</View>
			</ScrollView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: {
		backgroundColor: '#f3f3f3',
		flex: 1,
	},
	content: {
		flexGrow: 1,
		justifyContent: 'center',
		paddingHorizontal: 16,
		paddingTop: 10,
		paddingBottom: 20,
	},
	forgotWrap: {
		alignItems: 'flex-end',
		marginBottom: 6,
		marginTop: -2,
	},
	forgotText: {
		color: '#6f7480',
		fontSize: 12,
		fontWeight: '700',
	},
	errorText: {
		color: '#a03c43',
		fontSize: 12,
		fontWeight: '700',
		marginBottom: 8,
	},
	footerRow: {
		alignItems: 'center',
		flexDirection: 'row',
		gap: 5,
		justifyContent: 'center',
		marginTop: 16,
	},
	footerText: {
		color: '#7b818d',
		fontSize: 13,
		fontWeight: '600',
	},
	footerLink: {
		color: '#5f6d4f',
		fontSize: 13,
		fontWeight: '800',
	},
});
