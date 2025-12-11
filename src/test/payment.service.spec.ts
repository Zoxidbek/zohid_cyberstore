import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PaymentService } from '../payment/payment.service';
import { Payment } from '../entities/payment.entity';
import { Order } from '../entities/order.entity';
import { Repository } from 'typeorm';
import { BadRequestException } from '@nestjs/common';

describe('PaymentService', () => {
  let service: PaymentService;
  let paymentRepository: Repository<Payment>;
  let orderRepository: Repository<Order>;

  const mockPaymentRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockOrderRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        { provide: getRepositoryToken(Payment), useValue: mockPaymentRepository },
        { provide: getRepositoryToken(Order), useValue: mockOrderRepository },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
    paymentRepository = module.get<Repository<Payment>>(getRepositoryToken(Payment));
    orderRepository = module.get<Repository<Order>>(getRepositoryToken(Order));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('processPayment - success', async () => {
    const order = { id: 'order1', paymentStatus: 'pending' };
    const paymentData = { orderId: 'order1', cardNumber: '1234567812345678', amount: 100, status: 'success' };
    
    mockOrderRepository.findOne.mockResolvedValue(order);
    mockOrderRepository.save.mockResolvedValue({ ...order, paymentStatus: 'paid' });
    mockPaymentRepository.create.mockReturnValue(paymentData);
    mockPaymentRepository.save.mockResolvedValue(paymentData);

    const result = await service.processPayment('order1', '1234 5678 1234 5678', 100);
    
    expect(result).toEqual(paymentData);
    expect(mockOrderRepository.findOne).toHaveBeenCalledWith({ where: { id: 'order1' } });
    expect(mockPaymentRepository.create).toHaveBeenCalledWith({
      orderId: 'order1',
      cardNumber: '1234567812345678',
      amount: 100,
      status: 'success'
    });
    expect(order.paymentStatus).toBe('paid');
  });

  it('processPayment - order not found', async () => {
    mockOrderRepository.findOne.mockResolvedValue(null);
    
    await expect(service.processPayment('order1', '1234567812345678', 100))
      .rejects.toThrow(BadRequestException);
  });

  it('processPayment - invalid card number', async () => {
    const order = { id: 'order1', paymentStatus: 'pending' };
    mockOrderRepository.findOne.mockResolvedValue(order);
    
    await expect(service.processPayment('order1', '1234', 100))
      .rejects.toThrow(BadRequestException);
  });

  it('getPaymentByOrderId - success', async () => {
    const payment = { orderId: 'order1', cardNumber: '1234567812345678', amount: 100 };
    
    mockPaymentRepository.findOne.mockResolvedValue(payment);

    const result = await service.getPaymentByOrderId('order1');
    
    expect(result.cardNumber).toBe('**** **** **** 5678');
    expect(mockPaymentRepository.findOne).toHaveBeenCalledWith({
      where: { orderId: 'order1' },
      order: { createdAt: 'DESC' }
    });
  });

  it('getPaymentByOrderId - payment not found', async () => {
    mockPaymentRepository.findOne.mockResolvedValue(null);
    
    await expect(service.getPaymentByOrderId('order1'))
      .rejects.toThrow(BadRequestException);
  });

  it('getAllPayments - success', async () => {
    const payments = [
      { orderId: 'order1', cardNumber: '1234567812345678', amount: 100 },
      { orderId: 'order2', cardNumber: '8765432187654321', amount: 200 }
    ];
    
    mockPaymentRepository.find.mockResolvedValue(payments);

    const result = await service.getAllPayments();
    
    expect(result[0].cardNumber).toBe('**** **** **** 5678');
    expect(result[1].cardNumber).toBe('**** **** **** 4321');
  });
});