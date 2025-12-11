import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) { }

  async create(productData: any, sellerId: string): Promise<Product> {
    try {
      const sellerIdNum = parseInt(sellerId);

      if (isNaN(sellerIdNum)) {
        throw new BadRequestException('Noto\'g\'ri sotuvchi ID');
      }

      const product = {
        ...productData,
        sellerId: sellerIdNum,
        views: 0,
        isActive: true
      };

      const result = await this.productRepository.save(product);

      return result as unknown as Product;

    } catch (error: any) {
      console.error('Xatolik:', error);
      throw new BadRequestException('Mahsulot yaratishda xatolik');
    }
  }

  // getall
  async findAll(): Promise<Product[]> {
    try {
      return await this.productRepository.find({
        where: { isActive: true },
        order: { createdAt: 'DESC' }
      });
    } catch (error) {
      console.error('FindAll xatosi:', error);
      throw new BadRequestException('Mahsulotlarni olishda xatolik');
    }
  }

  // getone
  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id, isActive: true },
      relations: ['reviews'],
    });

    if (!product) {
      throw new NotFoundException(`ID=${id} bo\'yicha mahsulot topilmadi`);
    }

    return product;
  }
  // getbyseller
  async findBySeller(sellerId: string): Promise<Product[]> {
    const sellerIdNum = Number(sellerId);

    if (isNaN(sellerIdNum)) {
      throw new BadRequestException('invalid selelrId ');
    }

    return this.productRepository.find({
      where: { sellerId: sellerIdNum, isActive: true },
      order: { createdAt: 'DESC' }
    });
  }


  async findByCategory(category: string): Promise<Product[]> {
    return this.productRepository.find({
      where: { category, isActive: true },
      order: { createdAt: 'DESC' }
    });
  }

  //search
  async searchWithFilters(filters: {
    keyword?: string;
    brand?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<Product[]> {
    const query = this.productRepository
      .createQueryBuilder('product')
      .where('product.isActive = :isActive', { isActive: true });

    if (filters.keyword) {
      query.andWhere(
        '(product.productName LIKE :keyword OR product.description LIKE :keyword)',
        { keyword: `%${filters.keyword}%` }
      );
    }

    if (filters.brand) {
      query.andWhere('product.brand = :brand', { brand: filters.brand });
    }

    if (filters.category) {
      query.andWhere('product.category = :category', { category: filters.category });
    }

    if (filters.minPrice !== undefined) {
      query.andWhere('product.productPrice >= :minPrice', { minPrice: filters.minPrice });
    }

    if (filters.maxPrice !== undefined) {
      query.andWhere('product.productPrice <= :maxPrice', { maxPrice: filters.maxPrice });
    }

    return query.orderBy('product.createdAt', 'DESC').getMany();
  }

  //getbybrand
  async findByBrand(brand: string): Promise<Product[]> {
    return this.productRepository.find({
      where: {
        brand,
        isActive: true
      },
      order: { createdAt: 'DESC' }
    });
  }

  // getbycategorybrand
  async findByBrandAndCategory(brand: string, category: string): Promise<Product[]> {
    return this.productRepository.find({
      where: {
        brand,
        category,
        isActive: true
      },
      order: { createdAt: 'DESC' }
    });
  }

  //featured 
  async getFeatured(): Promise<Product[]> {
    return this.productRepository
      .createQueryBuilder('product')
      .where('product.isActive = :isActive', { isActive: true })
      .andWhere('product.oldPrice IS NOT NULL')
      .orderBy('product.createdAt', 'DESC')
      .take(8)
      .getMany();
  }

  // myproducts
  async getMyProducts(sellerId: string): Promise<Product[]> {
    return this.findBySeller(sellerId);
  }

  // update product
  async update(id: string, updateData: any, sellerId: string): Promise<Product> {
    const product = await this.findOne(id);

    const sellerIdNum = Number(sellerId);

    if (isNaN(sellerIdNum)) {
      throw new BadRequestException('Noto\'g\'ri sotuvchi ID format');
    }

    if (product.sellerId !== sellerIdNum) {
      throw new ForbiddenException('Siz faqat o\'zingizning mahsulotlaringizni yangilashingiz mumkin');
    }

    const { isActive, ...dataToUpdate } = updateData;

    Object.assign(product, {
      ...dataToUpdate,
      updatedAt: new Date()
    });

    return await this.productRepository.save(product);
  }

  async remove(id: string, sellerId: string): Promise<Product> {
    const product = await this.findOne(id);

    if (!product.isActive) {
      throw new NotFoundException('Mahsulot allaqachon o\'chirilgan');
    }

    const sellerIdNum = Number(sellerId);

    if (isNaN(sellerIdNum)) {
      throw new BadRequestException('Noto\'g\'ri sotuvchi ID format');
    }

    if (product.sellerId !== sellerIdNum) {
      throw new ForbiddenException('Siz faqat o\'zingizning mahsulotlaringizni o\'chirishingiz mumkin');
    }

    product.isActive = false;
    product.updatedAt = new Date();

    return await this.productRepository.save(product);
  }

  async updateStock(id: string, newStock: number, sellerId: string): Promise<Product> {
    const product = await this.findOne(id);

    const sellerIdNum = Number(sellerId);

    if (isNaN(sellerIdNum)) {
      throw new BadRequestException('Noto\'g\'ri sotuvchi ID');
    }

    if (product.sellerId !== sellerIdNum) {
      throw new ForbiddenException('Siz faqat o\'zingizning mahsulotlaringizni zaxirasini yangilashingiz mumkin');
    }

    product.stock = newStock;
    product.updatedAt = new Date();

    return await this.productRepository.save(product);
  }

  async getLatest(limit: number = 10): Promise<Product[]> {
    return this.productRepository.find({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
      take: limit
    });
  }
}