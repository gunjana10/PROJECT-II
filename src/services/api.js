import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// ============ PRODUCTS ============
export const getProducts = async () => {
    try {
        const response = await axios.get(`${API_URL}/products`);
        return response.data.data;
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
};

export const getProductById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/products/${id}`);
        return response.data.data;
    } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
    }
};

export const searchProducts = async (query) => {
    try {
        const response = await axios.get(`${API_URL}/products?search=${query}`);
        return response.data.data;
    } catch (error) {
        console.error('Error searching products:', error);
        return [];
    }
};

// ============ CATEGORIES ============
export const getCategories = async () => {
    try {
        const response = await axios.get(`${API_URL}/categories`);
        return response.data.data;
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
};

// Add category with image file
export const addCategory = async (name, imageFile, token) => {
    try {
        const formData = new FormData();
        formData.append('name', name);
        if (imageFile) {
            formData.append('categoryImage', imageFile);
        }

        const response = await axios.post(
            `${API_URL}/categories`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            }
        );
        return response.data.data;
    } catch (error) {
        console.error('Error adding category:', error);
        throw error;
    }
};

// Update category with image file
export const updateCategory = async (id, name, imageFile, token) => {
    try {
        const formData = new FormData();
        formData.append('name', name);
        if (imageFile) {
            formData.append('categoryImage', imageFile);
        }

        const response = await axios.put(
            `${API_URL}/categories/${id}`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            }
        );
        return response.data.data;
    } catch (error) {
        console.error('Error updating category:', error);
        throw error;
    }
};

// ============ KHALTI PAYMENT ============

export const initiateKhaltiPayment = async (orderId, token) => {
    try {
        const response = await axios.post(
            `${API_URL}/payment/khalti/initiate`,
            { orderId },
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );
        return response.data;
    } catch (error) {
        console.error('Error initiating Khalti payment:', error);
        throw error;
    }
};

export const getPaymentStatus = async (orderId, token) => {
    try {
        const response = await axios.get(
            `${API_URL}/payment/status/${orderId}`,
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );
        return response.data;
    } catch (error) {
        console.error('Error getting payment status:', error);
        throw error;
    }
};