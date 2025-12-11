import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
export declare class SellerMiddleware implements NestMiddleware {
    private productRepository;
    constructor(productRepository: Repository<Product>);
    use(req: Request, res: Response, next: NextFunction): Promise<Response<any, Record<string, any>> | undefined>;
}
