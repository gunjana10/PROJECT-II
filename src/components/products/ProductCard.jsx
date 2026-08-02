import React from 'react';
import { useNavigate } from 'react-router-dom';

const ProductCard = ({ product, addToCart }) => {
  const navigate = useNavigate();

  const goToDetails = () => {
    navigate(`/products/${product.id}`);
  };

  return (
    <div
      className="product-card"
      onClick={goToDetails}
      style={{ cursor: 'pointer' }}
    >
      <img src={product.image} alt={product.name} />
      <h3>{product.name}</h3>
      <p className="description">{product.description}</p>
      <p className="price">Rs. {product.price.toLocaleString()}</p>
      <button
        className="add-btn"
        onClick={(e) => {
          e.stopPropagation(); // prevent navigating when clicking Add to Cart
          addToCart(product);
        }}
      >
        Add to Cart
      </button>
    </div>
  );
};

export default ProductCard;