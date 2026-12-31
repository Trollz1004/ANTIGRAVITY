/**
 * Auth state management using Zustand.
 */

import { create } from 'zustand';
import { api } from './api';
import {
  capturePartnerId,
  clearPartnerId,
  normalizeRef,
} from './partnerAttribution';
import {
  clearSignupSource,
  getStoredSignupSource,
  normalizeSignupSource,
} from './signupSource';

export interface User {
  id?: string;
  user_id: string;
  email: string;
  display_name: string;
  bot_shield_verified: boolean;
  subscription_tier: string | null;
  subscription_active: boolean;
  subscription_expires_at?: string | null;
  has_profile: boolean;
  adult_verified: boolean;
  member_badge?: string | null;
}

interface RegisterPayload {
  email: string;
  password: string;
  displayName: string;
  dateOfBirth: string;
  acceptedTerms: boolean;
  acceptedCookiePolicy: boolean;
  confirmedOver18: boolean;
  referralCode?: string | null;
  signupSource?: string | null;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  loadFailed: boolean;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: (
    idToken: string,
    dateOfBirth?: string,
    referralCode?: string | null,
    signupSource?: string | null
  ) => Promise<void>;
  betaAccess: (code: string, dateOfBirth?: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
}

export const useAuth = create<AuthState>(set => ({
  user: null,
  loading: true,
  loadFailed: false,

  login: async (email, password) => {
    const data = await api.post<{
      access_token: string;
      refresh_token: string;
      user_id: string;
    }>('/auth/login', { email, password });
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('refresh_token', data.refresh_token);
    const user = await api.get<User>('/auth/me');
    set({ user });
  },

  googleLogin: async (idToken, dateOfBirth, referralCode, signupSource) => {
    const resolvedReferralCode =
      referralCode !== undefined
        ? normalizeRef(referralCode)
        : capturePartnerId(window.location.search);
    const resolvedSignupSource =
      signupSource !== undefined
        ? normalizeSignupSource(signupSource)
        : getStoredSignupSource();
    const data = await api.post<{
      access_token: string;
      refresh_token: string;
      user_id: string;
    }>('/auth/google', {
      id_token: idToken,
      ...(dateOfBirth ? { date_of_birth: dateOfBirth } : {}),
      ...(resolvedReferralCode ? { referral_code: resolvedReferralCode } : {}),
      ...(resolvedSignupSource ? { signup_source: resolvedSignupSource } : {}),
    });
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('refresh_token', data.refresh_token);
    clearPartnerId();
    clearSignupSource();
    const user = await api.get<User>('/auth/me');
    set({ user });
  },

  betaAccess: async (code, dateOfBirth) => {
    const data = await api.post<{
      access_token: string;
      refresh_token: string;
      user_id: string;
    }>('/auth/beta-access', {
      code,
      ...(dateOfBirth ? { date_of_birth: dateOfBirth } : {}),
    });
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('refresh_token', data.refresh_token);
    localStorage.removeItem('beta_access_code');
    const user = await api.get<User>('/auth/me');
    set({ user, loading: false });
  },

  register: async ({
    email,
    password,
    displayName,
    dateOfBirth,
    acceptedTerms,
    acceptedCookiePolicy,
    confirmedOver18,
    referralCode,
    signupSource,
  }) => {
    const resolvedSignupSource =
      signupSource !== undefined
        ? normalizeSignupSource(signupSource)
        : getStoredSignupSource();
    const data = await api.post<{
      access_token: string;
      refresh_token: string;
      user_id: string;
    }>('/auth/register', {
      email,
      password,
      display_name: displayName,
      date_of_birth: dateOfBirth,
      accepted_terms: acceptedTerms,
      accepted_cookie_policy: acceptedCookiePolicy,
      confirmed_over_18: confirmedOver18,
      // Influencer attribution. Omitted entirely when absent so the
      // backend default (NULL) applies rather than an empty string.
      ...(referralCode ? { referral_code: referralCode } : {}),
      ...(resolvedSignupSource ? { signup_source: resolvedSignupSource } : {}),
    });
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('refresh_token', data.refresh_token);
    clearPartnerId();
    clearSignupSource();
    const user = await api.get<User>('/auth/me');
    set({ user });
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('beta_access_code');
    set({ user: null, loadFailed: false });
  },

  fetchUser: async () => {
    const accessToken = localStorage.getItem('access_token');
    if (!accessToken) {
      set({ user: null, loading: false, loadFailed: false });
      return;
    }
    try {
      const user = await api.get<User>('/auth/me');
      set({ user, loading: false, loadFailed: false });
    } catch (error) {
      const status = (error as { status?: number })?.status;
      if (status === 401 || status === 403 || status === 404) {
        set({ user: null, loading: false, loadFailed: false });
      } else {
        // The server is out of reach, which says nothing about the member.
        set({ loading: false, loadFailed: true });
      }
    }
  },
}));
