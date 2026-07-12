import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { signUp } from '@services/auth';
import { spacing, typography } from '@theme';

import {
  AuthScreen,
  LoadingOverlay,
  PasswordInput,
  PrimaryButton,
  TextInput,
} from '../components';
import { useAuthTheme } from '../components/useAuthTheme';
import { registerSchema, type RegisterFormValues } from '../schemas';

export function RegisterScreen() {
  const theme = useAuthTheme();
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    setError,
  } = useForm<RegisterFormValues>({
    defaultValues: {
      confirmPassword: '',
      email: '',
      password: '',
    },
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    const result = await signUp({ email, password });

    if (!result.ok) {
      setError('root', { message: result.error.message });
      return;
    }

    router.replace(result.data.session ? '/(home)' : '/(auth)/login');
  });

  return (
    <AuthScreen
      eyebrow="Start focused"
      footer={
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(auth)/login')}
        >
          <Text
            style={[styles.footerText, { color: theme.colors.textSecondary }]}
          >
            Already have an account?{' '}
            <Text style={{ color: theme.colors.primary }}>Sign in</Text>
          </Text>
        </Pressable>
      }
      subtitle="Create your StudyFlow account with email and password."
      title="Create account"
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
      <Controller
        control={control}
        name="password"
        render={({ field: { onBlur, onChange, value } }) => (
          <PasswordInput
            error={errors.password?.message}
            label="Password"
            onBlur={onBlur}
            onChangeText={onChange}
            placeholder="At least 8 characters"
            value={value}
          />
        )}
      />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onBlur, onChange, value } }) => (
          <PasswordInput
            error={errors.confirmPassword?.message}
            label="Confirm password"
            onBlur={onBlur}
            onChangeText={onChange}
            placeholder="Repeat your password"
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
      <View style={styles.actions}>
        <PrimaryButton
          label="Create account"
          loading={isSubmitting}
          onPress={onSubmit}
        />
      </View>
      <LoadingOverlay
        message="Creating your account..."
        visible={isSubmitting}
      />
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
    textAlign: 'center',
  },
});
