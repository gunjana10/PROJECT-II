const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Order = sequelize.define('Order', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    totalAmount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
        defaultValue: 'pending'
    },
    // ✅ ADD THIS - Payment Method Field
    paymentMethod: {
        type: DataTypes.ENUM('KHALTI', 'CASH', 'COD'),
        defaultValue: 'COD',
        allowNull: true
    },
    shippingAddress: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    shippingCity: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    shippingPhone: {
        type: DataTypes.STRING(15),
        allowNull: false
    }
}, {
    tableName: 'orders',
    timestamps: true
});

// ✅ ADD ASSOCIATIONS HERE
const User = require('./User');
const OrderItem = require('./OrderItem');
const Product = require('./Product');

// Order belongs to User
Order.belongsTo(User, {
    foreignKey: 'userId',
    as: 'User'
});

// User has many Orders
User.hasMany(Order, {
    foreignKey: 'userId',
    as: 'Orders'
});

// Order has many OrderItems
Order.hasMany(OrderItem, {
    foreignKey: 'orderId',
    as: 'OrderItems'
});

// OrderItem belongs to Order
OrderItem.belongsTo(Order, {
    foreignKey: 'orderId',
    as: 'Order'
});

// OrderItem belongs to Product
OrderItem.belongsTo(Product, {
    foreignKey: 'productId',
    as: 'Product'
});

// Product has many OrderItems
Product.hasMany(OrderItem, {
    foreignKey: 'productId',
    as: 'OrderItems'
});

module.exports = Order;