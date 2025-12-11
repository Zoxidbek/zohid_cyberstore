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
exports.OrderController = void 0;
const common_1 = require("@nestjs/common");
const order_service_1 = require("./order.service");
const payment_service_1 = require("../payment/payment.service");
let OrderController = class OrderController {
    orderService;
    paymentService;
    constructor(orderService, paymentService) {
        this.orderService = orderService;
        this.paymentService = paymentService;
    }
    async createOrder(body) {
        const email = body.email || 'guest@example.com';
        if (!this.isValidEmail(email)) {
            throw new common_1.BadRequestException('Noto\'g\'ri email formati');
        }
        const order = await this.orderService.createOrder(email, body.deliveryOption, body.paymentMethod, body.customerName, body.customerPhone, body.notes);
        let payment = null;
        if (body.paymentMethod === 'card' && body.cardNumber) {
            const cleanedCardNumber = body.cardNumber.replace(/\s/g, '');
            if (!/^\d{16}$/.test(cleanedCardNumber)) {
                throw new common_1.BadRequestException('Karta raqami 16 ta raqamdan iborat bo\'lishi kerak');
            }
            payment = await this.paymentService.processPayment(order.id, cleanedCardNumber, order.finalAmount);
        }
        return {
            success: true,
            message: body.paymentMethod === 'cash'
                ? 'Buyurtma yaratildi. Naqd to\'lov qilib berasiz.'
                : 'Buyurtma yaratildi va to\'lov qilindi.',
            order,
            payment
        };
    }
    getDeliveryOptions() {
        return this.orderService.getDeliveryOptions();
    }
    getPaymentMethods() {
        return this.orderService.getPaymentMethods();
    }
    async getMyOrders(email) {
        return this.orderService.getUserOrders(email);
    }
    async getOrder(orderId) {
        return this.orderService.getOrderDetails(orderId);
    }
    async updateStatus(orderId, status) {
        return this.orderService.updateOrderStatus(orderId, status);
    }
    async updatePaymentStatus(orderId, paymentStatus) {
        return this.orderService.updatePaymentStatus(orderId, paymentStatus);
    }
    async cancelOrder(orderId) {
        return this.orderService.cancelOrder(orderId);
    }
    async getAllOrders() {
        return this.orderService.getAllOrders();
    }
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
};
exports.OrderController = OrderController;
__decorate([
    (0, common_1.Post)('create'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OrderController.prototype, "createOrder", null);
__decorate([
    (0, common_1.Get)('delivery-options'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrderController.prototype, "getDeliveryOptions", null);
__decorate([
    (0, common_1.Get)('payment-methods'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrderController.prototype, "getPaymentMethods", null);
__decorate([
    (0, common_1.Get)('my-orders/:email'),
    __param(0, (0, common_1.Param)('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrderController.prototype, "getMyOrders", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrderController.prototype, "getOrder", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], OrderController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Patch)(':id/payment-status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('paymentStatus')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], OrderController.prototype, "updatePaymentStatus", null);
__decorate([
    (0, common_1.Patch)(':id/cancel'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], OrderController.prototype, "cancelOrder", null);
__decorate([
    (0, common_1.Get)('all/admin'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], OrderController.prototype, "getAllOrders", null);
exports.OrderController = OrderController = __decorate([
    (0, common_1.Controller)('orders'),
    __metadata("design:paramtypes", [order_service_1.OrderService,
        payment_service_1.PaymentService])
], OrderController);
//# sourceMappingURL=order.controller.js.map