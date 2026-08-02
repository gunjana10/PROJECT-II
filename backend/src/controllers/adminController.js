const User = require('../models/User');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');

// =============================================
// GET DASHBOARD STATS
// =============================================
exports.getStats = async (req, res) => {
    try {
        const totalUsers = await User.count();
        const totalOrders = await Order.count();
        const totalProducts = await Product.count();
        
        // Calculate total revenue
        const orders = await Order.findAll();
        let totalRevenue = 0;
        
        for (let i = 0; i < orders.length; i++) {
            const amount = parseFloat(orders[i].totalAmount);
            if (!isNaN(amount)) {
                totalRevenue = totalRevenue + amount;
            }
        }
        
        const recentOrders = await Order.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']],
            include: [
                { model: User, as: 'User', attributes: ['firstName', 'lastName', 'email'] }
            ]
        });
        
        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalOrders,
                totalProducts,
                totalRevenue: totalRevenue || 0,
                recentOrders: recentOrders || []
            }
        });
    } catch (error) {
        console.error('Error in getStats:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// =============================================
// GET ALL USERS
// =============================================
exports.getUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] },
            order: [['createdAt', 'DESC']]
        });
        
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// =============================================
// DELETE USER
// =============================================
exports.deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        
        // Check if user exists
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Prevent deleting admin users
        if (user.isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Cannot delete admin users'
            });
        }

        // Check if user has orders
        const orderCount = await Order.count({ where: { userId: userId } });
        if (orderCount > 0) {
            // Delete orders (will cascade to order_items)
            await Order.destroy({ where: { userId: userId } });
        }

        // Finally delete the user
        await user.destroy();

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// =============================================
// GET ALL ORDERS
// =============================================
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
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
            ],
            order: [['createdAt', 'DESC']]
        });
        
        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// =============================================
// UPDATE ORDER STATUS
// =============================================
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByPk(req.params.id);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }
        
        order.status = status;
        await order.save();
        
        res.status(200).json({
            success: true,
            message: 'Order status updated',
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};