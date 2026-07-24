import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductList from '../components/products/ProductList';
import { getProducts } from '../services/api';

const Products = ({ 
  addToCart, 
  searchTerm, 
  searchResults, 
  clearSearch 
}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await getProducts();
      console.log('✅ Products fetched:', data); // Debug
      setProducts(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products:', error);
      setLoading(false);
    }
  };

  // ✅ Get ALL unique categories from products
  const allCategories = [...new Set(products.map(p => p.category))];

  const displayedProducts = searchResults !== null ? searchResults : products;

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading products...</div>;
  }

  return (
    <>
      {searchResults !== null && (
        <div className="search-info">
          <div className="container">
            <h3>Search results for "{searchTerm}" - {displayedProducts.length} products found</h3>
            <button onClick={() => {
              clearSearch();
              navigate('/products');
            }}>Clear Search</button>
          </div>
        </div>
      )}

      {/* ✅ Show ALL categories dynamically */}
      {allCategories.map((category, index) => {
        const categoryProducts = products.filter(p => p.category === category);
        if (categoryProducts.length === 0) return null;
        
        return (
          <section 
            key={category}
            id={`${category.toLowerCase()}-section`} 
            className={`products-section ${index % 2 === 0 ? '' : 'grey-bg'}`}
          >
            <div className="container">
              <h2 className="section-title">{category} <span>Collection</span></h2>
              <ProductList products={categoryProducts} addToCart={addToCart} />
            </div>
          </section>
        );
      })}
    </>
  );
};

export default Products;