import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { PaginationDto, PaginatedResponse } from '../common/dto/pagination.dto';
import { Question } from './entities/question.entity';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createQuestionDto: CreateQuestionDto): Promise<Question> {
    return this.questionsService.create(createQuestionDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() paginationDto: PaginationDto): Promise<PaginatedResponse<Question>> {
    return this.questionsService.findAll(paginationDto);
  }

  @Get('random')
  @HttpCode(HttpStatus.OK)
  async getRandomQuestions(@Query('limit') limit: string = '5'): Promise<Question[]> {
    return this.questionsService.getRandomQuestions(parseInt(limit));
  }

  @Get('category/:category')
  @HttpCode(HttpStatus.OK)
  async findByCategory(
    @Param('category') category: string,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResponse<Question>> {
    return this.questionsService.findByCategory(category, paginationDto);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Question> {
    return this.questionsService.findOne(id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateQuestionDto: UpdateQuestionDto,
  ): Promise<Question> {
    return this.questionsService.update(id, updateQuestionDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<Question> {
    // Soft delete
    return this.questionsService.remove(id);
  }

  @Delete(':id/permanent')
  @HttpCode(HttpStatus.NO_CONTENT)
  async hardDelete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    // Hard/permanent delete
    return this.questionsService.hardDelete(id);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  async restore(@Param('id', ParseIntPipe) id: number): Promise<Question> {
    return this.questionsService.restore(id);
  }
}
