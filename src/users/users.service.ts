import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from './dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    this.logger.log(`Creating user with email: ${createUserDto.email}`);

    try {
      // Check if email already exists
      const existingUser = await this.userRepository.findOne({
        where: { email: createUserDto.email },
      });

      if (existingUser) {
        this.logger.warn(
          `Email already exists in database: ${createUserDto.email}`,
        );
        throw new BadRequestException('Email already in use');
      }

      const user = this.userRepository.create(createUserDto);
      const savedUser = await this.userRepository.save(user);

      this.logger.log(`User created successfully with id: ${savedUser.id}`);

      return {
        id: savedUser.id,
        name: savedUser.name,
        email: savedUser.email,
        createdAt: savedUser.createdAt,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Failed to create user: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to create user');
    }
  }

  async findAll(): Promise<UserResponseDto[]> {
    this.logger.log('Fetching all users');

    try {
      const users = await this.userRepository.find();

      return users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      }));
    } catch (error) {
      this.logger.error(`Failed to fetch users: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to fetch users');
    }
  }

  async findOne(id: number): Promise<UserResponseDto> {
    this.logger.log(`Fetching user with id: ${id}`);

    try {
      const user = await this.userRepository.findOne({
        where: { id },
      });

      if (!user) {
        this.logger.warn(`User not found with id: ${id}`);
        throw new NotFoundException(`User with id ${id} not found`);
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Failed to fetch user with id ${id}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to fetch user');
    }
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    this.logger.log(`Updating user with id: ${id}`);

    try {
      // First check if user exists
      const user = await this.userRepository.findOne({
        where: { id },
      });

      if (!user) {
        this.logger.warn(`User not found with id: ${id}`);
        throw new NotFoundException(`User with id ${id} not found`);
      }

      // Check if email already exists (if email is being updated)
      if (updateUserDto.email && updateUserDto.email !== user.email) {
        const existingUser = await this.userRepository.findOne({
          where: { email: updateUserDto.email },
        });

        if (existingUser) {
          this.logger.warn(
            `Email already exists in database: ${updateUserDto.email}`,
          );
          throw new BadRequestException('Email already in use');
        }
      }

      // Update user
      Object.assign(user, updateUserDto);
      const updatedUser = await this.userRepository.save(user);

      this.logger.log(`User updated successfully with id: ${id}`);

      return {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        createdAt: updatedUser.createdAt,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error(
        `Failed to update user with id ${id}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to update user');
    }
  }

  async remove(id: number): Promise<UserResponseDto> {
    this.logger.log(`Deleting user with id: ${id}`);

    try {
      // First check if user exists
      const user = await this.userRepository.findOne({
        where: { id },
      });

      if (!user) {
        this.logger.warn(`User not found with id: ${id}`);
        throw new NotFoundException(`User with id ${id} not found`);
      }

      // Delete user
      await this.userRepository.remove(user);

      this.logger.log(`User deleted successfully with id: ${id}`);

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `Failed to delete user with id ${id}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to delete user');
    }
  }
}
