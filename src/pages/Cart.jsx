import React from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import Header from '../components/Header';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import './Cart.css';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, isRegistered } = useStore();
  const navigate = useNavigate();

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckoutClick = () => {
    if (!isRegistered) {
      if (window.Telegram?.WebApp) {
        window.Telegram.WebApp.close();
      } else {
        window.open('https://t.me/biznesmarketplays_bot', '_blank');
      }
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="fade-in cart-page">
      <Header />
      
      <div className="container" style={{ paddingTop: '20px' }}>
        <h2 className="page-title">Savat</h2>
        
        {cart.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-icon-wrapper">
              <ShoppingBag size={48} color="var(--primary-teal)" />
            </div>
            <h3>Savatingiz bo'sh</h3>
            <p>Xarid qilish uchun mahsulotlarni savatga qo'shing</p>
            <button className="primary-btn" onClick={() => navigate('/catalog')}>
              Katalogga o'tish
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {cart.map(item => (
                <div className="cart-item glass-card" key={item.id}>
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p className="cart-item-price">{item.price.toLocaleString()} UZS</p>
                    
                    <div className="cart-controls">
                      <div className="quantity-ctrl">
                        <button onClick={() => updateQuantity(item.id, -1)}><Minus size={16} /></button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)}><Plus size={16} /></button>
                      </div>
                      <button className="delete-btn" onClick={() => removeFromCart(item.id)}>
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary glass-card">
              <div className="summary-row">
                <span>Mahsulotlar ({cart.reduce((s, i) => s + i.quantity, 0)} dona)</span>
                <span>{total.toLocaleString()} UZS</span>
              </div>
              <div className="summary-row">
                <span>Yetkazib berish</span>
                <span style={{color: 'var(--primary-teal)', fontWeight: '700'}}>Bepul</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row total">
                <span>Jami:</span>
                <span>{total.toLocaleString()} UZS</span>
              </div>

              <button 
                className="checkout-btn" 
                onClick={handleCheckoutClick}
              >
                {!isRegistered ? "Ro'yxatdan o'tish" : "Rasmiylashtirish"}
              </button>
              
              {!isRegistered && (
                <p className="register-hint">Tasdiqlash uchun Telegram botga yo'naltirilasiz</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
