import { ProductsService } from './products.service';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(productData: any, req: any): Promise<import("../entities/product.entity").Product>;
    update(id: string, updateData: any, req: any): Promise<import("../entities/product.entity").Product>;
    remove(id: string, req: any): Promise<import("../entities/product.entity").Product>;
    getMyProducts(req: any): Promise<import("../entities/product.entity").Product[]>;
    findAll(): Promise<import("../entities/product.entity").Product[]>;
    findOne(id: string): Promise<{
        id: string;
        productName: string;
        productPrice: number;
        rating: number;
        reviewCount: number;
    }>;
    findBySeller(sellerId: string): Promise<import("../entities/product.entity").Product[]>;
    findByCategory(category: string): Promise<import("../entities/product.entity").Product[]>;
}
