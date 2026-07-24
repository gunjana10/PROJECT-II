const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const admin = require('../middleware/admin');
const Category = require('../models/Category');
const Product = require('../models/Product');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads folder if it doesn't exist
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// ✅ FIXED: Setup multer for category image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // ✅ Get the file extension
        const ext = path.extname(file.originalname);
        // ✅ Get the file name without extension
        const name = path.basename(file.originalname, ext);
        // ✅ Create unique name with extension (using - instead of _)
        const uniqueName = 'category-' + Date.now() + '-' + name.replace(/\s/g, '-') + ext;
        cb(null, uniqueName);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only images are allowed'));
        }
    }
});

// Get all categories
router.get('/', async (req, res) => {
    try {
        const categories = await Category.findAll({
            order: [['name', 'ASC']]
        });
        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ✅ Add category with image upload
router.post('/', protect, admin, upload.single('categoryImage'), async (req, res) => {
    try {
        const { name } = req.body;
        
        const existing = await Category.findOne({ where: { name: name.toUpperCase() } });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'Category already exists'
            });
        }
        
        let imageUrl = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500';
        if (req.file) {
            // ✅ Save the full path with filename
            imageUrl = `/uploads/${req.file.filename}`;
            console.log('📸 Image saved:', imageUrl);
        }
        
        const category = await Category.create({
            name: name.toUpperCase(),
            image: imageUrl
        });
        
        res.status(201).json({
            success: true,
            data: category
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Update category with image upload
router.put('/:id', protect, admin, upload.single('categoryImage'), async (req, res) => {
    try {
        const { name } = req.body;
        const category = await Category.findByPk(req.params.id);
        
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }
        
        if (name) category.name = name.toUpperCase();
        if (req.file) {
            category.image = `/uploads/${req.file.filename}`;
            console.log('📸 Image updated:', category.image);
        }
        
        await category.save();
        
        res.json({
            success: true,
            data: category
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ✅ FIXED: Delete category (auto-deletes products)
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const categoryId = req.params.id;
        console.log('🗑️ Deleting category ID:', categoryId);
        
        const category = await Category.findByPk(categoryId);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }
        
        console.log('🗑️ Category name:', category.name);
        
        // ✅ Check if category has products
        const products = await Product.findAll({ 
            where: { category: category.name } 
        });
        
        console.log('📦 Products in category:', products.length);
        
        // ✅ If products exist, delete them automatically
        if (products.length > 0) {
            console.log('🗑️ Deleting', products.length, 'products in category:', category.name);
            await Product.destroy({ where: { category: category.name } });
        }
        
        // ✅ Delete the category
        await category.destroy();
        
        console.log('✅ Category deleted successfully:', category.name);
        
        res.json({
            success: true,
            message: `Category "${category.name}" and ${products.length} products deleted successfully`
        });
    } catch (error) {
        console.error('❌ Delete error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router; 