import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Product } from './product.entity';

@Entity('likes')
@Unique(['email', 'productId'])
export class Like {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    email: string;

    @Column({ type: 'uuid' })
    productId: string;

    @CreateDateColumn()
    createdAt: Date;

    @ManyToOne(() => Product)
    @JoinColumn({ name: 'productId' })
    product: Product;
}