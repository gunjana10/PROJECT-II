const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const User = require('../models/User');

exports.createOrder = async (req, res) => {
    try {
        const { items, shippingAddress } = req.body;
        
        if (!items || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No items in order'
            });
        }
        
        let totalAmount = 0;
        const orderItems = [];
        
        for (const item of items) {
            const product = await Product.findByPk(item.product);
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: 'Product not found'
                });
            }
            
            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Not enough stock for ${product.name}`
                });
            }
            
            product.stock -= item.quantity;
            await product.save();
            
            orderItems.push({
                product: item.product,
                quantity: item.quantity,
                price: product.price
            });
            
            totalAmount += product.price * item.quantity;
        }
        
        const order = await Order.create({
            userId: req.user.id,
            totalAmount,
            status: 'pending',
            shippingAddress: shippingAddress.address,
            shippingCity: shippingAddress.city,
            shippingPhone: shippingAddress.phone
        });
        
        for (const item of orderItems) {
            await OrderItem.create({
                orderId: order.id,
                productId: item.product,
                quantity: item.quantity,
                price: item.price
            });
        }
        
        // ✅ USE CORRECT ALIASES
        const populatedOrder = await Order.findByPk(order.id, {
            include: [
                { 
                    model: User, 
                    as: 'User',
                    attributes: ['firstName', 'lastName', 'email'] 
                },
                { 
                    model: OrderItem, 
                    as: 'OrderItems',
                    include: [
                        { 
                            model: Product, 
                            as: 'Product',
                            attributes: ['id', 'name', 'image', 'price'] 
                        }
                    ]
                }
            ]
        });
        
        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: populatedOrder
        });
    } catch (error) {
        console.error('Order creation error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.getUserOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            where: { userId: req.user.id },
            include: [
                { 
                    model: OrderItem, 
                    as: 'OrderItems',
                    include: [
                        { 
                            model: Product, 
                            as: 'Product',
                            attributes: ['id', 'name', 'image', 'price'] 
                        }
                    ]
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        
        res.status(200).json({
            success: true,
            data: orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id, {
            include: [
                { 
                    model: User, 
                    as: 'User',
                    attributes: ['firstName', 'lastName', 'email'] 
                },
                { 
                    model: OrderItem, 
                    as: 'OrderItems',
                    include: [
                        { 
                            model: Product, 
                            as: 'Product',
                            attributes: ['id', 'name', 'image', 'price'] 
                        }
                    ]
                }
            ]
        });
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }
        
        if (order.userId !== req.user.id && !req.user.isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this order'
            });
        }
        
        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};