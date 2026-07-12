import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import {
  AuthScreen,
  PrimaryButton,
  SecondaryButton,
  SocialButton,
} from '../components';
import { useAuthTheme } from '../components/useAuthTheme';

export function WelcomeScreen() {
  const theme = useAuthTheme();

  return (
    <AuthScreen
      eyebrow="StudyFlow"
      subtitle="Plan smarter, protect your focus, and keep your study rhythm beautifully organized."
      title="Your calm command center for university life."
    >
      <View style={styles.actions}>
        <PrimaryButton
          label="Create account"
          onPress={() => router.push('/(auth)/register')}
        />
        <SecondaryButton
          label="Sign in"
          onPress={() => router.push('/(auth)/login')}
        />
        <SocialButton disabled label="Continue with Google" />
      </View>
      <Text style={[styles.note, { color: theme.colors.textTertiary }]}>
        Google sign-in is prepared as a design placeholder and is not enabled.
      </Text>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 12,
  },
  note: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});
