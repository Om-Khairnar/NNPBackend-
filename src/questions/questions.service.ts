import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, Not } from 'typeorm';
import { Question } from './entities/question.entity';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { PaginationDto, PaginatedResponse } from '../common/dto/pagination.dto';
import { PaginationService } from '../common/services/pagination.service';

@Injectable()
export class QuestionsService {
  private readonly logger = new Logger(QuestionsService.name);

  constructor(
    @InjectRepository(Question)
    private readonly questionRepository: Repository<Question>,
    private readonly paginationService: PaginationService,
  ) {}

  async create(createQuestionDto: CreateQuestionDto): Promise<Question> {
    this.logger.log(`Creating question: ${createQuestionDto.title}`);

    try {
      const question = this.questionRepository.create(createQuestionDto);
      return await this.questionRepository.save(question);
    } catch (error) {
      this.logger.error(`Failed to create question: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to create question');
    }
  }

  async findAll(paginationDto: PaginationDto): Promise<PaginatedResponse<Question>> {
    this.logger.log(`Fetching questions with pagination: page=${paginationDto.page}, limit=${paginationDto.limit}`);

    try {
      // Build query with soft delete handling
      let query = this.questionRepository.createQueryBuilder('q');

      // If includeDeleted is false, exclude soft-deleted items
      if (!paginationDto.includeDeleted) {
        query = query.where('q.deletedAt IS NULL');
      }

      const [data, total] = await query
        .skip((paginationDto.page - 1) * paginationDto.limit)
        .take(paginationDto.limit)
        .orderBy('q.createdAt', 'DESC')
        .getManyAndCount();

      return this.paginationService.buildPaginatedResponse(data, total, paginationDto);
    } catch (error) {
      this.logger.error(`Failed to fetch questions: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch questions');
    }
  }

  async findOne(id: number): Promise<Question> {
    this.logger.log(`Fetching question with id: ${id}`);

    try {
      const question = await this.questionRepository.findOne({
        where: { id, deletedAt: IsNull() }, // Don't show soft-deleted questions
      });

      if (!question) {
        throw new NotFoundException(`Question with id ${id} not found`);
      }

      return question;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to fetch question: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch question');
    }
  }

  async update(id: number, updateQuestionDto: UpdateQuestionDto): Promise<Question> {
    this.logger.log(`Updating question with id: ${id}`);

    try {
      const question = await this.findOne(id);
      Object.assign(question, updateQuestionDto);
      return await this.questionRepository.save(question);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to update question: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to update question');
    }
  }

  async remove(id: number): Promise<Question> {
    this.logger.log(`Soft deleting question with id: ${id}`);

    try {
      const question = await this.findOne(id);
      question.deletedAt = new Date(); // Soft delete by setting deletedAt
      return await this.questionRepository.save(question);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to delete question: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to delete question');
    }
  }

  // Permanently delete (use with caution!)
  async hardDelete(id: number): Promise<void> {
    this.logger.warn(`Hard deleting question with id: ${id}`);

    try {
      const question = await this.questionRepository.findOne({ where: { id } });

      if (!question) {
        throw new NotFoundException(`Question with id ${id} not found`);
      }

      await this.questionRepository.remove(question);
      this.logger.warn(`Question ${id} permanently deleted`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to hard delete question: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to delete question');
    }
  }

  // Restore soft-deleted question
  async restore(id: number): Promise<Question> {
    this.logger.log(`Restoring soft-deleted question with id: ${id}`);

    try {
      const question = await this.questionRepository.findOne({
        where: { id },
        withDeleted: true, // Get deleted items too
      });

      if (!question) {
        throw new NotFoundException(`Question with id ${id} not found`);
      }

      question.deletedAt = null as unknown as Date; // Restore by clearing deletedAt
      return await this.questionRepository.save(question);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Failed to restore question: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to restore question');
    }
  }

  // Get random questions (for quizzes)
  async getRandomQuestions(limit: number = 5): Promise<Question[]> {
    this.logger.log(`Fetching ${limit} random questions`);

    try {
      return await this.questionRepository
        .createQueryBuilder('q')
        .where('q.deletedAt IS NULL')
        .orderBy('RANDOM()')
        .take(limit)
        .getMany();
    } catch (error) {
      this.logger.error(`Failed to fetch random questions: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch random questions');
    }
  }

  // Get questions by category with pagination
  async findByCategory(
    category: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResponse<Question>> {
    this.logger.log(`Fetching questions for category: ${category}`);

    try {
      let query = this.questionRepository
        .createQueryBuilder('q')
        .where('q.category = :category', { category });

      if (!paginationDto.includeDeleted) {
        query = query.andWhere('q.deletedAt IS NULL');
      }

      const [data, total] = await query
        .skip((paginationDto.page - 1) * paginationDto.limit)
        .take(paginationDto.limit)
        .orderBy('q.createdAt', 'DESC')
        .getManyAndCount();

      return this.paginationService.buildPaginatedResponse(data, total, paginationDto);
    } catch (error) {
      this.logger.error(`Failed to fetch questions by category: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to fetch questions by category');
    }
  }
}
