import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { OrderService } from '../order/order.service';
import { Order } from '../entities/order.entity';
import { OrderItem } from '../entities/orderitem.entity';
import { Cart } from '../entities/cart.entity';
import { Product } from '../entities/product.entity';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('OrderService', () => {
  let service: OrderService;
  let orderRepository: Repository<Order>;
  let orderItemRepository: Repository<OrderItem>;
  let cartRepository: Repository<Cart>;
  let productRepository: Repository<Product>;

  const mockOrderRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockOrderItemRepository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockCartRepository = {
    find: jest.fn(),
    save: jest.fn(),
  };

  const mockProductRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: getRepositoryToken(Order), useValue: mockOrderRepository },
        { provide: getRepositoryToken(OrderItem), useValue: mockOrderItemRepository },
        { provide: getRepositoryToken(Cart), useValue: mockCartRepository },
        { provide: getRepositoryToken(Product), useValue: mockProductRepository },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
    orderRepository = module.get<Repository<Order>>(getRepositoryToken(Order));
    orderItemRepository = module.get<Repository<OrderItem>>(getRepositoryToken(OrderItem));
    cartRepository = module.get<Repository<Cart>>(getRepositoryToken(Cart));
    productRepository = module.get<Repository<Product>>(getRepositoryToken(Product));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('createOrder - muvaffaqiyatli', async () => {
    const cartItems = [
      { id: '1', email: 'test@test.com', productId: 'p1', quantity: 2, price: 100, isOrdered: false }
    ];
    
    const product = { id: 'p1', stock: 10, productName: 'Product' };
    const order = { id: 'order1', email: 'test@test.com' };
    
    mockCartRepository.find.mockResolvedValue(cartItems);
    mockProductRepository.findOne.mockResolvedValue(product);
    mockOrderRepository.create.mockReturnValue(order);
    mockOrderRepository.save.mockResolvedValue(order);
    mockOrderRepository.findOne.mockResolvedValue(order);

    const result = await service.createOrder('test@test.com', 'chilonzor', 'cash');
    
    expect(result).toEqual(order);
    expect(mockCartRepository.find).toHaveBeenCalledWith({ where: { email: 'test@test.com', isOrdered: false } });
  });

  it('createOrder - savat bo\'sh', async () => {
    mockCartRepository.find.mockResolvedValue([]);
    
    await expect(service.createOrder('test@test.com', 'chilonzor', 'cash'))
      .rejects.toThrow(BadRequestException);
  });

  it('getOrderDetails - muvaffaqiyatli', async () => {
    const order = { id: 'order1', email: 'test@test.com' };
    
    mockOrderRepository.findOne.mockResolvedValue(order);

    const result = await service.getOrderDetails('order1');
    
    expect(result).toEqual(order);
    expect(mockOrderRepository.findOne).toHaveBeenCalledWith({
      where: { id: 'order1' },
      relations: ['items', 'items.product']
    });
  });

  it('getOrderDetails - order topilmadi', async () => {
    mockOrderRepository.findOne.mockResolvedValue(null);
    
    await expect(service.getOrderDetails('order1')).rejects.toThrow(NotFoundException);
  });

  it('getUserOrders - muvaffaqiyatli', async () => {
    const orders = [{ id: 'order1', email: 'test@test.com' }];
    
    mockOrderRepository.find.mockResolvedValue(orders);

    const result = await service.getUserOrders('test@test.com');
    
    expect(result).toEqual(orders);
    expect(mockOrderRepository.find).toHaveBeenCalledWith({
      where: { email: 'test@test.com' },
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' }
    });
  });

  it('cancelOrder - yetkazilgan buyurtmani bekor qilish', async () => {
    const order = { id: 'order1', status: 'delivered', items: [] };
    
    mockOrderRepository.findOne.mockResolvedValue(order);

    await expect(service.cancelOrder('order1')).rejects.toThrow(BadRequestException);
  });

  it('updateOrderStatus - muvaffaqiyatli', async () => {
    const order = { id: 'order1', status: 'pending', paymentStatus: 'pending' };
    
    mockOrderRepository.findOne.mockResolvedValue(order);
    mockOrderRepository.save.mockResolvedValue({ ...order, status: 'processing' });

    const result = await service.updateOrderStatus('order1', 'processing');
    
    expect(result.status).toBe('processing');
  });
});