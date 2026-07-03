const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Order = require('./Order');
const Product = require('./Product');

const OrderItem = sequelize.define('OrderItem', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    orderId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    productId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, {
    tableName: 'order_items',
    timestamps: true
});

// ✅ CORRECT ASSOCIATIONS WITH ALIASES
OrderItem.belongsTo(Order, { 
    foreignKey: 'orderId', 
    as: 'Order' 
});

Order.hasMany(OrderItem, { 
    foreignKey: 'orderId', 
    as: 'OrderItems' 
});

OrderItem.belongsTo(Product, { 
    foreignKey: 'productId', 
    as: 'Product' 
});

Product.hasMany(OrderItem, { 
    foreignKey: 'productId', 
    as: 'OrderItems' 
});

module.exports = OrderItem;