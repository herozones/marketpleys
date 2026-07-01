import React from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import ProductCard from '../components/ProductCard';
import { ArrowLeft, Heart } from 'lucide-react';
import './Favorites.css';

const Favorites = () => {
  const navigate = useNavigate();
  const favorites = useStore((state) => state.favorites);

  return (
    <div className="fade-in favorites-page">
      <div className="favorites-header glass">
        <button className="back-btn-inline" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} color="var(--text-dark)" />
        </button>
        <h2 className="page-title" style={{margin:0}}>Saqlanganlar</h2>
        <div style={{width: 24}}></div> {/* Spacer for centering */}
      </div>

      <div className="container" style={{marginTop: '20px'}}>
        {favorites.length === 0 ? (
          <div className="empty-favorites">
            <Heart size={64} color="var(--border-color)" style={{margin: '0 auto'}} />
            <h2 style={{marginTop: '16px'}}>Sizda hozircha saqlangan mahsulotlar yo'q</h2>
            <button className="primary-btn" style={{marginTop: '24px'}} onClick={() => navigate('/catalog')}>
              Katalogga o'tish
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {favorites.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
