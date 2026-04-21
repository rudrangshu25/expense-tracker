import type { GetBudgetResponseDto, UpdateBudgetRequestDto } from '@/types/budget-api';

import { requestJson } from './http';

const buildBudgetPath = (month?: string): string => {
  if (!month) {
    return '/api/budget';
  }

  const searchParams = new URLSearchParams();
  searchParams.set('month', month);
  return `/api/budget?${searchParams.toString()}`;
};

export const budgetApi = {
  get: (token: string, month?: string): Promise<GetBudgetResponseDto> => {
    return requestJson<GetBudgetResponseDto>(buildBudgetPath(month), {
      method: 'GET',
      token,
    });
  },

  update: (token: string, payload: UpdateBudgetRequestDto, month?: string): Promise<GetBudgetResponseDto> => {
    return requestJson<GetBudgetResponseDto>(buildBudgetPath(month), {
      method: 'PATCH',
      token,
      body: payload,
    });
  },
};