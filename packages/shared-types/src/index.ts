// ===========================================
// Flicke Shared Types - Source of Truth
// ===========================================
// This file defines all TypeScript types used across
// the entire Flicke platform (server, mobile, web).
// NO 'any' types allowed - strict type safety enforced.
// ===========================================

// -------------------- Enums & Categories --------------------

/**
 * Safe content categories for Flicks
 * Used for content organization and filtering
 */
export type FlickCategory = 
  | 'FOOD' 
  | 'KIDS' 
  | 'FAMILY' 
  | 'LGBTQ' 
  | 'HELP' 
  | 'GENERAL';

/**
 * Report status for content moderation
 */
export type ReportStatus = 'PENDING' | 'RESOLVED' | 'REJECTED';

/**
 * User trust levels based on behavior
 */
export type TrustLevel = 'NEW' | 'TRUSTED' | 'VERIFIED' | 'CREATOR';

// -------------------- User Types --------------------

/**
 * Core user interface
 */
export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  isBanned: boolean;
  trustScore: number;
  trustLevel: TrustLevel;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Public user profile (safe to expose)
 */
export type PublicUser = Pick<User, 'id' | 'username' | 'avatarUrl' | 'trustLevel'>;

/**
 * User creation payload
 */
export interface CreateUserInput {
  username: string;
  email: string;
  password: string;
}

/**
 * User update payload
 */
export interface UpdateUserInput {
  username?: string;
  email?: string;
  avatarUrl?: string | null;
}

// -------------------- Flick (Video) Types --------------------

/**
 * Core Flick (video) interface - the heart of the system
 */
export interface Flick {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  category: FlickCategory;
  isSafe: boolean; // Database gatekeeper - must be approved manually or by AI
  viewCount: number;
  appreciationCount: number; // "פרגון" instead of "likes"
  creatorId: string;
  creator: PublicUser;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Flick creation payload
 */
export interface CreateFlickInput {
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  category: FlickCategory;
}

/**
 * Flick update payload
 */
export interface UpdateFlickInput {
  title?: string;
  description?: string | null;
  category?: FlickCategory;
  isSafe?: boolean;
}

/**
 * Flick feed item (optimized for list rendering)
 */
export interface FlickFeedItem {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string | null;
  category: FlickCategory;
  appreciationCount: number;
  creator: Pick<PublicUser, 'username' | 'avatarUrl'>;
}

// -------------------- Report Types --------------------

/**
 * Content report interface for moderation
 */
export interface Report {
  id: string;
  flickId: string;
  userId: string;
  reason: string;
  details: string | null;
  status: ReportStatus;
  resolvedAt: Date | null;
  resolvedBy: string | null;
  createdAt: Date;
}

/**
 * Report creation payload
 */
export interface CreateReportInput {
  flickId: string;
  reason: string;
  details?: string;
}

/**
 * Report resolution payload (admin only)
 */
export interface ResolveReportInput {
  status: 'RESOLVED' | 'REJECTED';
  adminNotes?: string;
}

// -------------------- Appreciation Types --------------------

/**
 * Appreciation record ("פרגון" instead of "like")
 */
export interface Appreciation {
  id: string;
  flickId: string;
  userId: string;
  createdAt: Date;
}

// -------------------- Wellbeing Types --------------------

/**
 * User wellbeing session tracking
 */
export interface WellbeingSession {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date | null;
  totalWatchTime: number; // in seconds
  flicksWatched: number;
  breaksTaken: number;
}

/**
 * Wellbeing reminder settings
 */
export interface WellbeingSettings {
  userId: string;
  reminderInterval: number; // minutes
  dailyLimit: number | null; // minutes, null = no limit
  isEnabled: boolean;
}

// -------------------- API Response Types --------------------

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

/**
 * API error response
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

/**
 * API success response wrapper
 */
export interface ApiResponse<T> {
  success: true;
  data: T;
}

/**
 * API error response wrapper
 */
export interface ApiErrorResponse {
  success: false;
  error: ApiError;
}

// -------------------- Auth Types --------------------

/**
 * Login credentials
 */
export interface LoginInput {
  email: string;
  password: string;
}

/**
 * Auth tokens response
 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Authenticated user response
 */
export interface AuthenticatedUser {
  user: User;
  tokens: AuthTokens;
}

// -------------------- SafeSpace (Help) Types --------------------

/**
 * SafeSpace resource for help/support
 */
export interface SafeSpaceResource {
  id: string;
  title: string;
  description: string;
  category: 'CRISIS' | 'SUPPORT' | 'INFORMATION' | 'COMMUNITY';
  url: string | null;
  phoneNumber: string | null;
  isEmergency: boolean;
  countryCode: string;
}

// -------------------- Admin Types --------------------

/**
 * Admin dashboard statistics
 */
export interface AdminStats {
  totalUsers: number;
  totalFlicks: number;
  pendingReports: number;
  flaggedFlicks: number;
  newUsersToday: number;
  newFlicksToday: number;
}

/**
 * Moderation queue item
 */
export interface ModerationQueueItem {
  flick: Flick;
  reports: Report[];
  reportCount: number;
  firstReportedAt: Date;
}

// -------------------- Type Guards --------------------

/**
 * Check if a value is a valid FlickCategory
 */
export function isFlickCategory(value: unknown): value is FlickCategory {
  return (
    typeof value === 'string' &&
    ['FOOD', 'KIDS', 'FAMILY', 'LGBTQ', 'HELP', 'GENERAL'].includes(value)
  );
}

/**
 * Check if a value is a valid ReportStatus
 */
export function isReportStatus(value: unknown): value is ReportStatus {
  return (
    typeof value === 'string' &&
    ['PENDING', 'RESOLVED', 'REJECTED'].includes(value)
  );
}

// -------------------- Utility Types --------------------

/**
 * Make specific keys optional
 */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * Make specific keys required
 */
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;

/**
 * Extract ID type from entity
 */
export type EntityId<T extends { id: string }> = T['id'];
