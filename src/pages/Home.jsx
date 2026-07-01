import React from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import ProductCard from '../components/ProductCard';
import Header from '../components/Header';
import { Shirt, Smartphone, Droplet, Watch, LayoutGrid, Search } from 'lucide-react';
import './Home.css';

const categories = [
  { name: 'Kiyim', icon: <Shirt size={20} color="var(--primary-teal)" /> },
  { name: 'Texnika', icon: <Smartphone size={20} color="var(--primary-teal)" /> },
  { name: 'Parfyum', icon: <Droplet size={20} color="var(--primary-teal)" /> },
  { name: 'Aksessuar', icon: <Watch size={20} color="var(--primary-teal)" /> },
  { name: 'Barchasi', icon: <LayoutGrid size={20} color="var(--primary-teal)" /> },
];

const Home = () => {
  const navigate = useNavigate();
  const products = useStore((state) => state.products);
  const popularProducts = products.filter(p => p.isPopular);

  return (
    <div className="fade-in home-page">
      <Header />
      
      <div className="home-search-container container" onClick={() => navigate('/catalog')}>
        <div className="fake-search-bar">
          <Search size={20} color="var(--text-light)" />
          <span>Aura da izlash...</span>
        </div>
      </div>

      <div className="hero-banner-wrapper container">
        <div className="hero-banner">
          <div className="hero-content">
            <span className="hero-badge">Yangi To'plam</span>
            <h1>Yozgi<br/>Chegirmalar</h1>
            <p>Barcha mahsulotlarga 50% gacha</p>
            <button className="hero-btn" onClick={() => navigate('/catalog')}>
              Xaridni boshlash
            </button>
          </div>
          <div className="hero-decor"></div>
        </div>
      </div>
      
      <div className="categories-section">
        {categories.map((cat, idx) => (
          <div key={idx} className="category-item" onClick={() => navigate('/catalog')}>
            <div className="category-circle">
              {cat.icon}
            </div>
            <span className="category-name">{cat.name}</span>
          </div>
        ))}
      </div>

      <div className="section-header container">
        <h2 className="section-title">Ommabop</h2>
        <span className="view-all" onClick={() => navigate('/catalog')}>Barchasi</span>
      </div>
      
      <div className="horizontal-scroll">
        <div className="horizontal-inner">
          {popularProducts.map(product => (
            <div className="horizontal-item" key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
      
      <div className="section-header container" style={{ marginTop: '32px' }}>
        <h2 className="section-title">Siz uchun maxsus</h2>
      </div>
      
      <div className="product-grid container">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Home;
