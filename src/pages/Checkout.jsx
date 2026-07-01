import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { ArrowLeft, Upload, CheckCircle } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import toast from 'react-hot-toast';
import './Checkout.css';

const Checkout = () => {
  const { cart, clearCart, telegramUser, isRegistered, userPhone, addOrder, savedAddress, setSavedAddress } = useStore();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState(savedAddress || '');
  const [receiptImage, setReceiptImage] = useState(null);
  const [compressedFile, setCompressedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (userPhone) {
      setPhone(userPhone);
    }
  }, [userPhone]);

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const options = {
          maxSizeMB: 1,
          maxWidthOrHeight: 1024,
          useWebWorker: true
        };
        toast.loading("Rasm siqilmoqda...", { id: 'compress' });
        const cFile = await imageCompression(file, options);
        toast.dismiss('compress');
        
        setCompressedFile(cFile);
        
        const reader = new FileReader();
        reader.onloadend = () => {
          setReceiptImage(reader.result);
        };
        reader.readAsDataURL(cFile);
      } catch (error) {
        console.error(error);
        toast.error("Rasmni siqishda xatolik yuz berdi");
      }
    }
  };

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!telegramUser) {
      toast.error("Iltimos, avval Telegram botimiz orqali kiring!");
      return;
    }
    if (!isRegistered) {
      toast.error("Siz raqamingizni tasdiqlamagansiz!");
      return;
    }
    if (!phone || !address || !compressedFile) {
      toast.error("Barcha maydonlarni to'ldiring");
      return;
    }
    
    setIsSubmitting(true);
    toast.loading("Buyurtma yuborilmoqda...", { id: 'order' });
    
    try {
      const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
      const adminId = import.meta.env.VITE_TELEGRAM_ADMIN_ID;
      
      const orderText = `
🛍 YANGLI BUYURTMA!
👤 Xaridor: ${telegramUser.first_name || 'Noma\'lum'}
📞 Telefon: ${phone}
📍 Manzil: ${address}
💰 Jami summa: ${total.toLocaleString()} UZS

📦 Mahsulotlar:
${cart.map(item => `- ${item.name} x${item.quantity} (${(item.price * item.quantity).toLocaleString()} UZS)`).join('\n')}
      `;
      
      const formData = new FormData();
      formData.append('chat_id', adminId);
      formData.append('caption', orderText);
      formData.append('photo', compressedFile, 'receipt.jpg');

      const response = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) throw new Error("Telegram API xatosi");

      // Baza (SQLite) ga saqlash
      const dbRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: telegramUser.id.toString(),
          items: cart,
          total: total,
          address: address
        })
      });
      const dbData = await dbRes.json();
      
      const orderId = dbData.success ? dbData.orderId : Date.now().toString();

      addOrder({ id: orderId, items: cart, total, status: 'Kutilmoqda' });
      setSavedAddress(address);

      toast.success("Buyurtma muvaffaqiyatli yuborildi!", { id: 'order' });
      setSuccess(true);
      clearCart();
    } catch (error) {
      console.error(error);
      toast.error("Xatolik yuz berdi. Iltimos qayta urinib ko'ring.", { id: 'order' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1-holat: Telegramdan tashqarida brauzerdan ochgan
  if (!telegramUser) {
    return (
      <div className="fade-in checkout-success">
        <h2 style={{ textAlign: 'center' }}>Telegram orqali kiring</h2>
        <p style={{ textAlign: 'center', marginBottom: '24px' }}>
          Buyurtma berish faqat Telegram Web App orqali amalga oshiriladi.
        </p>
        <button className="primary-btn" onClick={() => window.Telegram?.WebApp?.close()}>
          Botga o'tish
        </button>
      </div>
    );
  }

  // 2-holat: Telegramdan kirgan, lekin botda raqamini tasdiqlamagan
  if (!isRegistered) {
    return (
      <div className="fade-in checkout-success">
        <h2 style={{ textAlign: 'center' }}>Ro'yxatdan o'tish zarur</h2>
        <p style={{ textAlign: 'center', marginBottom: '24px' }}>
          Siz raqamingizni hali tasdiqlamagansiz. Iltimos, botga qaytib telefon raqamingizni yuboring.
        </p>
        <button 
          className="primary-btn" 
          onClick={() => {
            if (window.Telegram?.WebApp) {
              window.Telegram.WebApp.close(); // Bu web-app ni yopib botga qaytaradi
            }
          }}
        >
          Botga qaytish va tasdiqlash
        </button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="fade-in checkout-success">
        <CheckCircle size={64} color="var(--primary-teal)" />
        <h2>Buyurtma qabul qilindi!</h2>
        <p>Tez orada siz bilan bog'lanamiz.</p>
        <button className="primary-btn" onClick={() => navigate('/')}>Bosh sahifaga qaytish</button>
      </div>
    );
  }

  return (
    <div className="fade-in checkout-page">
      <div className="checkout-header">
        <button className="back-btn-inline" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} />
        </button>
        <h2 className="page-title" style={{margin:0}}>To'lov va Yetkazib berish</h2>
      </div>

      <div className="container">
        <div className="payment-info">
          <h3>Karta raqami:</h3>
          <p className="card-number">8600 1234 5678 9012</p>
          <p className="card-name">Aura Marketplace</p>
          <p className="payment-instruction">
            Yuqoridagi raqamga <strong>{total.toLocaleString()} UZS</strong> o'tkazing va to'lov chekini pastga yuklang.
          </p>
        </div>

        <form onSubmit={submitOrder} className="checkout-form">
          <div className="form-group">
            <label>Telefon raqam (Tasdiqlangan):</label>
            <input 
              type="tel" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled // Foydalanuvchi endi bot tasdiqlagan raqamni o'zgartira olmaydi
              style={{ backgroundColor: '#f0f0f0', cursor: 'not-allowed' }}
              required
            />
          </div>

          <div className="form-group">
            <label>Yetkazib berish manzili:</label>
            <textarea 
              placeholder="Shahar, tuman, ko'cha, uy..." 
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>To'lov chekini yuklash:</label>
            <div className="upload-area">
              {receiptImage ? (
                <img src={receiptImage} alt="Receipt preview" className="receipt-preview" />
              ) : (
                <div className="upload-placeholder">
                  <Upload size={32} color="var(--text-light)" />
                  <p>Chek rasmini tanlang</p>
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload}
                className="file-input"
                required
              />
            </div>
          </div>

          <button type="submit" className="checkout-btn" disabled={isSubmitting || !compressedFile}>
            {isSubmitting ? 'Yuborilmoqda...' : 'Tasdiqlash va Buyurtma berish'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
