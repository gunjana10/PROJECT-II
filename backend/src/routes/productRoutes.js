const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const admin = require('../middleware/admin');
const Product = require('../models/Product');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ✅ Create public/images folder if it doesn't exist
const uploadDir = path.join(__dirname, '../../public/images');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// ✅ Setup multer for image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname.replace(/\s/g, '_');
        cb(null, uniqueName);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
        }
    }
});

// Get all products (Public)
router.get('/', async (req, res) => {
    try {
        const products = await Product.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get single product (Public)
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ✅ Create product with image upload (Admin only)
router.post('/', protect, admin, upload.single('imageFile'), async (req, res) => {
    try {
        const { name, category, price, description, stock, image } = req.body;
        
        let imageUrl = image;
        if (req.file) {
            imageUrl = `/images/${req.file.filename}`;
        }
        
        if (!imageUrl || imageUrl === '') {
            imageUrl = 'https://via.placeholder.com/300';
        }
        
        const product = await Product.create({
            name,
            category,
            price: parseFloat(price), // ✅ Parse price
            image: imageUrl,
            description: description || 'No description',
            stock: parseInt(stock) || 10
        });
        
        res.status(201).json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ✅ Update product with proper price parsing (Admin only)
router.put('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        // ✅ Parse the price correctly
        const { name, category, price, description, stock, image } = req.body;
        
        const updateData = {
            name: name || product.name,
            category: category || product.category,
            price: parseFloat(price) || product.price, // ✅ Parse price as float
            description: description || product.description,
            stock: parseInt(stock) || product.stock,
            image: image || product.image
        };
        
        console.log('📦 Updating product with:', updateData);
        console.log('📦 Price received:', price);
        console.log('📦 Parsed price:', parseFloat(price));
        
        await product.update(updateData);
        
        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ❌ Delete product (Admin only) - Better to deactivate instead
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
        
        // ✅ Check if product has orders before deleting
        const OrderItem = require('../models/OrderItem');
        const orderItems = await OrderItem.findAll({
            where: { productId: req.params.id },
            limit: 1
        });
        
        if (orderItems.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete product - it has been ordered by customers. Deactivate instead.'
            });
        }
        
        await product.destroy();
        
        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;