import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CartService } from '../cart/cart.service';
import { Cart } from '../entities/cart.entity';
import { Product } from '../entities/product.entity';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('CartService', () => {
  let service: CartService;
  let cartRepository: Repository<Cart>;
  let productRepository: Repository<Product>;

  const mockCartRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  const mockProductRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        { provide: getRepositoryToken(Cart), useValue: mockCartRepository },
        { provide: getRepositoryToken(Product), useValue: mockProductRepository },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    cartRepository = module.get<Repository<Cart>>(getRepositoryToken(Cart));
    productRepository = module.get<Repository<Product>>(getRepositoryToken(Product));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('addToCart - yangi mahsulot', async () => {
    const product = { id: '1', productPrice: 100, stock: 10, isActive: true };
    const cartItem = { email: 'test@test.com', productId: '1', quantity: 2, price: 100 };
    
    mockProductRepository.findOne.mockResolvedValue(product);
    mockCartRepository.findOne.mockResolvedValue(null);
    mockCartRepository.create.mockReturnValue(cartItem);
    mockCartRepository.save.mockResolvedValue(cartItem);

    const result = await service.addToCart('test@test.com', '1', 2);
    
    expect(result).toEqual(cartItem);
    expect(mockProductRepository.findOne).toHaveBeenCalledWith({ where: { id: '1', isActive: true } });
    expect(mockCartRepository.findOne).toHaveBeenCalledWith({ where: { email: 'test@test.com', productId: '1', isOrdered: false } });
    expect(mockCartRepository.create).toHaveBeenCalledWith({ email: 'test@test.com', productId: '1', quantity: 2, price: 100, isOrdered: false });
  });

  it('addToCart - mavjud mahsulot', async () => {
    const product = { id: '1', productPrice: 100, stock: 10, isActive: true };
    const existingCart = { email: 'test@test.com', productId: '1', quantity: 1, price: 100, isOrdered: false };
    const updatedCart = { ...existingCart, quantity: 3 };
    
    mockProductRepository.findOne.mockResolvedValue(product);
    mockCartRepository.findOne.mockResolvedValue(existingCart);
    mockCartRepository.save.mockResolvedValue(updatedCart);

    const result = await service.addToCart('test@test.com', '1', 2);
    
    expect(result).toEqual(updatedCart);
    expect(existingCart.quantity).toBe(3);
    expect(mockCartRepository.save).toHaveBeenCalledWith(existingCart);
  });

  it('addToCart - mahsulot yo\'q', async () => {
    mockProductRepository.findOne.mockResolvedValue(null);
    
    await expect(service.addToCart('test@test.com', '1', 1)).rejects.toThrow(NotFoundException);
  });

  it('addToCart - yetarli zapas yo\'q', async () => {
    const product = { id: '1', productPrice: 100, stock: 2, isActive: true };
    
    mockProductRepository.findOne.mockResolvedValue(product);
    
    await expect(service.addToCart('test@test.com', '1', 5)).rejects.toThrow(BadRequestException);
  });

  it('getUserCart - muvaffaqiyatli', async () => {
    const cartItems = [{ id: '1', email: 'test@test.com', productId: '1', quantity: 2 }];
    
    mockCartRepository.find.mockResolvedValue(cartItems);

    const result = await service.getUserCart('test@test.com');
    
    expect(result).toEqual(cartItems);
    expect(mockCartRepository.find).toHaveBeenCalledWith({ where: { email: 'test@test.com', isOrdered: false } });
  });

  it('updateCartQuantity - muvaffaqiyatli', async () => {
    const cartItem = { id: '1', email: 'test@test.com', productId: '1', quantity: 2, price: 100 };
    const product = { id: '1', stock: 10 };
    const updatedCart = { ...cartItem, quantity: 5 };
    
    mockCartRepository.findOne.mockResolvedValue(cartItem);
    mockProductRepository.findOne.mockResolvedValue(product);
    mockCartRepository.save.mockResolvedValue(updatedCart);

    const result = await service.updateCartQuantity('test@test.com', '1', 5);
    
    expect(result).toEqual(updatedCart);
    expect(cartItem.quantity).toBe(5);
    expect(mockProductRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
  });

  it('removeFromCart - muvaffaqiyatli', async () => {
    mockCartRepository.delete.mockResolvedValue({ affected: 1 });

    await service.removeFromCart('test@test.com', '1');
    
    expect(mockCartRepository.delete).toHaveBeenCalledWith({ id: '1', email: 'test@test.com' });
  });

  it('removeFromCart - cart item yo\'q', async () => {
    mockCartRepository.delete.mockResolvedValue({ affected: 0 });
    
    await expect(service.removeFromCart('test@test.com', '1')).rejects.toThrow(NotFoundException);
  });

  it('clearUserCart - muvaffaqiyatli', async () => {
    mockCartRepository.delete.mockResolvedValue({ affected: 2 });

    await service.clearUserCart('test@test.com');
    
    expect(mockCartRepository.delete).toHaveBeenCalledWith({ email: 'test@test.com', isOrdered: false });
  });

  it('calculateCartTotal - muvaffaqiyatli', async () => {
    const cartItems = [
      { price: 100, quantity: 2 },
      { price: 200, quantity: 1 }
    ];
    
    jest.spyOn(service, 'getUserCart').mockResolvedValue(cartItems as any);

    const result = await service.calculateCartTotal('test@test.com');
    
    expect(result).toBe(400);
    expect(service.getUserCart).toHaveBeenCalledWith('test@test.com');
  });

  it('calculateCartTotal - bo\'sh savat', async () => {
    jest.spyOn(service, 'getUserCart').mockResolvedValue([]);

    const result = await service.calculateCartTotal('test@test.com');
    
    expect(result).toBe(0);
  });
});