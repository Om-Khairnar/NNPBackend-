import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('question')
export class Question {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 1000 })
  options: string; // JSON stringified: ["Option 1", "Option 2", ...]

  @Column({ type: 'varchar', length: 255 })
  correctAnswer: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  category: string; // e.g., "JavaScript", "TypeScript", "NestJS"

  @Column({ type: 'int', default: 0 })
  difficulty: number; // 1 = Easy, 2 = Medium, 3 = Hard

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt: Date | null; // Soft delete: if NULL, not deleted; if has date, deleted
}
