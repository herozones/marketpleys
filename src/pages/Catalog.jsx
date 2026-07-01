import React, { useState } from 'react';
import useStore from '../store/useStore';
import ProductCard from '../components/ProductCard';
import Header from '../components/Header';
import { Search, ChevronLeft, Shirt, Smartphone, Droplet, Watch, LayoutGrid } from 'lucide-react';
import './Catalog.css';

const catalogCategories = [
  { name: 'Kiyim', icon: <Shirt size={24} color="var(--primary-teal)" /> },
  { name: 'Texnika', icon: <Smartphone size={24} color="var(--primary-teal)" /> },
  { name: 'Parfyum', icon: <Droplet size={24} color="var(--primary-teal)" /> },
  { name: 'Aksessuar', icon: <Watch size={24} color="var(--primary-teal)" /> },
];

const Catalog = () => {
  const products = useStore((state) => state.products);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory && selectedCategory !== 'Barchasi' ? p.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const isSearching = search.trim().length > 0;

  return (
    <div className="fade-in catalog-page">
      <Header />
      
      <div className="catalog-header-wrapper">
        <div className="search-bar glass">
          <Search size={20} color="var(--text-light)" />
          <input 
            type="text" 
            placeholder="Mahsulotlarni izlash..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      {/* Agar qidiruv ketayotgan bo'lsa yoki kategoriya tanlangan bo'lsa, mahsulotlarni ko'rsatamiz */}
      {isSearching || selectedCategory ? (
        <div className="container">
          {selectedCategory && !isSearching && (
            <div className="category-breadcrumb" onClick={() => setSelectedCategory(null)}>
              <ChevronLeft size={20} />
              <span>Kataloglarga qaytish</span>
            </div>
          )}
          
          {selectedCategory && !isSearching && (
            <h2 className="page-title" style={{marginBottom: '20px'}}>{selectedCategory}</h2>
          )}
          
          <div className="product-grid">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
            {filteredProducts.length === 0 && (
              <div className="no-results">
                <Search size={48} color="var(--border-color)" style={{marginBottom: '16px'}} />
                <h3>Hech narsa topilmadi...</h3>
                <p>Boshqa so'z bilan qidirib ko'ring</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Asosiy Katalog menyusi (Kvadrat kartalar) */
        <div className="container">
          <h2 className="page-title" style={{marginBottom: '20px'}}>Katalog</h2>
          <div className="catalog-grid">
            {catalogCategories.map((cat, idx) => (
              <div 
                key={idx} 
                className="catalog-card glass-card" 
                onClick={() => setSelectedCategory(cat.name)}
              >
                <div className="catalog-icon-wrapper">
                  {cat.icon}
                </div>
                <h3>{cat.name}</h3>
              </div>
            ))}
            {/* Barchasini ko'rish kartasi */}
            <div 
              className="catalog-card glass-card" 
              onClick={() => setSelectedCategory('Barchasi')}
            >
              <div className="catalog-icon-wrapper">
                <LayoutGrid size={24} color="var(--primary-teal)" />
              </div>
              <h3>Barchasi</h3>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Catalog;
