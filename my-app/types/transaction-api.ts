export type TransactionType = 'income' | 'expense';

export type TransactionCategoryKey =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'housing'
  | 'utilities'
  | 'health'
  | 'entertainment'
  | 'other';

export type TransactionDto = {
  transactionId: string;
  userId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  categoryKey: TransactionCategoryKey;
  title: string;
  description: string | null;
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateTransactionRequestDto = {
  type: TransactionType;
  amount: number;
  currency?: string;
  categoryKey: TransactionCategoryKey;
  title: string;
  description?: string;
  occurredAt?: string;
};

export type UpdateTransactionRequestDto = Partial<CreateTransactionRequestDto>;

export type ListTransactionsQueryDto = {
  type?: TransactionType;
  categoryKey?: TransactionCategoryKey;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};

export type TransactionResponseDto = {
  transaction: TransactionDto;
};

export type ListTransactionsResponseDto = {
  items: TransactionDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
};

export type DeleteTransactionResponseDto = {
  success: true;
};