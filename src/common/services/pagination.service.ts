import { Injectable } from '@nestjs/common';
import { ObjectLiteral, Repository, SelectQueryBuilder } from 'typeorm';
import { PaginationDto, PaginatedResponse } from '../dto/pagination.dto';

@Injectable()
export class PaginationService {
  paginate<T extends ObjectLiteral>(
    query: SelectQueryBuilder<T>,
    paginationDto: PaginationDto,
  ): Promise<{ data: T[]; total: number }> {
    const { page, limit } = paginationDto;
    const skip = (page - 1) * limit;

    return query
      .skip(skip)
      .take(limit)
      .getManyAndCount()
      .then(([data, total]) => ({ data, total }));
  }

  buildPaginatedResponse<T>(
    data: T[],
    total: number,
    paginationDto: PaginationDto,
  ): PaginatedResponse<T> {
    const { page, limit } = paginationDto;
    const pages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      pages,
      hasNextPage: page < pages,
      hasPreviousPage: page > 1,
    };
  }
}
