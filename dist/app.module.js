"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("./auth/auth.module");
const user_entity_1 = require("./entities/user.entity");
const core_1 = require("@nestjs/core");
const products_module_1 = require("./products/products.module");
const auth_middleware_1 = require("./middleware/auth.middleware");
const products_controller_1 = require("./products/products.controller");
const product_entity_1 = require("./entities/product.entity");
const cart_module_1 = require("./cart/cart.module");
const order_module_1 = require("./order/order.module");
const cart_entity_1 = require("./entities/cart.entity");
const order_entity_1 = require("./entities/order.entity");
const orderitem_entity_1 = require("./entities/orderitem.entity");
const like_module_1 = require("./like/like.module");
const rewiew_module_1 = require("./rewiew/rewiew.module");
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply(auth_middleware_1.AuthMiddleware)
            .forRoutes(products_controller_1.ProductsController);
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                host: 'localhost',
                port: 5432,
                username: 'postgres',
                password: '20080930',
                database: 'auth_db',
                entities: [product_entity_1.Product, __dirname + '/**/*.entity{.ts,.js}', user_entity_1.UserSchema, cart_entity_1.Cart, order_entity_1.Order, orderitem_entity_1.OrderItem],
                synchronize: true,
            }),
            auth_module_1.AuthModule,
            products_module_1.ProductsModule,
            cart_module_1.CartModule,
            order_module_1.OrderModule,
            like_module_1.LikeModule,
            rewiew_module_1.ReviewModule
        ],
        providers: [
            {
                provide: core_1.APP_PIPE,
                useClass: common_1.ValidationPipe
            }
        ]
    })
], AppModule);
//# sourceMappingURL=app.module.js.map