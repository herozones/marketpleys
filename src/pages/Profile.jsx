import React from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import Header from '../components/Header';
import { Package, Heart, ChevronRight, MapPin, User as UserIcon } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const { telegramUser, userPhone, orders, savedAddress, isAdmin, isRegistered } = useStore();

  if (!isRegistered) {
    return (
      <div className="fade-in profile-page">
        <Header />
        <div className="container" style={{ textAlign: 'center', marginTop: '40px' }}>
          <div style={{ width: 64, height: 64, background: 'rgba(0, 77, 64, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <UserIcon size={32} color="var(--primary-teal)" />
          </div>
          <h2 style={{ marginBottom: '12px', fontSize: '1.2rem', color: 'var(--text-dark)' }}>Ro'yxatdan o'tish</h2>
          <p style={{ color: 'var(--text-light)', marginBottom: '24px', lineHeight: '1.4', fontSize: '0.85rem' }}>
            Xaridlar tarixini ko'rish va oson buyurtma berish uchun tizimga kiring.
          </p>
          <button 
            className="primary-btn" 
            style={{ width: '100%', padding: '14px', borderRadius: 'var(--radius-md)' }}
            onClick={() => {
              if (window.Telegram?.WebApp) {
                window.Telegram.WebApp.close();
              } else {
                window.open('https://t.me/biznesmarketplays_bot', '_blank');
              }
            }}
          >
            Botga o'tish va tasdiqlash
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in profile-page">
      <Header />
      
      <div className="container profile-header">
        <div className="profile-avatar glass">
          <span>{telegramUser.first_name?.[0] || 'U'}</span>
        </div>
        <div className="profile-info">
          <h2>{telegramUser.first_name} {telegramUser.last_name || ''}</h2>
          <p>{userPhone || 'Raqam tasdiqlanmagan'}</p>
        </div>
      </div>

      <div className="container">
        {isAdmin && (
          <div className="profile-menu-item admin-card" onClick={() => navigate('/aura-admin')}>
            <div className="menu-item-left">
              <span className="icon-wrapper" style={{background: 'var(--primary-teal)', color: 'white'}}>
                <UserIcon size={20} />
              </span>
              <span style={{fontWeight: '700'}}>Admin Panelga o'tish</span>
            </div>
            <ChevronRight size={20} color="var(--text-light)" />
          </div>
        )}

        <div className="profile-section">
          <h3>Mening sahifam</h3>
          
          <div className="profile-menu-item" onClick={() => navigate('/favorites')}>
            <div className="menu-item-left">
              <span className="icon-wrapper"><Heart size={20} /></span>
              <span>Saqlanganlar</span>
            </div>
            <ChevronRight size={20} color="var(--text-light)" />
          </div>
          
          <div className="profile-menu-item">
            <div className="menu-item-left">
              <span className="icon-wrapper"><MapPin size={20} /></span>
              <div style={{display: 'flex', flexDirection: 'column'}}>
                <span>Mening manzilim</span>
                <span style={{fontSize: '0.75rem', color: 'var(--text-light)'}}>{savedAddress ? savedAddress.substring(0, 30) + '...' : 'Kiritilmagan'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h3>Buyurtmalar tarixi</h3>
          {orders.length === 0 ? (
            <div className="empty-orders">
              <Package size={40} color="var(--border-color)" style={{margin: '0 auto'}} />
              <p>Hali buyurtma bermagansiz</p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map(order => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <span className="order-date">{new Date(order.date).toLocaleDateString('uz-UZ')}</span>
                    <span className={`order-status ${order.status === 'Kutilmoqda' ? 'pending' : 'delivered'}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="order-items">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="order-item-row">
                        <span>{item.name} x{item.quantity}</span>
                        <span>{(item.price * item.quantity).toLocaleString()} UZS</span>
                      </div>
                    ))}
                  </div>
                  <div className="order-total">
                    <span>Jami:</span>
                    <span className="total-price">{order.total.toLocaleString()} UZS</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
