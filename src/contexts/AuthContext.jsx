import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext();

const MOCK_ADMIN_KEY = 'brewly_admin_auth';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('customer');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function getInitialSession() {
      if (isSupabaseConfigured()) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            setUser(session.user);
            await fetchUserProfile(session.user.id);
          } else {
            checkMockSession();
          }
        } catch (e) {
          console.error('Supabase session fetch error:', e);
          checkMockSession();
        } finally {
          if (mounted) setLoading(false);
        }
      } else {
        checkMockSession();
        if (mounted) setLoading(false);
      }
    }

    getInitialSession();

    if (isSupabaseConfigured()) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          setUser(session.user);
          await fetchUserProfile(session.user.id);
        } else {
          setUser(null);
          setRole('customer');
        }
        setLoading(false);
      });

      return () => {
        mounted = false;
        subscription?.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  const checkMockSession = () => {
    try {
      const savedMock = localStorage.getItem(MOCK_ADMIN_KEY);
      if (savedMock) {
        const parsed = JSON.parse(savedMock);
        setUser(parsed.user);
        setRole(parsed.role || 'admin');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUserProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      if (data && !error) {
        setRole(data.role || 'customer');
      }
    } catch (e) {
      console.error('Failed to fetch user profile:', e);
    }
  };

  const loginAdmin = async (email, password) => {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      setUser(data.user);
      await fetchUserProfile(data.user.id);
      return data;
    }

    // Default admin fallback credential check
    if ((email === 'admin@brewly.vn' || email === 'admin@coffee.vn') && password === 'admin123') {
      const mockAdminUser = {
        id: 'admin-mock-id-123',
        email: 'admin@brewly.vn',
        user_metadata: { full_name: 'Quản Trị Viên Brewly' },
      };
      setUser(mockAdminUser);
      setRole('admin');
      localStorage.setItem(
        MOCK_ADMIN_KEY,
        JSON.stringify({ user: mockAdminUser, role: 'admin' })
      );
      return { user: mockAdminUser };
    } else {
      throw new Error('Sai tài khoản hoặc mật khẩu (Thử admin@brewly.vn / admin123)');
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setRole('customer');
    localStorage.removeItem(MOCK_ADMIN_KEY);
  };

  const isAdmin = role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        loading,
        loginAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
