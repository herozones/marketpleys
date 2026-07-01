import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, ShoppingCart } from 'lucide-react';
import useStore from '../store/useStore';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, toggleFavorite, favorites, addToCart } = useStore();
  
  const product = products.find(p => p.id === id);
  
  if (!product) {
    return <div className="container"><p>Mahsulot topilmadi.</p></div>;
  }

  const isFavorite = favorites.some(item => item.id === product.id);

  return (
    <div className="fade-in product-detail-page">
      <div className="detail-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} />
        </button>
        <button className="favorite-btn-large" onClick={() => toggleFavorite(product)}>
          <Heart size={24} fill={isFavorite ? 'var(--accent-amber)' : 'none'} color={isFavorite ? 'var(--accent-amber)' : 'var(--text-dark)'} />
        </button>
      </div>

      <div className="detail-image-container">
        <img src={product.image} alt={product.name} />
      </div>

      <div className="detail-info-sheet">
        <div className="detail-category">{product.category}</div>
        <h1 className="detail-name">{product.name}</h1>
        <div className="detail-price">{product.price.toLocaleString()} UZS</div>
        
        <div className="detail-section">
          <h3>Tavsif</h3>
          <p>{product.description}</p>
        </div>
      </div>

      <div className="detail-bottom-bar">
        <button className="add-to-cart-btn" onClick={() => { addToCart(product); navigate('/cart'); }}>
          <ShoppingCart size={20} />
          <span>Savatga qo'shish</span>
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
