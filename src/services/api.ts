import axios from 'axios';
import type { ApiResponse, PaginatedResponse } from '../types';

// TODO: Replace with actual API base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  // TODO: Get token from auth context or localStorage
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // TODO: Handle unauthorized - redirect to login
      console.error('Unauthorized');
    }
    return Promise.reject(error);
  }
);

export default api;

// API Functions
// These are contracts - actual implementation will be in backend

export const franchiseApi = {
  getAll: (): Promise<ApiResponse<any[]>> => api.get('/franchises'),
  getById: (id: string): Promise<ApiResponse<any>> => api.get(`/franchises/${id}`),
  create: (data: any): Promise<ApiResponse<any>> => api.post('/franchises', data),
  update: (id: string, data: any): Promise<ApiResponse<any>> => api.put(`/franchises/${id}`, data),
  delete: (id: string): Promise<ApiResponse<void>> => api.delete(`/franchises/${id}`),
};

export const clinicApi = {
  getAll: (franchiseId?: string): Promise<ApiResponse<any[]>> => {
    const params = franchiseId ? { franchiseId } : {};
    return api.get('/clinics', { params });
  },
  getById: (id: string): Promise<ApiResponse<any>> => api.get(`/clinics/${id}`),
  create: (data: any): Promise<ApiResponse<any>> => api.post('/clinics', data),
  update: (id: string, data: any): Promise<ApiResponse<any>> => api.put(`/clinics/${id}`, data),
  delete: (id: string): Promise<ApiResponse<void>> => api.delete(`/clinics/${id}`),
};

export const branchApi = {
  getAll: (clinicId?: string): Promise<ApiResponse<any[]>> => {
    const params = clinicId ? { clinicId } : {};
    return api.get('/branches', { params });
  },
  getById: (id: string): Promise<ApiResponse<any>> => api.get(`/branches/${id}`),
  create: (data: any): Promise<ApiResponse<any>> => api.post('/branches', data),
  update: (id: string, data: any): Promise<ApiResponse<any>> => api.put(`/branches/${id}`, data),
  delete: (id: string): Promise<ApiResponse<void>> => api.delete(`/branches/${id}`),
};

export const conversationApi = {
  getAll: (params?: {
    branchId?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<PaginatedResponse<any>>> => api.get('/conversations', { params }),
  getById: (id: string): Promise<ApiResponse<any>> => api.get(`/conversations/${id}`),
  getMessages: (conversationId: string): Promise<ApiResponse<any[]>> =>
    api.get(`/conversations/${conversationId}/messages`),
  updateStatus: (id: string, status: string): Promise<ApiResponse<any>> =>
    api.patch(`/conversations/${id}/status`, { status }),
};

export const agentApi = {
  getAll: (branchId?: string): Promise<ApiResponse<any[]>> => {
    const params = branchId ? { branchId } : {};
    return api.get('/agents', { params });
  },
  getById: (id: string): Promise<ApiResponse<any>> => api.get(`/agents/${id}`),
  update: (id: string, data: any): Promise<ApiResponse<any>> => api.put(`/agents/${id}`, data),
  toggle: (id: string, enabled: boolean): Promise<ApiResponse<any>> =>
    api.patch(`/agents/${id}/toggle`, { enabled }),
};

export const dashboardApi = {
  getStats: (params?: {
    franchiseId?: string;
    clinicId?: string;
    branchId?: string;
    period?: 'day' | 'week' | 'month';
  }): Promise<ApiResponse<any>> => api.get('/dashboard/stats', { params }),
  getChartData: (params?: {
    franchiseId?: string;
    clinicId?: string;
    branchId?: string;
    period?: 'day' | 'week' | 'month';
  }): Promise<ApiResponse<any[]>> => api.get('/dashboard/chart', { params }),
};

export const subscriptionApi = {
  getCurrent: (): Promise<ApiResponse<any>> => api.get('/subscriptions/current'),
  getAll: (): Promise<ApiResponse<any[]>> => api.get('/subscriptions'),
  create: (data: any): Promise<ApiResponse<any>> => api.post('/subscriptions', data),
  cancel: (id: string): Promise<ApiResponse<any>> => api.post(`/subscriptions/${id}/cancel`),
};

export const adminApi = {
  getAllClinics: (): Promise<ApiResponse<any[]>> => api.get('/admin/clinics'),
  toggleSubscription: (clinicId: string, status: string): Promise<ApiResponse<any>> =>
    api.patch(`/admin/clinics/${clinicId}/subscription`, { status }),
  getUsage: (): Promise<ApiResponse<any>> => api.get('/admin/usage'),
};

