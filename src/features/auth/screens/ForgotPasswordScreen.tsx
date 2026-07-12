import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { resetPassword } from '@services/auth';
import { spacing, typography } from '@theme';

import {
  AuthScreen,
  LoadingOverlay,
  PrimaryButton,
  TextInput,
} from '../components';
import { useAuthTheme } from '../components/useAuthTheme';
import { emailSchema, type EmailFormValues } from '../schemas';

export function ForgotPasswordScreen() {
  const theme = useAuthTheme();
  const {
    control,
    formState: { errors, isSubmitSuccessful, isSubmitting },
    handleSubmit,
    setError,
  } = useForm<EmailFormValues>({
    defaultValues: {
      email: '',
    },
    resolver: zodResolver(emailSchema),
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    const result = await resetPassword(email);

    if (!result.ok) {
      setError('root', { message: result.error.message });
    }
  });

  return (
    <AuthScreen
      eyebrow="Password help"
      footer={
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={[styles.footerText, { color: theme.colors.primary }]}>
            Back to sign in
          </Text>
        </Pressable>
      }
      subtitle="Enter your email and we will send a secure password reset link."
      title="Reset your password"
    >
      <Controller
        control={control}
        name="email"
        render={({ field: { onBlur, onChange, value } }) => (
          <TextInput
            autoComplete="email"
            error={errors.email?.message}
            keyboardType="email-address"
            label="Email"
            onBlur={onBlur}
            onChangeText={onChange}
            placeholder="you@university.edu"
            textContentType="emailAddress"
            value={value}
          />
        )}
      />
      {errors.root?.message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.error, { color: theme.colors.danger }]}
        >
          {errors.root.message}
        </Text>
      ) : null}
      {isSubmitSuccessful && !errors.root?.message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.success, { color: theme.colors.success }]}
        >
          Check your inbox for a password reset link.
        </Text>
      ) : null}
      <View style={styles.actions}>
        <PrimaryButton
          label="Send reset link"
          loading={isSubmitting}
          onPress={onSubmit}
        />
      </View>
      <LoadingOverlay message="Sending reset link..." visible={isSubmitting} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: spacing[2],
  },
  error: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  footerText: {
    ...typography.bodySmall,
    fontWeight: '700',
    textAlign: 'center',
  },
  success: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
});
