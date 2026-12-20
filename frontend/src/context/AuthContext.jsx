import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, TOKEN_STORAGE_KEY } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await authApi.me();
      setUser(data.user);
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const { data } = await authApi.login(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await authApi.register(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore logout network error and clear local state anyway
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  };

  const updateUser = (nextUser) => {
    setUser(nextUser);
  };

  const toggleWishlist = async (bookId) => {
    const { data } = await authApi.toggleWishlist(bookId);
    setUser((prev) => (prev ? { ...prev, wishlist: data.wishlist } : prev));
    return data.wishlisted;
  };

  const removeFromWishlist = async (bookId) => {
    const { data } = await authApi.removeFromWishlist(bookId);
    setUser((prev) => (prev ? { ...prev, wishlist: data.wishlist } : prev));
  };

  const isWishlisted = (bookId) => {
    if (!user?.wishlist) return false;
    return user.wishlist.some((entry) =>
      typeof entry === 'string' ? entry === bookId : entry?._id === bookId
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateUser,
        toggleWishlist,
        removeFromWishlist,
        isWishlisted,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
