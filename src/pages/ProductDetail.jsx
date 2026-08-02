import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getProductById } from '../services/api';

const ProductDetail = ({ addToCart }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getProductById(id);
      setProduct(data);
      setQuantity(1);
    } catch (err) {
      setError('Product not found.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '80px' }}>Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div style={{ textAlign: 'center', padding: '80px' }}>
        <h2>{error || 'Product not found.'}</h2>
        <button className="add-btn" onClick={() => navigate('/products')}>
          Back to Products
        </button>
      </div>
    );
  }

  const inStock = product.stock > 0;

  return (
    <div className="container" style={{ padding: '50px 20px' }}>
      <Link to="/products" style={{ display: 'inline-block', marginBottom: '25px', color: '#2c3e50' }}>
        &larr; Back to Products
      </Link>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '50px',
          alignItems: 'start',
        }}
        className="product-detail-grid"
      >
        <img
          src={product.image}
          alt={product.name}
          style={{ width: '100%', borderRadius: '16px', objectFit: 'cover' }}
        />

        <div>
          <p style={{ color: '#ff6b6b', fontWeight: 600, textTransform: 'uppercase', fontSize: '13px' }}>
            {product.category}
          </p>
          <h1 style={{ margin: '8px 0', color: '#2c3e50' }}>{product.name}</h1>
          <p className="price" style={{ fontSize: '28px' }}>
            Rs. {Number(product.price).toLocaleString()}
          </p>

          <p style={{ color: '#555', lineHeight: 1.6, margin: '20px 0' }}>
            {product.description}
          </p>

          <p style={{ marginBottom: '20px', fontWeight: 500, color: inStock ? '#27ae60' : '#ff6b6b' }}>
            {inStock ? `In Stock (${product.stock} available)` : 'Out of Stock'}
          </p>

          {inStock && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' }}>
              <label htmlFor="qty" style={{ fontWeight: 500 }}>Quantity:</label>
              <input
                id="qty"
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value))))
                }
                style={{
                  width: '70px',
                  padding: '8px',
                  borderRadius: '8px',
                  border: '1px solid #ccc',
                }}
              />
            </div>
          )}

          <button
            className="add-btn"
            disabled={!inStock}
            style={{ opacity: inStock ? 1 : 0.5, cursor: inStock ? 'pointer' : 'not-allowed' }}
            onClick={() => addToCart(product, quantity)}
          >
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;