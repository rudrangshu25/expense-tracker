import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthHeader, AuthInput, AuthPrimaryButton } from '@/components/auth';
import { useAuth } from '@/hooks/use-auth';

export default function SignUpScreen() {
	const { clearError, errorMessage, isSubmitting, signUp } = useAuth();
	const [fullName, setFullName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [hidePassword, setHidePassword] = useState(true);
	const [hideConfirmPassword, setHideConfirmPassword] = useState(true);

	const handleCreateAccount = async () => {
		const normalizedName = fullName.trim();
		const normalizedEmail = email.trim().toLowerCase();

		if (!normalizedName || !normalizedEmail || !password.trim() || !confirmPassword.trim()) {
			Alert.alert('Missing details', 'Please complete all fields to create your account.');
			return;
		}

		if (password !== confirmPassword) {
			Alert.alert('Password mismatch', 'Please make sure both password fields match.');
			return;
		}

		try {
			await signUp({
				name: normalizedName,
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
				<AuthHeader title="Sign Up" subtitle="Create your account to track expenses" />

				<AuthInput
					icon="person"
					label="FULL NAME"
					onChangeText={(text) => {
						clearError();
						setFullName(text);
					}}
					placeholder="Your name"
					value={fullName}
				/>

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
					placeholder="Create password"
					secureTextEntry={hidePassword}
					value={password}
				/>

				<AuthInput
					icon="shield-checkmark"
					label="CONFIRM PASSWORD"
					onChangeText={(text) => {
						clearError();
						setConfirmPassword(text);
					}}
					onToggleSecure={() => setHideConfirmPassword((prev) => !prev)}
					placeholder="Confirm password"
					secureTextEntry={hideConfirmPassword}
					value={confirmPassword}
				/>

				{errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

				<AuthPrimaryButton
					disabled={isSubmitting}
					title={isSubmitting ? 'Creating Account...' : 'Create Account'}
					onPress={() => {
						void handleCreateAccount();
					}}
				/>

				<View style={styles.footerRow}>
					<Text style={styles.footerText}>Already have an account?</Text>
					<Link href="/sign-in" style={styles.footerLink}>
						Sign In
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
