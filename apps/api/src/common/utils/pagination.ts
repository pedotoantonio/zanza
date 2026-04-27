import type { PaginationParams, PaginatedResponse } from '@zanza/shared';

export interface PaginationOptions extends PaginationParams {
  page: number;
  limit: number;
}

export function getPaginationOptions(params: PaginationParams): PaginationOptions {
  return {
    page: Math.max(1, params.page || 1),
    limit: Math.min(100, Math.max(1, params.limit || 20)),
    sortBy: params.sortBy,
    sortOrder: params.sortOrder || 'desc',
  };
}

export function getPrismaSkipTake(options: PaginationOptions) {
  return {
    skip: (options.page - 1) * options.limit,
    take: options.limit,
  };
}

export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  options: PaginationOptions,
): PaginatedResponse<T> {
  const totalPages = Math.ceil(total / options.limit);
  return {
    data,
    meta: {
      total,
      page: options.page,
      limit: options.limit,
      totalPages,
      hasNextPage: options.page < totalPages,
      hasPreviousPage: options.page > 1,
    },
  };
}
