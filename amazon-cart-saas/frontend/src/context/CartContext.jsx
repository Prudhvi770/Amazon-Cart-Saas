
import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      return {
        ...state,
        items: action.payload.items || [],
        subtotal: action.payload.subtotal || '0.00',
        loading: false
      };

    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };

    case 'CLEAR':
      return {
        items: [],
        subtotal: '0.00',
        loading: false
      };

    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    subtotal: '0.00',
    loading: false
  });

  const { token } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!token) {
      dispatch({ type: 'CLEAR' });
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const { data } = await api.get('/cart');
      dispatch({ type: 'SET_CART', payload: data });
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false });
      dispatch({ type: 'CLEAR' });
    }
  }, [token]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await api.post('/cart', { productId, quantity });
      await fetchCart();
      toast.success('Added to cart!');
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await api.put(`/cart/${itemId}`, { quantity });
      await fetchCart();
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const removeItem = async (itemId) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await api.delete(`/cart/${itemId}`);
      await fetchCart();
      toast.success('Item removed');
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      toast.error(err.response?.data?.message || 'Remove failed');
    }
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR' });
  };

  const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        ...state,
        addToCart,
        updateQuantity,
        removeItem,
        fetchCart,
        clearCart,
        itemCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }

  return context;
};