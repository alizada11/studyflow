import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { signIn } from '@services/auth';
import { spacing, typography } from '@theme';

import {
  AuthScreen,
  LoadingOverlay,
  PasswordInput,
  PrimaryButton,
  TextInput,
} from '../components';
import { useAuthTheme } from '../components/useAuthTheme';
import { loginSchema, type LoginFormValues } from '../schemas';

export function LoginScreen() {
  const theme = useAuthTheme();
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    setError,
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    const result = await signIn(values);

    if (!result.ok) {
      setError('root', { message: result.error.message });
      return;
    }

    router.replace('/(home)');
  });

  return (
    <AuthScreen
      eyebrow="Welcome back"
      footer={
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(auth)/register')}
        >
          <Text
            style={[styles.footerText, { color: theme.colors.textSecondary }]}
          >
            New to StudyFlow?{' '}
            <Text style={{ color: theme.colors.primary }}>Create account</Text>
          </Text>
        </Pressable>
      }
      subtitle="Sign in to continue your study planning."
      title="Log in"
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
            placeholder="Enter your password"
            value={value}
          />
        )}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/(auth)/forgot-password')}
        style={styles.forgot}
      >
        <Text style={[styles.link, { color: theme.colors.primary }]}>
          Forgot password?
        </Text>
      </Pressable>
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
          label="Sign in"
          loading={isSubmitting}
          onPress={onSubmit}
        />
      </View>
      <LoadingOverlay message="Signing you in..." visible={isSubmitting} />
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
  forgot: {
    alignSelf: 'flex-end',
    minHeight: 36,
    justifyContent: 'center',
  },
  link: {
    ...typography.bodySmall,
    fontWeight: '700',
  },
});
