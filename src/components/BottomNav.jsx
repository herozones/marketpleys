import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, ShoppingCart, User } from 'lucide-react';
import useStore from '../store/useStore';
import './BottomNav.css';

const BottomNav = () => {
  const { cart } = useStore();
  
  // Mahsulotlarning umumiy sonini hisoblash
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="bottom-nav">
      <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <Home size={20} />
        <span>Asosiy</span>
      </NavLink>
      <NavLink to="/catalog" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <Search size={20} />
        <span>Katalog</span>
      </NavLink>
      <NavLink to="/cart" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <div style={{ position: 'relative' }}>
          <ShoppingCart size={20} />
          {totalItems > 0 && (
            <div className="cart-badge">{totalItems}</div>
          )}
        </div>
        <span>Savat</span>
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
        <User size={20} />
        <span>Profil</span>
      </NavLink>
    </nav>
  );
};

export default BottomNav;
