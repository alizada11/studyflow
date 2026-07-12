import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@features/auth/context/AuthProvider';
import { spacing, typography } from '@theme';

import { AuthScreen, LoadingOverlay, PrimaryButton } from '../components';
import { useAuthTheme } from '../components/useAuthTheme';

export function AuthenticatedHomeScreen() {
  const { isLoading, signOut, user } = useAuth();
  const theme = useAuthTheme();

  return (
    <AuthScreen
      eyebrow="Authenticated"
      subtitle="Your secure StudyFlow session is active."
      title="You are signed in"
    >
      <View
        style={[
          styles.panel,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
          Current account
        </Text>
        <Text style={[styles.email, { color: theme.colors.textPrimary }]}>
          {user?.email ?? 'Signed in user'}
        </Text>
      </View>
      <PrimaryButton label="Log out" loading={isLoading} onPress={signOut} />
      <LoadingOverlay message="Signing out..." visible={isLoading} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  email: {
    ...typography.body,
    textAlign: 'center',
  },
  label: {
    ...typography.caption,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  panel: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing[2],
    padding: spacing[5],
  },
});
