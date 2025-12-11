import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';

@Injectable()
export class SellerMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) { }

  async use(req: Request, res: Response, next: NextFunction) {
    const productId = req.params.id;
    const sellerId = (req as any).sellerId;

    if (productId && sellerId) {
      const product = await this.productRepository.findOne({
        where: { id: productId }
      });

      if (product) {
        const sellerIdNum = Number(sellerId);

        if (!isNaN(sellerIdNum) && product.sellerId !== sellerIdNum) {
          return res.status(403).json({
            error: "Siz faqat o'zingizning mahsulotlaringizni o'zgartirishingiz mumkin"
          });
        }
      }
    }

    next();
  }
}