require('dotenv').config();
const { connectDB } = require('./src/config/database');
const User = require('./src/models/User');

const createAdmin = async () => {
    try {
        await connectDB();
        
        // Check if admin exists
        const existingAdmin = await User.findOne({ 
            where: { email: 'admin@fashionhub.com' } 
        });
        
        if (existingAdmin) {
            console.log('✅ Admin already exists!');
            console.log('📧 Email: admin@fashionhub.com');
            console.log('🔑 Password: admin123');
            process.exit(0);
        }
        
        // Create admin
        const admin = await User.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@fashionhub.com',
            phone: '1234567890',
            address: 'Admin Address',
            city: 'Admin City',
            gender: 'male',
            password: 'admin123',
            isAdmin: true
        });
        
        console.log('✅ Admin created successfully!');
        console.log('📧 Email: admin@fashionhub.com');
        console.log('🔑 Password: admin123');
        console.log('👤 Name: Admin User');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

createAdmin();