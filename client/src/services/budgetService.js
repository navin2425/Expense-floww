import { apiRequest } from './api';

export function getCurrentBudget() {
  return apiRequest('/budget');
}

export function createBudget(amount) {
  return apiRequest('/budget', {
    method: 'POST',
    body: JSON.stringify({ amount }),
  });
}

export function updateBudget(amount) {
  return apiRequest('/budget', {
    method: 'PUT',
    body: JSON.stringify({ amount }),
  });
}
