/**
 * Singleton Supabase client configured for Expo and Secure Store auth sessions.
 */
import 'react-native-url-polyfill/auto';

import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { supabaseEnv } from './env';
import type { Database } from './types';

type SupabaseStorageAdapter = {
  getItem: (key: string) => Promise<string | null>;
  removeItem: (key: string) => Promise<void>;
  setItem: (key: string, value: string) => Promise<void>;
};

const secureStoreAdapter: SupabaseStorageAdapter = {
  async getItem(key) {
    if (Platform.OS === 'web') {
      return window.localStorage.getItem(key);
    }

    return SecureStore.getItemAsync(key);
  },
  async removeItem(key) {
    if (Platform.OS === 'web') {
      window.localStorage.removeItem(key);
      return;
    }

    await SecureStore.deleteItemAsync(key);
  },
  async setItem(key, value) {
    if (Platform.OS === 'web') {
      window.localStorage.setItem(key, value);
      return;
    }

    await SecureStore.setItemAsync(key, value);
  },
};

const createStudyFlowSupabaseClient = () =>
  createClient<Database>(supabaseEnv.url, supabaseEnv.publishableKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: false,
      persistSession: true,
      storage: secureStoreAdapter,
    },
  });

type StudyFlowSupabaseClient = ReturnType<typeof createStudyFlowSupabaseClient>;

let supabaseClient: StudyFlowSupabaseClient | null = null;

export const getSupabaseClient = (): StudyFlowSupabaseClient => {
  if (supabaseClient) {
    return supabaseClient;
  }

  supabaseClient = createStudyFlowSupabaseClient();

  return supabaseClient;
};

export const supabase = getSupabaseClient();
