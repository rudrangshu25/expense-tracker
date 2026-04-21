import type {
  CreateTransactionRequestDto,
  DeleteTransactionResponseDto,
  ListTransactionsQueryDto,
  ListTransactionsResponseDto,
  TransactionDto,
  TransactionResponseDto,
  UpdateTransactionRequestDto,
} from '@/types/transaction-api';

import { requestJson } from './http';

const TRANSACTIONS_PAGE_LIMIT = 200;
const TRANSACTIONS_MAX_PAGES = 50;

const buildListTransactionsPath = (query: ListTransactionsQueryDto = {}): string => {
  const searchParams = new URLSearchParams();

  if (query.type) {
    searchParams.set('type', query.type);
  }

  if (query.categoryKey) {
    searchParams.set('categoryKey', query.categoryKey);
  }

  if (query.from) {
    searchParams.set('from', query.from);
  }

  if (query.to) {
    searchParams.set('to', query.to);
  }

  if (query.page !== undefined) {
    searchParams.set('page', String(query.page));
  }

  if (query.limit !== undefined) {
    searchParams.set('limit', String(query.limit));
  }

  const queryString = searchParams.toString();
  if (!queryString) {
    return '/api/transactions';
  }

  return `/api/transactions?${queryString}`;
};

export const transactionApi = {
  list: (token: string, query: ListTransactionsQueryDto = {}): Promise<ListTransactionsResponseDto> => {
    return requestJson<ListTransactionsResponseDto>(buildListTransactionsPath(query), {
      method: 'GET',
      token,
    });
  },

  listAll: async (token: string, query: Omit<ListTransactionsQueryDto, 'page' | 'limit'> = {}): Promise<TransactionDto[]> => {
    const items: TransactionDto[] = [];
    let page = 1;

    while (page <= TRANSACTIONS_MAX_PAGES) {
      const response = await requestJson<ListTransactionsResponseDto>(
        buildListTransactionsPath({
          ...query,
          page,
          limit: TRANSACTIONS_PAGE_LIMIT,
        }),
        {
          method: 'GET',
          token,
        },
      );

      items.push(...response.items);

      if (!response.pagination.hasMore || response.items.length === 0) {
        break;
      }

      page += 1;
    }

    return items;
  },

  create: (token: string, payload: CreateTransactionRequestDto): Promise<TransactionResponseDto> => {
    return requestJson<TransactionResponseDto>('/api/transactions', {
      method: 'POST',
      token,
      body: payload,
    });
  },

  getById: (token: string, transactionId: string): Promise<TransactionResponseDto> => {
    return requestJson<TransactionResponseDto>(`/api/transactions/${transactionId}`, {
      method: 'GET',
      token,
    });
  },

  update: (
    token: string,
    transactionId: string,
    payload: UpdateTransactionRequestDto,
  ): Promise<TransactionResponseDto> => {
    return requestJson<TransactionResponseDto>(`/api/transactions/${transactionId}`, {
      method: 'PATCH',
      token,
      body: payload,
    });
  },

  remove: (token: string, transactionId: string): Promise<DeleteTransactionResponseDto> => {
    return requestJson<DeleteTransactionResponseDto>(`/api/transactions/${transactionId}`, {
      method: 'DELETE',
      token,
    });
  },
};