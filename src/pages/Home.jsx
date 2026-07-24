import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories } from '../services/api';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setLoading(false);
    }
  };

  // Hardcoded categories that always show first
  const hardcodedCategories = ['HANDBAGS', 'WATCHES', 'GLASSES'];
  
  // Dynamic categories (exclude hardcoded ones)
  const dynamicCategories = categories.filter(c => !hardcodedCategories.includes(c.name));

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;
  }

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <h1>Discover our new <span>Collection</span></h1>
          <button className="hero-btn" onClick={() => navigate('/products')}>
            Shop Now →
          </button>
        </div>
      </section>

      {/* ============================================ */}
      {/* HARDCODED CATEGORIES (Always show)            */}
      {/* ============================================ */}
      <section className="category-section">
        <div className="container">
          <h2 className="section-title">Shop by <span>Category</span></h2>
          <div className="category-grid">
            {/* Handbags */}
            <div className="category-card handbags-card" onClick={() => { 
              navigate('/products');
              setTimeout(() => { 
                const section = document.getElementById('handbags-section');
                if (section) section.scrollIntoView({ behavior: 'smooth' }); 
              }, 100); 
            }}>
              <h3>Handbags</h3>
              <p>Leather Collection</p>
              <button>Shop Now →</button>
            </div>
            
            {/* Watches */}
            <div className="category-card watches-card" onClick={() => { 
              navigate('/products');
              setTimeout(() => { 
                const section = document.getElementById('watches-section');
                if (section) section.scrollIntoView({ behavior: 'smooth' }); 
              }, 100); 
            }}>
              <h3>Watches</h3>
              <p>Timeless Elegance</p>
              <button>Shop Now →</button>
            </div>
            
            {/* Glasses */}
            <div className="category-card glasses-card" onClick={() => { 
              navigate('/products');
              setTimeout(() => { 
                const section = document.getElementById('glasses-section');
                if (section) section.scrollIntoView({ behavior: 'smooth' }); 
              }, 100); 
            }}>
              <h3>Glasses</h3>
              <p>Style & Protection</p>
              <button>Shop Now →</button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================ */}
      {/* DYNAMIC CATEGORIES (Added by Admin)           */}
      {/* ============================================ */}
      {dynamicCategories.length > 0 && (
        <section className="category-section" style={{ background: '#f8fafc' }}>
          <div className="container">
            <h2 className="section-title">More <span>Categories</span></h2>
            <div className="category-grid">
              {dynamicCategories.map((category) => (
                <div 
                  key={category.id}
                  className="category-card"
                  style={{
                    backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${category.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    height: '350px',
                    borderRadius: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    color: 'white',
                    cursor: 'pointer',
                    transition: 'transform 0.3s, box-shadow 0.3s'
                  }}
                  onClick={() => {
                    navigate('/products');
                    setTimeout(() => {
                      const section = document.getElementById(`${category.name.toLowerCase()}-section`);
                      if (section) section.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  onMouseOver={(e) => {
                    e.target.style.transform = 'translateY(-8px)';
                    e.target.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <h3 style={{ fontSize: '32px', marginBottom: '15px', fontWeight: '600' }}>{category.name}</h3>
                  <p style={{ marginBottom: '20px' }}>New Collection</p>
                  <button style={{
                    background: 'white',
                    color: '#2c3e50',
                    border: 'none',
                    padding: '10px 28px',
                    borderRadius: '40px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = '#ff6b6b';
                    e.target.style.color = 'white';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = 'white';
                    e.target.style.color = '#2c3e50';
                  }}>
                    Shop Now →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default Home;