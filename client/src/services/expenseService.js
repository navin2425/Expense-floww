import { apiRequest } from './api';

export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Education',
  'Entertainment',
  'Health',
  'Other',
];

export function getExpenses({ category = '', search = '', startDate = '', endDate = '' } = {}) {
  const params = new URLSearchParams();

  if (category && category !== 'All') {
    params.set('category', category);
  }
  if (search.trim()) {
    params.set('search', search.trim());
  }
  if (startDate) {
    params.set('startDate', startDate);
  }
  if (endDate) {
    params.set('endDate', endDate);
  }

  const queryString = params.toString();
  return apiRequest(`/expenses${queryString ? `?${queryString}` : ''}`);
}

export function getExpenseById(id) {
  return apiRequest(`/expenses/${id}`);
}

export function createExpense(payload) {
  return apiRequest('/expenses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateExpense(id, payload) {
  return apiRequest(`/expenses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteExpense(id) {
  return apiRequest(`/expenses/${id}`, {
    method: 'DELETE',
  });
}
