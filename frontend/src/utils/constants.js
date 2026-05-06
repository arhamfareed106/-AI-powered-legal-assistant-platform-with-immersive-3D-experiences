// API Configuration
export const API_CONFIG = {
  baseURL: 'http://localhost:8000',
  wsUrl: 'ws://localhost:8000',
  timeout: 30000,
  retryAttempts: 3,
  retryDelay: 1000,
};

// Routes
export const ROUTES = {
  HOME: '/',
  CHAT: '/chat',
  DASHBOARD: '/dashboard',
  DOCUMENTS: '/documents',
  CONSULTATION: '/consultation',
  PRICING: '/pricing',
  ABOUT: '/about',
  CONTACT: '/contact',
  LEGAL_LIBRARY: '/legal-library',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
};

// User roles
export const USER_ROLES = {
  CLIENT: 'client',
  LAWYER: 'lawyer',
  ADMIN: 'admin',
};

// Subscription tiers
export const SUBSCRIPTION_TIERS = {
  FREE: 'free',
  BASIC: 'basic',
  PREMIUM: 'premium',
  ENTERPRISE: 'enterprise',
};

// Case statuses
export const CASE_STATUSES = {
  ACTIVE: 'active',
  PENDING: 'pending',
  CLOSED: 'closed',
  APPEAL: 'appeal',
};

// Document types
export const DOCUMENT_TYPES = {
  CONTRACT: 'contract',
  PLEADING: 'pleading',
  BRIEF: 'brief',
  EVIDENCE: 'evidence',
};

// Message roles
export const MESSAGE_ROLES = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system',
};

// Conversation statuses
export const CONVERSATION_STATUSES = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
  DELETED: 'deleted',
};

// Practice areas
export const PRACTICE_AREAS = [
  'Corporate Law',
  'Criminal Defense',
  'Family Law',
  'Immigration Law',
  'Intellectual Property',
  'Personal Injury',
  'Real Estate Law',
  'Employment Law',
  'Bankruptcy Law',
  'Tax Law',
  'Estate Planning',
  'Civil Litigation',
];

// Jurisdictions
export const JURISDICTIONS = [
  'Federal',
  'California',
  'New York',
  'Texas',
  'Florida',
  'Illinois',
  'Pennsylvania',
  'Ohio',
  'Georgia',
  'North Carolina',
  'Michigan',
];

// UI Constants
export const UI_CONSTANTS = {
  SIDEBAR_WIDTH: 280,
  HEADER_HEIGHT: 64,
  ANIMATION_DURATION: 300,
  DEBOUNCE_DELAY: 300,
  TOAST_DURATION: 4000,
  PAGE_SIZE: 20,
};

// WebSocket events
export const WS_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  MESSAGE: 'message',
  TYPING: 'typing',
  STOP_TYPING: 'stop_typing',
  PRESENCE: 'presence',
  ERROR: 'error',
};

// Payment methods
export const PAYMENT_METHODS = {
  CARD: 'card',
  BANK_TRANSFER: 'bank_transfer',
  PAYPAL: 'paypal',
};

// Notification types
export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
};

// File upload constants
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'text/plain',
  ],
};

// Three.js constants
export const THREE_CONSTANTS = {
  CAMERA_FOV: 75,
  CAMERA_NEAR: 0.1,
  CAMERA_FAR: 1000,
  PIXEL_RATIO: window.devicePixelRatio || 1,
  ANIMATION_FPS: 60,
};

// AI Model constants
export const AI_MODELS = {
  PRIMARY: 'gpt-4',
  LEGAL_REASONING: 'claude-3',
  EMBEDDINGS: 'text-embedding-ada-002',
};

// Rate limits
export const RATE_LIMITS = {
  CHAT_MESSAGES_PER_MINUTE: 10,
  DOCUMENT_UPLOADS_PER_HOUR: 20,
  API_REQUESTS_PER_MINUTE: 60,
};

// Feature flags
export const FEATURE_FLAGS = {
  ENABLE_3D_COURTROOM: true,
  ENABLE_VOICE_ASSISTANT: true,
  ENABLE_VIDEO_CONSULTATION: true,
  ENABLE_DOCUMENT_SIGNING: true,
  ENABLE_AI_ANALYSIS: true,
};

// Timezone
export const DEFAULT_TIMEZONE = 'America/New_York';

// Date formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  DISPLAY_WITH_TIME: 'MMM dd, yyyy hh:mm a',
  INPUT: 'yyyy-MM-dd',
  DATETIME_INPUT: "yyyy-MM-dd'T'HH:mm",
};

// Local storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_PREFERENCES: 'user_preferences',
  THEME: 'theme',
  RECENT_SEARCHES: 'recent_searches',
};

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Unable to connect to the server. Please check your internet connection.',
  UNAUTHORIZED: 'Please log in to continue.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
  FILE_TOO_LARGE: 'The selected file is too large. Maximum size is 10MB.',
  INVALID_FILE_TYPE: 'The selected file type is not allowed.',
};

// Success messages
export const SUCCESS_MESSAGES = {
  LOGIN: 'Welcome back!',
  REGISTER: 'Account created successfully!',
  DOCUMENT_UPLOADED: 'Document uploaded successfully.',
  DOCUMENT_DELETED: 'Document deleted successfully.',
  MESSAGE_SENT: 'Message sent.',
  PROFILE_UPDATED: 'Profile updated successfully.',
  PASSWORD_RESET: 'Password reset email sent.',
};
