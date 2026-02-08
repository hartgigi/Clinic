// Subscription Plans
export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'free',
    name: 'free',
    displayName: 'Free',
    price: 0,
    maxBranches: 1,
    maxConversations: 100,
  },
  PRO: {
    id: 'pro',
    name: 'pro',
    displayName: 'Pro',
    price: 2990,
    maxBranches: 5,
    maxConversations: 1000,
  },
  ENTERPRISE: {
    id: 'enterprise',
    name: 'enterprise',
    displayName: 'Enterprise',
    price: 9990,
    maxBranches: -1, // unlimited
    maxConversations: -1, // unlimited
  },
} as const;

// Agent Types
export const AGENT_TYPES = {
  GENERAL: 'general',
  FOLLOWUP: 'followup',
  POSTCARE: 'postcare',
  PROMOTION: 'promotion',
  SUMMARY: 'summary',
  INSIGHT: 'insight',
} as const;

// Conversation Status
export const CONVERSATION_STATUS = {
  NEW: 'new',
  FOLLOWING: 'following',
  BOOKED: 'booked',
  DONE: 'done',
} as const;

// User Roles
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  FRANCHISE_OWNER: 'franchise_owner',
  BRANCH_ADMIN: 'branch_admin',
} as const;

// Channels
export const CHANNELS = {
  WEB: 'web',
  LINE: 'line',
  FACEBOOK: 'facebook',
  INSTAGRAM: 'instagram',
  TIKTOK: 'tiktok',
} as const;

