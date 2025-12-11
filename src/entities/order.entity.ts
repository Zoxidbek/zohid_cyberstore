import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { OrderItem } from './orderitem.entity';

@Entity('orders')
export class Order {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    email: string;

    @Column()
    orderNumber: string;

    @Column('decimal', { precision: 10, scale: 2 })
    totalAmount: number;

    @Column('decimal', { precision: 10, scale: 2, nullable: true })
    discount: number;

    @Column('decimal', { precision: 10, scale: 2 })
    finalAmount: number;

    @Column({ default: 'pending' })
    status: string;

    @Column({
        type: 'enum',
        enum: ['chilonzor', 'beruniy'],
        default: 'chilonzor'
    })
    deliveryOption: string;

    @Column({
        type: 'enum',
        enum: ['cash', 'card'],
        default: 'cash'
    })
    paymentMethod: string;

    @Column({ default: 'pending' })
    paymentStatus: string;

    @Column({ nullable: true })
    customerName: string;

    @Column({ nullable: true })
    customerPhone: string;

    @Column({ nullable: true })
    notes: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => OrderItem, orderItem => orderItem.order)
    items: OrderItem[];
}