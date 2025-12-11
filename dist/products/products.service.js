"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const product_entity_1 = require("../entities/product.entity");
let ProductsService = class ProductsService {
    productRepository;
    constructor(productRepository) {
        this.productRepository = productRepository;
    }
    async create(productData, sellerId) {
        try {
            const sellerIdNum = parseInt(sellerId);
            if (isNaN(sellerIdNum)) {
                throw new common_1.BadRequestException('Noto\'g\'ri sotuvchi ID');
            }
            const product = {
                ...productData,
                sellerId: sellerIdNum,
                views: 0,
                isActive: true
            };
            const result = await this.productRepository.save(product);
            return result;
        }
        catch (error) {
            console.error('Xatolik:', error);
            throw new common_1.BadRequestException('Mahsulot yaratishda xatolik');
        }
    }
    async findAll() {
        try {
            return await this.productRepository.find({
                where: { isActive: true },
                order: { createdAt: 'DESC' }
            });
        }
        catch (error) {
            console.error('FindAll xatosi:', error);
            throw new common_1.BadRequestException('Mahsulotlarni olishda xatolik');
        }
    }
    async findOne(id) {
        const product = await this.productRepository.findOne({
            where: { id, isActive: true },
            relations: ['reviews'],
        });
        if (!product) {
            throw new common_1.NotFoundException(`ID=${id} bo\'yicha mahsulot topilmadi`);
        }
        return product;
    }
    async findBySeller(sellerId) {
        const sellerIdNum = Number(sellerId);
        if (isNaN(sellerIdNum)) {
            throw new common_1.BadRequestException('invalid selelrId ');
        }
        return this.productRepository.find({
            where: { sellerId: sellerIdNum, isActive: true },
            order: { createdAt: 'DESC' }
        });
    }
    async findByCategory(category) {
        return this.productRepository.find({
            where: { category, isActive: true },
            order: { createdAt: 'DESC' }
        });
    }
    async searchWithFilters(filters) {
        const query = this.productRepository
            .createQueryBuilder('product')
            .where('product.isActive = :isActive', { isActive: true });
        if (filters.keyword) {
            query.andWhere('(product.productName LIKE :keyword OR product.description LIKE :keyword)', { keyword: `%${filters.keyword}%` });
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
    async findByBrand(brand) {
        return this.productRepository.find({
            where: {
                brand,
                isActive: true
            },
            order: { createdAt: 'DESC' }
        });
    }
    async findByBrandAndCategory(brand, category) {
        return this.productRepository.find({
            where: {
                brand,
                category,
                isActive: true
            },
            order: { createdAt: 'DESC' }
        });
    }
    async getFeatured() {
        return this.productRepository
            .createQueryBuilder('product')
            .where('product.isActive = :isActive', { isActive: true })
            .andWhere('product.oldPrice IS NOT NULL')
            .orderBy('product.createdAt', 'DESC')
            .take(8)
            .getMany();
    }
    async getMyProducts(sellerId) {
        return this.findBySeller(sellerId);
    }
    async update(id, updateData, sellerId) {
        const product = await this.findOne(id);
        const sellerIdNum = Number(sellerId);
        if (isNaN(sellerIdNum)) {
            throw new common_1.BadRequestException('Noto\'g\'ri sotuvchi ID format');
        }
        if (product.sellerId !== sellerIdNum) {
            throw new common_1.ForbiddenException('Siz faqat o\'zingizning mahsulotlaringizni yangilashingiz mumkin');
        }
        const { isActive, ...dataToUpdate } = updateData;
        Object.assign(product, {
            ...dataToUpdate,
            updatedAt: new Date()
        });
        return await this.productRepository.save(product);
    }
    async remove(id, sellerId) {
        const product = await this.findOne(id);
        if (!product.isActive) {
            throw new common_1.NotFoundException('Mahsulot allaqachon o\'chirilgan');
        }
        const sellerIdNum = Number(sellerId);
        if (isNaN(sellerIdNum)) {
            throw new common_1.BadRequestException('Noto\'g\'ri sotuvchi ID format');
        }
        if (product.sellerId !== sellerIdNum) {
            throw new common_1.ForbiddenException('Siz faqat o\'zingizning mahsulotlaringizni o\'chirishingiz mumkin');
        }
        product.isActive = false;
        product.updatedAt = new Date();
        return await this.productRepository.save(product);
    }
    async updateStock(id, newStock, sellerId) {
        const product = await this.findOne(id);
        const sellerIdNum = Number(sellerId);
        if (isNaN(sellerIdNum)) {
            throw new common_1.BadRequestException('Noto\'g\'ri sotuvchi ID');
        }
        if (product.sellerId !== sellerIdNum) {
            throw new common_1.ForbiddenException('Siz faqat o\'zingizning mahsulotlaringizni zaxirasini yangilashingiz mumkin');
        }
        product.stock = newStock;
        product.updatedAt = new Date();
        return await this.productRepository.save(product);
    }
    async getLatest(limit = 10) {
        return this.productRepository.find({
            where: { isActive: true },
            order: { createdAt: 'DESC' },
            take: limit
        });
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ProductsService);
//# sourceMappingURL=products.service.js.map