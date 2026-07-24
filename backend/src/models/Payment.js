const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    orderId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    pidx: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    transactionId: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'COMPLETE', 'FAILED', 'REFUNDED', 'EXPIRED', 'CANCELED'),
        defaultValue: 'PENDING'
    },
    paymentMethod: {
        type: DataTypes.ENUM('KHALTI', 'CASH'),
        defaultValue: 'KHALTI'
    },
    paymentDate: {
        type: DataTypes.DATE,
        allowNull: true
    },
    khaltiResponse: {
        type: DataTypes.JSON,
        allowNull: true
    }
}, {
    tableName: 'payments',
    timestamps: true
});

module.exports = Payment;