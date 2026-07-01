import React from 'react';
import { ShoppingBag, Bell } from 'lucide-react';
import './Header.css';

const Header = () => {
  return (
    <header className="app-header glass">
      <div className="header-logo">
        <div className="logo-icon-bg">
          <ShoppingBag size={14} color="white" strokeWidth={2.5} />
        </div>
        <span className="logo-text">AURA</span>
      </div>
      <div className="header-actions">
        <button className="icon-btn notification-btn">
          <Bell size={20} color="var(--text-dark)" />
          <span className="notification-dot"></span>
        </button>
      </div>
    </header>
  );
};

export default Header;
