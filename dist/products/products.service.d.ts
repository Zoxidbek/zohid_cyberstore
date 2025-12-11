import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
export declare class ProductsService {
    private productRepository;
    constructor(productRepository: Repository<Product>);
    create(productData: any, sellerId: string): Promise<Product>;
    findAll(): Promise<Product[]>;
    findOne(id: string): Promise<Product>;
    findBySeller(sellerId: string): Promise<Product[]>;
    findByCategory(category: string): Promise<Product[]>;
    searchWithFilters(filters: {
        keyword?: string;
        brand?: string;
        category?: string;
        minPrice?: number;
        maxPrice?: number;
    }): Promise<Product[]>;
    findByBrand(brand: string): Promise<Product[]>;
    findByBrandAndCategory(brand: string, category: string): Promise<Product[]>;
    getFeatured(): Promise<Product[]>;
    getMyProducts(sellerId: string): Promise<Product[]>;
    update(id: string, updateData: any, sellerId: string): Promise<Product>;
    remove(id: string, sellerId: string): Promise<Product>;
    updateStock(id: string, newStock: number, sellerId: string): Promise<Product>;
    getLatest(limit?: number): Promise<Product[]>;
}
