import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Telegraf, Markup } from 'telegraf';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db, { dbAll, dbGet, dbRun } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const BOT_TOKEN = process.env.VITE_TELEGRAM_BOT_TOKEN;
const ADMIN_ID = process.env.VITE_TELEGRAM_ADMIN_ID;

const bot = new Telegraf(BOT_TOKEN);
const USERS_FILE = './users.json';

const loadUsers = () => {
  if (fs.existsSync(USERS_FILE)) {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  }
  return {};
};

const saveUser = (id, data) => {
  const users = loadUsers();
  users[id] = data;
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
};

const verifyTelegramWebAppData = (telegramInitData) => {
  try {
    const urlParams = new URLSearchParams(telegramInitData);
    const hash = urlParams.get('hash');
    urlParams.delete('hash');
    
    const dataCheckString = Array.from(urlParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');
      
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
    
    if (calculatedHash === hash) {
      const userStr = urlParams.get('user');
      return userStr ? JSON.parse(decodeURIComponent(userStr)) : null;
    }
  } catch (e) {
    console.error(e);
  }
  return null;
};

// Frontend (React) statik fayllarini ulash
app.use(express.static(path.join(__dirname, 'dist')));

// API: Mahsulotlarni olish
app.get('/api/products', async (req, res) => {
  try {
    const products = await dbAll("SELECT * FROM products ORDER BY id DESC");
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Baza bilan aloqa yo'q" });
  }
});

// API: Buyurtma yaratish
app.post('/api/orders', async (req, res) => {
  const { user_id, items, total, address } = req.body;
  if (!user_id || !items || !total) return res.status(400).json({ error: "Ma'lumotlar to'liq emas" });

  const orderId = 'ORD-' + Date.now().toString();
  try {
    await dbRun("INSERT INTO orders (id, user_id, total, items, address) VALUES (?, ?, ?, ?, ?)", [
      orderId, user_id, total, JSON.stringify(items), address || ''
    ]);
    res.json({ success: true, orderId });
  } catch (err) {
    console.error("Buyurtma yaratishda xato:", err);
    res.status(500).json({ error: "Baza xatosi" });
  }
});

// API: Foydalanuvchini tekshirish
app.post('/api/auth/verify', async (req, res) => {
  const { initData } = req.body;
  if (!initData) return res.status(400).json({ error: 'No initData provided' });

  const user = verifyTelegramWebAppData(initData);
  if (user) {
    try {
      const dbUser = await dbGet("SELECT * FROM users WHERE id = ?", [user.id.toString()]);
      const isRegistered = !!dbUser;
      const phone = dbUser ? dbUser.phone : null;

      if (user.id.toString() === ADMIN_ID) {
        return res.json({ success: true, isAdmin: true, user, isRegistered: true, phone: phone || 'Admin' });
      }
      
      return res.json({ success: true, isAdmin: false, user, isRegistered, phone });
    } catch (err) {
      return res.status(500).json({ error: "Baza bilan aloqa yo'q" });
    }
  } else {
    return res.status(401).json({ error: 'Invalid signature' });
  }
});

// Qolgan barcha so'rovlarni React ga yo'naltirish
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Bot mantig'i
bot.start(async (ctx) => {
  try {
    const dbUser = await dbGet("SELECT * FROM users WHERE id = ?", [ctx.from.id.toString()]);
    const isRegistered = !!dbUser;

    const webAppUrl = process.env.VITE_WEBAPP_URL || 'https://google.com';

    if (isRegistered || ctx.from.id.toString() === ADMIN_ID) {
      ctx.reply('Assalomu alaykum! Aura Marketplace ga xush kelibsiz.\nDo\'konga kirishingiz mumkin:', 
        Markup.inlineKeyboard([
          Markup.button.webApp('🛒 Do\'konga kirish', webAppUrl)
        ])
      );
    } else {
      ctx.reply('Assalomu alaykum! Aura Marketplace ga xush kelibsiz.\nIltimos, xaridlarni boshlash uchun telefon raqamingizni yuboring.', 
        Markup.keyboard([
          Markup.button.contactRequest('📱 Raqamni yuborish')
        ]).resize().oneTime()
      );
    }
  } catch (err) {
    console.error(err);
    ctx.reply("Xatolik yuz berdi. Iltimos, keyinroq urinib ko'ring.");
  }
});

bot.on('contact', async (ctx) => {
  const contact = ctx.message.contact;
  if (contact.user_id !== ctx.from.id) {
    return ctx.reply("Iltimos, o'zingizning haqiqiy raqamingizni yuboring!");
  }
  
  if (!contact.phone_number.startsWith('998') && !contact.phone_number.startsWith('+998')) {
    return ctx.reply("Kechirasiz, tizim faqat O'zbekiston (+998) raqamlarini qabul qiladi.");
  }

  try {
    await dbRun("INSERT OR REPLACE INTO users (id, first_name, last_name, phone) VALUES (?, ?, ?, ?)", [
      ctx.from.id.toString(),
      ctx.from.first_name || '',
      ctx.from.last_name || '',
      contact.phone_number
    ]);

    const webAppUrl = process.env.VITE_WEBAPP_URL || 'https://google.com';
    ctx.reply('Rahmat! Raqamingiz tasdiqlandi. Do\'konga kirishingiz mumkin:', 
      Markup.inlineKeyboard([
        Markup.button.webApp('🛒 Do\'konga kirish', webAppUrl)
      ])
    );
  } catch (err) {
    console.error(err);
    ctx.reply("Baza bilan xatolik yuz berdi. Iltimos qayta urinib ko'ring.");
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  bot.launch().then(() => console.log('Bot is running'));
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
