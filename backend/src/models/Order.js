const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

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

// ✅ CORRECT ASSOCIATIONS WITH ALIASES
Order.belongsTo(User, { 
    foreignKey: 'userId', 
    as: 'User' 
});

User.hasMany(Order, { 
    foreignKey: 'userId', 
    as: 'Orders' 
});

module.exports = Order;