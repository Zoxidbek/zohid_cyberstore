// product.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'bigint' })
  sellerId: number;

  @Column()
  productName: string;

  @Column('simple-array')
  productImages: string[];

  @Column()
  productPrice: number;

  @Column({ nullable: true })
  oldPrice: number;

  @Column({ default: 0 })
  likeCount: number;

  @Column()
  category: string;

  @Column()
  color: string;

  @Column()
  storage: string;

  @Column()
  brand: string;

  @Column('float')
  screenSize: number;

  @Column()
  numberOfCores: number;

  @Column()
  mainCamera: string;

  @Column()
  frontCamera: string;

  @Column()
  cpu: string;

  @Column()
  batteryCapacity: string;

  @Column('text')
  description: string;

  @Column()
  weight: string;

  @Column()
  guaranteed: string;

  @Column()
  stock: number;

  @Column({ default: 0 })
  views: number;

  @Column({ 
    type: 'decimal', 
    precision: 3, 
    scale: 1, 
    default: 0 
  })
  rating: number;

  @Column({ 
    type: 'int', 
    default: 0 
  })
  reviewCount: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}