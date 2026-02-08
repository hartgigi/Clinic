// Core Business Types
export interface Franchise {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'inactive';
}

export interface Clinic {
  id: string;
  franchiseId: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'inactive';
}

export interface Branch {
  id: string;
  clinicId: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  officeHours: {
    [key: string]: { open: string; close: string; closed?: boolean };
  };
  services: Service[];
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'inactive';
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // minutes
  category: string;
}

// User & Auth Types
export type UserRole = 'super_admin' | 'franchise_owner' | 'branch_admin';

export interface User {
  id: string;
  email: string;
  displayName?: string;
  role: UserRole;
  franchiseId?: string;
  clinicId?: string;
  branchId?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface SubscriptionPlan {
  id: string;
  name: 'free' | 'pro' | 'enterprise';
  displayName: string;
  price: number;
  features: string[];
  maxBranches: number;
  maxConversations: number;
}

export interface Subscription {
  id: string;
  franchiseId: string;
  planId: string;
  status: 'active' | 'inactive' | 'cancelled' | 'expired';
  startDate: string;
  endDate?: string;
  createdAt: string;
}

// Conversation Types
export type ConversationStatus = 'new' | 'following' | 'booked' | 'done';

export interface Conversation {
  id: string;
  branchId: string;
  customerId: string;
  status: ConversationStatus;
  channel: 'web' | 'line' | 'facebook' | 'instagram' | 'tiktok';
  lastMessageAt: string;
  createdAt: string;
  metadata?: {
    source?: string;
    tags?: string[];
  };
}

export interface Message {
  id: string;
  conversationId: string;
  sender: 'user' | 'ai' | 'admin';
  content: string;
  timestamp: string;
  createdAt?: string;
  branchId?: string;
  agentType?: AgentType;
  metadata?: {
    intent?: string;
    confidence?: number;
  };
}

export interface Customer {
  id: string;
  branchId: string;
  name?: string;
  phone?: string;
  email?: string;
  channel: 'web' | 'line' | 'facebook' | 'instagram' | 'tiktok';
  createdAt: string;
  lastContactAt: string;
  tags?: string[];
}

// AI Agent Types
export type AgentType = 'general' | 'followup' | 'postcare' | 'promotion' | 'summary' | 'insight';

export type AgentTone = 'friendly' | 'formal' | 'casual';

export interface AgentConfig {
  id: string;
  branchId: string;
  agentType: AgentType;
  enabled: boolean;
  tone: AgentTone;
  officeHours: {
    [key: string]: { open: string; close: string; closed?: boolean };
  };
  customPrompt?: string;
  settings: {
    autoReply: boolean;
    followUpDelay: number; // hours
    maxConversationsPerDay?: number;
  };
}

// Dashboard Types
export interface DashboardStats {
  totalConversations: number;
  newConversations: number;
  activeConversations: number;
  bookedAppointments: number;
  newCustomers: number;
  followUpPending: number;
  period: 'day' | 'week' | 'month';
}

export interface ChartData {
  date: string;
  conversations: number;
  customers: number;
  bookings: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

