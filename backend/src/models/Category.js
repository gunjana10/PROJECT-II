const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Category = sequelize.define('Category', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    image: {
        type: DataTypes.STRING(500),
        defaultValue: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'
    }
}, {
    tableName: 'categories',
    timestamps: true
});

module.exports = Category;