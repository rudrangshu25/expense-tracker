import type { ListCategoriesResponseDto } from '@/types/category-api';

import { requestJson } from './http';

export const categoryApi = {
  list: (token: string): Promise<ListCategoriesResponseDto> => {
    return requestJson<ListCategoriesResponseDto>('/api/categories', {
      method: 'GET',
      token,
    });
  },
};