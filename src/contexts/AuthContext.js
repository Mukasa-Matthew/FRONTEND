import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  // Function to refresh token
  const refreshToken = async () => {
    try {
      const response = await authAPI.refreshToken();
      if (response.success) {
        const { token: newToken, user: userData } = response;
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(userData);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          const response = await authAPI.getProfile();
          if (response.success) {
            setUser(response.user);
          } else {
            // Try to refresh token before giving up
            const refreshSuccess = await refreshToken();
            if (!refreshSuccess) {
              // Token is invalid and refresh failed, remove it
              localStorage.removeItem('token');
              setToken(null);
            }
          }
        } catch (error) {
          console.error('Auth initialization error:', error);
          // Try to refresh token before giving up
          const refreshSuccess = await refreshToken();
          if (!refreshSuccess) {
            localStorage.removeItem('token');
            setToken(null);
          }
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, [token]);

  // Set up automatic token refresh every 23 hours (before 24h expiration)
  useEffect(() => {
    if (token) {
      const refreshInterval = setInterval(async () => {
        const success = await refreshToken();
        if (!success) {
          // If refresh fails, logout user
          logout();
        }
      }, 23 * 60 * 60 * 1000); // 23 hours

      return () => clearInterval(refreshInterval);
    }
  }, [token]);

  const login = async (emailOrUsername, password, role = null) => {
    try {
      let response;
      
      if (role === 'superadmin') {
        // Use super admin specific login endpoint
        response = await authAPI.superAdminLogin(emailOrUsername, password);
      } else {
        // Use regular login endpoint
        response = await authAPI.login(emailOrUsername, password);
      }
      
      if (response.success) {
        const { token: newToken, user: userData } = response;
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setUser(userData);
        return { success: true };
      } else {
        return { success: false, message: response.message };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const forgotPassword = async (email) => {
    try {
      const response = await authAPI.forgotPassword(email);
      return response;
    } catch (error) {
      console.error('Forgot password error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to send reset email' 
      };
    }
  };

  const resetPassword = async (token, password) => {
    try {
      const response = await authAPI.resetPassword(token, password);
      if (response.success) {
        // If the backend returns a new token, update it
        if (response.token) {
          localStorage.setItem('token', response.token);
          setToken(response.token);
        }
        // If the backend returns updated user data, update it
        if (response.user) {
          setUser(response.user);
        }
      }
      return response;
    } catch (error) {
      console.error('Reset password error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Password reset failed' 
      };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await authAPI.changePassword(currentPassword, newPassword);
      if (response.success) {
        // If the backend returns a new token, update it
        if (response.token) {
          localStorage.setItem('token', response.token);
          setToken(response.token);
        }
        // If the backend returns updated user data, update it
        if (response.user) {
          setUser(response.user);
        }
        // User data is already updated from the response
      }
      return response;
    } catch (error) {
      console.error('Change password error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Password change failed' 
      };
    }
  };

  const updateProfile = async (username, email) => {
    try {
      const response = await authAPI.updateProfile(username, email);
      if (response.success) {
        // Update user with the response data if available, otherwise use the form data
        if (response.user) {
          setUser(response.user);
        } else {
          setUser(prev => ({ ...prev, username, email }));
        }
      }
      return response;
    } catch (error) {
      console.error('Update profile error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Profile update failed' 
      };
    }
  };

  const value = {
    user,
    token,
    isLoading,
    login,
    logout,
    forgotPassword,
    resetPassword,
    changePassword,
    updateProfile,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'admin',
    isClient: user?.role === 'client',
    isSuperAdmin: user?.role === 'superadmin'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
