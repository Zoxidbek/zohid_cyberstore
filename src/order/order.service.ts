import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/orderitem.entity';
import { Cart } from '../entities/cart.entity';
import { Product } from '../entities/product.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async createOrder(
    email: string,
    deliveryOption: 'chilonzor' | 'beruniy',
    paymentMethod: 'cash' | 'card',
    customerName?: string,
    customerPhone?: string,
    notes?: string
  ): Promise<Order> {
    
    const cartItems = await this.cartRepository.find({
      where: { email, isOrdered: false }
    });

    if (cartItems.length === 0) {
      throw new BadRequestException('Savat bo\'sh');
    }

    for (const item of cartItems) {
      const product = await this.productRepository.findOne({ 
        where: { id: item.productId } 
      });
      
      if (!product) {
        throw new BadRequestException(`Product topilmadi: ${item.productId}`);
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `${product.productName} mahsulotidan yetarli zaxira yo'q`
        );
      }
    }

    const orderNumber = 'ORD' + Date.now() + Math.floor(Math.random() * 1000);

    const totalAmount = cartItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);

    const discount = 0;
    const finalAmount = totalAmount - discount;

    const order = this.orderRepository.create({
      email,
      orderNumber,
      totalAmount,
      discount,
      finalAmount,
      status: 'pending',
      deliveryOption,
      paymentMethod,
      paymentStatus: paymentMethod === 'cash' ? 'pending' : 'paid',
      customerName: customerName || email.split('@')[0],
      customerPhone,
      notes
    });

    const savedOrder = await this.orderRepository.save(order);

    for (const item of cartItems) {
      const product = await this.productRepository.findOne({ 
        where: { id: item.productId } 
      });

      if (product) {
        product.stock -= item.quantity;
        await this.productRepository.save(product);

        const orderItem = this.orderItemRepository.create({
          orderId: savedOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          totalPrice: item.price * item.quantity
        });

        await this.orderItemRepository.save(orderItem);
      }

      item.isOrdered = true;
      await this.cartRepository.save(item);
    }

    return await this.getOrderDetails(savedOrder.id);
  }

  getDeliveryOptions() {
    return [
      {
        id: 'chilonzor',
        name: 'Chilonzor Metro',
        address: 'Chilonzor metro bekati, Toshkent',
        workingHours: '09:00 - 18:00',
        phone: '+998901234567'
      },
      {
        id: 'beruniy',
        name: 'Beruniy Savdo Markazi',
        address: 'Beruniy ko\'chasi, Toshkent',
        workingHours: '10:00 - 20:00',
        phone: '+998901234568'
      }
    ];
  }

  getPaymentMethods() {
    return [
      { id: 'cash', name: 'Naqd pul' },
      { id: 'card', name: 'Bank kartasi' }
    ];
  }

  async getOrderDetails(orderId: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.product']
    });

    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    return order;
  }

  async getUserOrders(email: string): Promise<Order[]> {
    return this.orderRepository.find({
      where: { email },
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' }
    });
  }

  async updateOrderStatus(orderId: string, status: string): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    
    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }


    if (status === 'delivered') {
      order.paymentStatus = 'paid';
    }

    order.status = status;
    return await this.orderRepository.save(order);
  }

  async updatePaymentStatus(orderId: string, paymentStatus: string): Promise<Order> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    
    if (!order) {
      throw new NotFoundException('Buyurtma topilmadi');
    }

    order.paymentStatus = paymentStatus;
    return await this.orderRepository.save(order);
  }

  async getAllOrders(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' }
    });
  }

  async cancelOrder(orderId: string): Promise<Order> {
    const order = await this.getOrderDetails(orderId);
    
    if (order.status === 'delivered') {
      throw new BadRequestException('Yetkazilgan buyurtmani bekor qilib bo\'lmaydi');
    }

    for (const item of order.items) {
      const product = await this.productRepository.findOne({ 
        where: { id: item.productId } 
      });
      if (product) {
        product.stock += item.quantity;
        await this.productRepository.save(product);
      }
    }

    order.status = 'cancelled';
    return await this.orderRepository.save(order);
  }

  async getOrdersByStatus(status: string): Promise<Order[]> {
    return this.orderRepository.find({
      where: { status },
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' }
    });
  }

  async getTodaysOrders(): Promise<Order[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.orderRepository
      .createQueryBuilder('order')
      .where('order.createdAt >= :today', { today })
      .andWhere('order.createdAt < :tomorrow', { tomorrow })
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .orderBy('order.createdAt', 'DESC')
      .getMany();
  }




  
}