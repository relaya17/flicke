// ===========================================
// Flicke API Client
// ===========================================

import * as SecureStore from 'expo-secure-store';
import type { 
  ApiResponse, 
  ApiErrorResponse, 
  AuthenticatedUser,
  AuthTokens,
  PaginatedResponse,
  FlickFeedItem,
  Flick,
  User,
  WellbeingSettings,
  WellbeingSession,
  SafeSpaceResource,
} from '@flicke/shared-types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:7607/api';

// Token storage keys
const ACCESS_TOKEN_KEY = 'flicke_access_token';
const REFRESH_TOKEN_KEY = 'flicke_refresh_token';

// Token management
export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function setTokens(tokens: AuthTokens): Promise<void> {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

// API Error class
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Base fetch function
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAccessToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json() as ApiResponse<T> | ApiErrorResponse;

  if (!data.success) {
    throw new ApiError(
      data.error.code,
      data.error.message,
      data.error.details
    );
  }

  return data.data;
}

// ===========================================
// Auth API
// ===========================================

export async function register(
  username: string,
  email: string,
  password: string
): Promise<AuthenticatedUser> {
  return apiFetch<AuthenticatedUser>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

export async function login(
  email: string,
  password: string
): Promise<AuthenticatedUser> {
  return apiFetch<AuthenticatedUser>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<void> {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  if (refreshToken) {
    try {
      await apiFetch('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Ignore errors during logout
    }
  }
  await clearTokens();
}

// ===========================================
// Flicks API
// ===========================================

interface FeedParams {
  page?: number;
  pageSize?: number;
  category?: string;
}

export async function getFeed(
  params: FeedParams = {}
): Promise<PaginatedResponse<FlickFeedItem>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.pageSize) searchParams.set('pageSize', String(params.pageSize));
  if (params.category) searchParams.set('category', params.category);

  const query = searchParams.toString();
  return apiFetch<PaginatedResponse<FlickFeedItem>>(
    `/flicks/feed${query ? `?${query}` : ''}`
  );
}

export async function getFlick(id: string): Promise<Flick> {
  return apiFetch<Flick>(`/flicks/${id}`);
}

export async function appreciateFlick(id: string): Promise<void> {
  await apiFetch(`/flicks/${id}/appreciate`, { method: 'POST' });
}

export async function removeAppreciation(id: string): Promise<void> {
  await apiFetch(`/flicks/${id}/appreciate`, { method: 'DELETE' });
}

// ===========================================
// Reports API
// ===========================================

export async function reportFlick(
  flickId: string,
  reason: string,
  details?: string
): Promise<void> {
  await apiFetch('/reports', {
    method: 'POST',
    body: JSON.stringify({ flickId, reason, details }),
  });
}

// ===========================================
// User API
// ===========================================

export async function getCurrentUser(): Promise<User> {
  return apiFetch<User>('/users/me');
}

export async function updateProfile(data: {
  username?: string;
  avatarUrl?: string | null;
}): Promise<User> {
  return apiFetch<User>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

// ===========================================
// Wellbeing API
// ===========================================

export async function getWellbeingSettings(): Promise<WellbeingSettings> {
  return apiFetch<WellbeingSettings>('/wellbeing/settings');
}

export async function updateWellbeingSettings(
  settings: Partial<WellbeingSettings>
): Promise<WellbeingSettings> {
  return apiFetch<WellbeingSettings>('/wellbeing/settings', {
    method: 'PATCH',
    body: JSON.stringify(settings),
  });
}

export async function startWellbeingSession(): Promise<WellbeingSession> {
  return apiFetch<WellbeingSession>('/wellbeing/sessions', {
    method: 'POST',
  });
}

export async function updateCurrentSession(data: {
  totalWatchTime?: number;
  flicksWatched?: number;
  breaksTaken?: number;
}): Promise<WellbeingSession> {
  return apiFetch<WellbeingSession>('/wellbeing/sessions/current', {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function endWellbeingSession(): Promise<WellbeingSession> {
  return apiFetch<WellbeingSession>('/wellbeing/sessions/end', {
    method: 'POST',
  });
}

export async function getSafeSpaceResources(): Promise<SafeSpaceResource[]> {
  return apiFetch<SafeSpaceResource[]>('/wellbeing/safespace');
}
