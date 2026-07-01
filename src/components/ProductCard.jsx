import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus } from 'lucide-react';
import useStore from '../store/useStore';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { toggleFavorite, favorites, addToCart } = useStore();
  const isFavorite = favorites.some(item => item.id === product.id);

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-image-container">
        <img src={product.image} alt={product.name} className="product-image" />
      </Link>
      <button className="favorite-btn" onClick={() => toggleFavorite(product)}>
        <Heart size={20} fill={isFavorite ? 'var(--accent-amber)' : 'none'} color={isFavorite ? 'var(--accent-amber)' : 'var(--text-light)'} />
      </button>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-bottom">
          <span className="product-price">{product.price.toLocaleString()} UZS</span>
          <button className="add-btn" onClick={() => addToCart(product)}>
            <Plus size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
