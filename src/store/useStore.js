import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';

const initialProducts = [
  { id: '1', name: 'Kuzgi Kurtka', price: 450000, category: 'Kiyim', description: 'Issiq va qulay kuzgi kurtka.', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&q=80', isPopular: true },
  { id: '2', name: 'Smart Soat X10', price: 320000, category: 'Texnika', description: 'Ko\'p funksiyali aqlli soat.', image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&q=80', isPopular: true },
  { id: '3', name: 'Chanel Parfyum', price: 850000, category: 'Parfyum', description: 'Uzoq vaqt turuvchi xushbo\'y ifor.', image: 'https://images.unsplash.com/photo-1594034184106-a8d6f51bf123?w=500&q=80', isPopular: false },
  { id: '4', name: 'Krossovka Nike', price: 280000, category: 'Kiyim', description: 'Yugurish va kundalik uchun krossovka.', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80', isPopular: true },
  { id: '5', name: 'Simsiz Quloqchin', price: 150000, category: 'Texnika', description: 'Ovoz sifati yuqori bo\'lgan quloqchin.', image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80', isPopular: false },
  { id: '6', name: 'Baxmal Ko\'ylak', price: 300000, category: 'Kiyim', description: 'Kechki oqshomlar uchun maxsus.', image: 'https://images.unsplash.com/photo-1515347619362-67347101deea?w=500&q=80', isPopular: false }
];

const useStore = create(
  persist(
    (set) => ({
      products: [],
      isLoading: false,
      cart: [],
      favorites: [],
      isAdmin: false,
      telegramUser: null,
      isRegistered: false,
      userPhone: '',
      orders: [],
      savedAddress: '',

      fetchProducts: async () => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/products');
          const data = await res.json();
          set({ products: data, isLoading: false });
        } catch (error) {
          console.error("Mahsulotlarni yuklashda xato:", error);
          set({ isLoading: false });
        }
      },

      addOrder: (order) => set((state) => ({
        orders: [{ ...order, id: order.id || Date.now().toString(), date: new Date().toISOString() }, ...state.orders]
      })),

      setSavedAddress: (address) => set({ savedAddress: address }),

      setTelegramUser: (user, isAdminStatus, registered, phone) => set({ 
        telegramUser: user, 
        isAdmin: isAdminStatus,
        isRegistered: registered,
        userPhone: phone || ''
      }),

      addProduct: (product) => set((state) => {
        toast.success("Mahsulot qo'shildi!");
        return { products: [...state.products, { ...product, id: Date.now().toString() }] };
      }),
      
      addToCart: (product) => set((state) => {
        toast.success("Savatga qo'shildi!");
        const existing = state.cart.find(item => item.id === product.id);
        if (existing) {
          return { cart: state.cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) };
        }
        return { cart: [...state.cart, { ...product, quantity: 1 }] };
      }),
      removeFromCart: (productId) => set((state) => ({ cart: state.cart.filter(item => item.id !== productId) })),
      updateQuantity: (productId, amount) => set((state) => ({
        cart: state.cart.map(item => item.id === productId ? { ...item, quantity: Math.max(1, item.quantity + amount) } : item)
      })),
      clearCart: () => set({ cart: [] }),

      toggleFavorite: (product) => set((state) => {
        const existing = state.favorites.find(item => item.id === product.id);
        if (existing) {
          toast.error("Saqlanganlardan o'chirildi");
          return { favorites: state.favorites.filter(item => item.id !== product.id) };
        }
        toast.success("Saqlanganlarga qo'shildi!");
        return { favorites: [...state.favorites, product] };
      }),

      loginAdmin: (pin) => {
        if (pin === '1234') { 
          set({ isAdmin: true });
          return true;
        }
        return false;
      },
      logoutAdmin: () => set({ isAdmin: false }),
    }),
    {
      name: 'aura-storage',
    }
  )
);

export default useStore;
