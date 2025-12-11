import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LikeService } from '../like/like.service';
import { Like } from '../entities/like.entity';
import { Product } from '../entities/product.entity';
import { Repository } from 'typeorm';
import { BadRequestException, ConflictException } from '@nestjs/common';

describe('LikeService', () => {
  let service: LikeService;
  let likeRepository: Repository<Like>;
  let productRepository: Repository<Product>;

  const mockLikeRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
    find: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockProductRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LikeService,
        { provide: getRepositoryToken(Like), useValue: mockLikeRepository },
        { provide: getRepositoryToken(Product), useValue: mockProductRepository },
      ],
    }).compile();

    service = module.get<LikeService>(LikeService);
    likeRepository = module.get<Repository<Like>>(getRepositoryToken(Like));
    productRepository = module.get<Repository<Product>>(getRepositoryToken(Product));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('likeProduct - muvaffaqiyatli', async () => {
    const product = { id: '1', likeCount: 5, isActive: true };
    const likeData = { email: 'test@test.com', productId: '1' };
    
    mockProductRepository.findOne.mockResolvedValue(product);
    mockLikeRepository.findOne.mockResolvedValue(null);
    mockLikeRepository.create.mockReturnValue(likeData);
    mockLikeRepository.save.mockResolvedValue(likeData);
    mockProductRepository.save.mockResolvedValue({ ...product, likeCount: 6 });

    const result = await service.likeProduct('test@test.com', '1');
    
    expect(result).toEqual({ success: true, message: 'Mahsulotga like qo\'shildi', likeCount: 6 });
    expect(mockProductRepository.findOne).toHaveBeenCalledWith({ where: { id: '1', isActive: true } });
    expect(mockLikeRepository.findOne).toHaveBeenCalledWith({ where: { email: 'test@test.com', productId: '1' } });
  });

  it('likeProduct - mahsulot topilmadi', async () => {
    mockProductRepository.findOne.mockResolvedValue(null);
    
    await expect(service.likeProduct('test@test.com', '1')).rejects.toThrow(BadRequestException);
  });

  it('likeProduct - allaqachon like bosilgan', async () => {
    const product = { id: '1', likeCount: 5, isActive: true };
    const existingLike = { id: '1', email: 'test@test.com', productId: '1' };
    
    mockProductRepository.findOne.mockResolvedValue(product);
    mockLikeRepository.findOne.mockResolvedValue(existingLike);
    
    await expect(service.likeProduct('test@test.com', '1')).rejects.toThrow(ConflictException);
  });

  it('unlikeProduct - muvaffaqiyatli', async () => {
    const like = { id: '1', email: 'test@test.com', productId: '1' };
    const product = { id: '1', likeCount: 5 };
    
    mockLikeRepository.findOne.mockResolvedValue(like);
    mockLikeRepository.remove.mockResolvedValue(like);
    mockProductRepository.findOne.mockResolvedValue(product);
    mockProductRepository.save.mockResolvedValue({ ...product, likeCount: 4 });

    const result = await service.unlikeProduct('test@test.com', '1');
    
    expect(result).toEqual({ success: true, message: 'Like olib tashlandi', likeCount: 4 });
    expect(mockLikeRepository.findOne).toHaveBeenCalledWith({ where: { email: 'test@test.com', productId: '1' } });
  });

  it('unlikeProduct - like topilmadi', async () => {
    mockLikeRepository.findOne.mockResolvedValue(null);
    
    await expect(service.unlikeProduct('test@test.com', '1')).rejects.toThrow(BadRequestException);
  });

  it('getUserLikes - muvaffaqiyatli', async () => {
    const likes = [{ id: '1', email: 'test@test.com', productId: '1' }];
    
    mockLikeRepository.find.mockResolvedValue(likes);

    const result = await service.getUserLikes('test@test.com');
    
    expect(result).toEqual(likes);
    expect(mockLikeRepository.find).toHaveBeenCalledWith({
      where: { email: 'test@test.com' },
      relations: ['product'],
      order: { createdAt: 'DESC' }
    });
  });

  it('getProductLikes - muvaffaqiyatli', async () => {
    const likes = [{ id: '1', email: 'test@test.com', productId: '1' }];
    const count = 1;
    
    mockLikeRepository.findAndCount.mockResolvedValue([likes, count]);

    const result = await service.getProductLikes('1');
    
    expect(result).toEqual({ likes, count });
    expect(mockLikeRepository.findAndCount).toHaveBeenCalledWith({
      where: { productId: '1' },
      relations: ['product'],
      order: { createdAt: 'DESC' }
    });
  });
});