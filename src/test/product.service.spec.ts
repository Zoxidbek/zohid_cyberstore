import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductsService } from '../products/products.service';
import { Product } from '../entities/product.entity';
import { Repository } from 'typeorm';
import { NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';

describe('ProductsService', () => {
  let service: ProductsService;
  let productRepository: Repository<Product>;

  const mockProductRepository = {
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: mockProductRepository },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productRepository = module.get<Repository<Product>>(getRepositoryToken(Product));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('create - success', async () => {
    const productData = { name: 'Test Product', price: 100 };
    const product = { id: '1', ...productData, sellerId: 123 };
    
    mockProductRepository.save.mockResolvedValue(product);

    const result = await service.create(productData, '123');
    
    expect(result).toEqual(product);
    expect(mockProductRepository.save).toHaveBeenCalledWith({
      ...productData,
      sellerId: 123,
      views: 0,
      isActive: true
    });
  });

  it('create - invalid sellerId', async () => {
    await expect(service.create({}, 'abc')).rejects.toThrow(BadRequestException);
  });

  it('findOne - success', async () => {
    const product = { id: '1', name: 'Test Product', isActive: true };
    
    mockProductRepository.findOne.mockResolvedValue(product);

    const result = await service.findOne('1');
    
    expect(result).toEqual(product);
    expect(mockProductRepository.findOne).toHaveBeenCalledWith({
      where: { id: '1', isActive: true }
    });
  });

  it('findOne - not found', async () => {
    mockProductRepository.findOne.mockResolvedValue(null);
    
    await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
  });

  it('findBySeller - success', async () => {
    const products = [{ id: '1', sellerId: 123 }];
    
    mockProductRepository.find.mockResolvedValue(products);

    const result = await service.findBySeller('123');
    
    expect(result).toEqual(products);
    expect(mockProductRepository.find).toHaveBeenCalledWith({
      where: { sellerId: 123, isActive: true },
      order: { createdAt: 'DESC' }
    });
  });

  it('findBySeller - invalid sellerId', async () => {
    await expect(service.findBySeller('abc')).rejects.toThrow(BadRequestException);
  });

  it('update - success', async () => {
    const product = { id: '1', sellerId: 123, name: 'Old Name' };
    const updatedProduct = { ...product, name: 'New Name' };
    
    mockProductRepository.findOne.mockResolvedValue(product);
    mockProductRepository.save.mockResolvedValue(updatedProduct);

    const result = await service.update('1', { name: 'New Name' }, '123');
    
    expect(result).toEqual(updatedProduct);
    expect(product.name).toBe('New Name');
  });

  it('update - wrong seller', async () => {
    const product = { id: '1', sellerId: 123 };
    
    mockProductRepository.findOne.mockResolvedValue(product);

    await expect(service.update('1', {}, '456')).rejects.toThrow(ForbiddenException);
  });

  it('remove - success', async () => {
    const product = { id: '1', sellerId: 123, isActive: true };
    const updatedProduct = { ...product, isActive: false };
    
    mockProductRepository.findOne.mockResolvedValue(product);
    mockProductRepository.save.mockResolvedValue(updatedProduct);

    const result = await service.remove('1', '123');
    
    expect(result.isActive).toBe(false);
  });

  it('remove - product already inactive', async () => {
    const product = { id: '1', sellerId: 123, isActive: false };
    
    mockProductRepository.findOne.mockResolvedValue(product);

    await expect(service.remove('1', '123')).rejects.toThrow(NotFoundException);
  });
});