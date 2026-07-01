import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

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

      <section className="category-section">
        <div className="container">
          <h2 className="section-title">Shop by <span>Category</span></h2>
          <div className="category-grid">
            <div className="category-card handbags-card" onClick={() => { 
              navigate('/products');
              setTimeout(() => { 
                document.getElementById('handbags-section')?.scrollIntoView({ behavior: 'smooth' }); 
              }, 100); 
            }}>
              <h3>Handbags</h3>
              <p>Leather Collection</p>
              <button>Shop Now →</button>
            </div>
            <div className="category-card watches-card" onClick={() => { 
              navigate('/products');
              setTimeout(() => { 
                document.getElementById('watches-section')?.scrollIntoView({ behavior: 'smooth' }); 
              }, 100); 
            }}>
              <h3>Watches</h3>
              <p>Timeless Elegance</p>
              <button>Shop Now →</button>
            </div>
            <div className="category-card glasses-card" onClick={() => { 
              navigate('/products');
              setTimeout(() => { 
                document.getElementById('glasses-section')?.scrollIntoView({ behavior: 'smooth' }); 
              }, 100); 
            }}>
              <h3>Glasses</h3>
              <p>Style & Protection</p>
              <button>Shop Now →</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;