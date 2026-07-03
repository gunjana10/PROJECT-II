const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// REGISTER - NO HASHING
exports.register = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, address, city, gender, password } = req.body;
        
        console.log('Registration attempt:', { email, firstName, lastName });
        
        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }
        
        const user = await User.create({
            firstName,
            lastName,
            email,
            phone,
            address,
            city,
            gender,
            password  // ← Plain text password
        });
        
        const token = generateToken(user.id);
        
        console.log('User registered successfully:', user.email);
        
        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                id: user.id,
                name: `${user.firstName} ${user.lastName}`,
                email: user.email,
                isAdmin: user.isAdmin,
                token
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// LOGIN - DIRECT COMPARISON (NO HASHING)
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        console.log('🔑 Login attempt:', { email, password });
        
        const user = await User.findOne({ where: { email } });
        if (!user) {
            console.log('❌ User not found:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        console.log('✅ User found:', user.email);
        console.log('📝 Password in DB:', user.password);
        console.log('📝 Password provided:', password);
        
        // DIRECT COMPARISON - NO HASHING
        const isPasswordMatch = user.password === password;
        console.log('🔑 Password match:', isPasswordMatch);
        
        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        const token = generateToken(user.id);
        
        console.log('✅ Login successful for:', user.email);
        console.log('👑 isAdmin:', user.isAdmin);
        
        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                id: user.id,
                name: `${user.firstName} ${user.lastName}`,
                email: user.email,
                isAdmin: user.isAdmin,
                token
            }
        });
    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET CURRENT USER
exports.getMe = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });
        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};