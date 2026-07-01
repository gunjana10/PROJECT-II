import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProductList from '../components/products/ProductList';

const Products = ({ 
  products, 
  addToCart, 
  searchTerm, 
  searchResults, 
  clearSearch 
}) => {
  const navigate = useNavigate();
  const displayedProducts = searchResults !== null ? searchResults : products;
  const handbags = products.filter(p => p.category === "HANDBAGS");
  const watches = products.filter(p => p.category === "WATCHES");
  const glasses = products.filter(p => p.category === "GLASSES");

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

      <section id="handbags-section" className="products-section">
        <div className="container">
          <h2 className="section-title">Handbags <span>Collection</span></h2>
          <ProductList products={handbags} addToCart={addToCart} />
        </div>
      </section>

      <section id="watches-section" className="products-section grey-bg">
        <div className="container">
          <h2 className="section-title">Watches <span>Collection</span></h2>
          <ProductList products={watches} addToCart={addToCart} />
        </div>
      </section>

      <section id="glasses-section" className="products-section">
        <div className="container">
          <h2 className="section-title">Glasses <span>Collection</span></h2>
          <ProductList products={glasses} addToCart={addToCart} />
        </div>
      </section>
    </>
  );
};

export default Products;