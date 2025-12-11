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
exports.OrderService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("../entities/order.entity");
const orderitem_entity_1 = require("../entities/orderitem.entity");
const cart_entity_1 = require("../entities/cart.entity");
const product_entity_1 = require("../entities/product.entity");
let OrderService = class OrderService {
    orderRepository;
    orderItemRepository;
    cartRepository;
    productRepository;
    constructor(orderRepository, orderItemRepository, cartRepository, productRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
    }
    async createOrder(email, deliveryOption, paymentMethod, customerName, customerPhone, notes) {
        const cartItems = await this.cartRepository.find({
            where: { email, isOrdered: false }
        });
        if (cartItems.length === 0) {
            throw new common_1.BadRequestException('Savat bo\'sh');
        }
        for (const item of cartItems) {
            const product = await this.productRepository.findOne({
                where: { id: item.productId }
            });
            if (!product) {
                throw new common_1.BadRequestException(`Product topilmadi: ${item.productId}`);
            }
            if (product.stock < item.quantity) {
                throw new common_1.BadRequestException(`${product.productName} mahsulotidan yetarli zaxira yo'q`);
            }
        }
        const orderNumber = 'ORD' + Date.now() + Math.floor(Math.random() * 1000);
        const totalAmount = cartItems.reduce((sum, item) => {
            return sum + (item.price * item.quantity);
        }, 0);
        const discount = 0;
        const finalAmount = totalAmount - discount;
        const order = this.orderRepository.create({
            email,
            orderNumber,
            totalAmount,
            discount,
            finalAmount,
            status: 'pending',
            deliveryOption,
            paymentMethod,
            paymentStatus: paymentMethod === 'cash' ? 'pending' : 'paid',
            customerName: customerName || email.split('@')[0],
            customerPhone,
            notes
        });
        const savedOrder = await this.orderRepository.save(order);
        for (const item of cartItems) {
            const product = await this.productRepository.findOne({
                where: { id: item.productId }
            });
            if (product) {
                product.stock -= item.quantity;
                await this.productRepository.save(product);
                const orderItem = this.orderItemRepository.create({
                    orderId: savedOrder.id,
                    productId: item.productId,
                    quantity: item.quantity,
                    price: item.price,
                    totalPrice: item.price * item.quantity
                });
                await this.orderItemRepository.save(orderItem);
            }
            item.isOrdered = true;
            await this.cartRepository.save(item);
        }
        return await this.getOrderDetails(savedOrder.id);
    }
    getDeliveryOptions() {
        return [
            {
                id: 'chilonzor',
                name: 'Chilonzor Metro',
                address: 'Chilonzor metro bekati, Toshkent',
                workingHours: '09:00 - 18:00',
                phone: '+998901234567'
            },
            {
                id: 'beruniy',
                name: 'Beruniy Savdo Markazi',
                address: 'Beruniy ko\'chasi, Toshkent',
                workingHours: '10:00 - 20:00',
                phone: '+998901234568'
            }
        ];
    }
    getPaymentMethods() {
        return [
            { id: 'cash', name: 'Naqd pul' },
            { id: 'card', name: 'Bank kartasi' }
        ];
    }
    async getOrderDetails(orderId) {
        const order = await this.orderRepository.findOne({
            where: { id: orderId },
            relations: ['items', 'items.product']
        });
        if (!order) {
            throw new common_1.NotFoundException('Buyurtma topilmadi');
        }
        return order;
    }
    async getUserOrders(email) {
        return this.orderRepository.find({
            where: { email },
            relations: ['items', 'items.product'],
            order: { createdAt: 'DESC' }
        });
    }
    async updateOrderStatus(orderId, status) {
        const order = await this.orderRepository.findOne({ where: { id: orderId } });
        if (!order) {
            throw new common_1.NotFoundException('Buyurtma topilmadi');
        }
        if (status === 'delivered') {
            order.paymentStatus = 'paid';
        }
        order.status = status;
        return await this.orderRepository.save(order);
    }
    async updatePaymentStatus(orderId, paymentStatus) {
        const order = await this.orderRepository.findOne({ where: { id: orderId } });
        if (!order) {
            throw new common_1.NotFoundException('Buyurtma topilmadi');
        }
        order.paymentStatus = paymentStatus;
        return await this.orderRepository.save(order);
    }
    async getAllOrders() {
        return this.orderRepository.find({
            relations: ['items', 'items.product'],
            order: { createdAt: 'DESC' }
        });
    }
    async cancelOrder(orderId) {
        const order = await this.getOrderDetails(orderId);
        if (order.status === 'delivered') {
            throw new common_1.BadRequestException('Yetkazilgan buyurtmani bekor qilib bo\'lmaydi');
        }
        for (const item of order.items) {
            const product = await this.productRepository.findOne({
                where: { id: item.productId }
            });
            if (product) {
                product.stock += item.quantity;
                await this.productRepository.save(product);
            }
        }
        order.status = 'cancelled';
        return await this.orderRepository.save(order);
    }
    async getOrdersByStatus(status) {
        return this.orderRepository.find({
            where: { status },
            relations: ['items', 'items.product'],
            order: { createdAt: 'DESC' }
        });
    }
    async getTodaysOrders() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return this.orderRepository
            .createQueryBuilder('order')
            .where('order.createdAt >= :today', { today })
            .andWhere('order.createdAt < :tomorrow', { tomorrow })
            .leftJoinAndSelect('order.items', 'items')
            .leftJoinAndSelect('items.product', 'product')
            .orderBy('order.createdAt', 'DESC')
            .getMany();
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(orderitem_entity_1.OrderItem)),
    __param(2, (0, typeorm_1.InjectRepository)(cart_entity_1.Cart)),
    __param(3, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OrderService);
//# sourceMappingURL=order.service.js.map