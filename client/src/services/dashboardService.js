import { apiRequest } from './api';

export function getDashboardSummary() {
  return apiRequest('/dashboard/summary');
}

export function getDashboardCategories() {
  return apiRequest('/dashboard/categories');
}

export function getDashboardMonthly() {
  return apiRequest('/dashboard/monthly');
}
