import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, User, Shield, Sparkles, Zap, Building2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const result = await login(data.emailOrUsername, data.password);
      if (result.success) {
        toast.success('Login successful!');
        // Navigation will be handled by the auth context
      } else {
        toast.error(result.message || 'Login failed');
      }
    } catch (error) {
      toast.error('An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mesh py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary-400/20 to-accent-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-success-400/20 to-warning-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-accent-400/10 to-primary-400/10 rounded-full blur-3xl animate-pulse-soft"></div>
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center"
        >
          <div className="mx-auto h-20 w-20 bg-gradient-to-br from-primary-500 via-accent-500 to-primary-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-500/30 animate-glow">
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          <h2 className="mt-8 text-4xl font-bold text-gradient">
            Welcome back
          </h2>
          <p className="mt-3 text-lg text-neutral-600 font-medium">
            Sign in to your YOP Dashboard
          </p>
          <div className="mt-4 flex items-center justify-center space-x-2">
            <div className="h-2 w-2 bg-gradient-to-r from-primary-400 to-accent-400 rounded-full animate-pulse"></div>
            <div className="h-2 w-2 bg-gradient-to-r from-accent-400 to-success-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="h-2 w-2 bg-gradient-to-r from-success-400 to-warning-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </motion.div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 relative overflow-hidden"
        >
          {/* Form Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-white/40"></div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-100/50 to-accent-100/50 rounded-full blur-2xl"></div>
          
          <div className="relative z-10">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              {/* Email or Username Field */}
              <div className="form-group">
                <label htmlFor="emailOrUsername" className="form-label">
                  Email or Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-neutral-400" />
                  </div>
                  <input
                    id="emailOrUsername"
                    type="text"
                    autoComplete="username"
                    {...register('emailOrUsername', {
                      required: 'Email or username is required',
                    })}
                    className={`input ${errors.emailOrUsername ? 'input-error' : ''}`}
                    placeholder="Enter your email or username"
                  />
                </div>
                {errors.emailOrUsername && (
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="form-error flex items-center"
                  >
                    <span className="mr-2">⚠️</span>
                    {errors.emailOrUsername.message}
                  </motion.p>
                )}
              </div>

              {/* Password Field */}
              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-neutral-400" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                    className={`input pr-12 ${errors.password ? 'input-error' : ''}`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-neutral-400 hover:text-neutral-600 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="form-error flex items-center"
                  >
                    <span className="mr-2">⚠️</span>
                    {errors.password.message}
                  </motion.p>
                )}
              </div>

              {/* Forgot Password Link */}
              <div className="flex items-center justify-end">
                <Link
                  to="/forgot-password"
                  className="text-sm font-semibold text-gradient hover:from-primary-700 hover:to-accent-700 transition-all duration-200"
                >
                  Forgot your password?
                </Link>
              </div>

              {/* Submit Button */}
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="btn-primary btn-lg w-full group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-accent-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative flex items-center justify-center">
                  {isLoading ? (
                    <>
                      <div className="loading-spinner h-5 w-5 mr-3"></div>
                      Signing in...
                    </>
                  ) : (
                    <>
                      <User className="mr-3 h-5 w-5" />
                      Sign in
                    </>
                  )}
                </span>
              </motion.button>
            </form>

            {/* Demo Credentials */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-8 p-6 bg-gradient-to-r from-primary-50 to-accent-50 rounded-2xl border border-primary-200/50"
            >
              <div className="flex items-center space-x-2 mb-3">
                <Shield className="h-5 w-5 text-primary-600" />
                <h3 className="text-sm font-semibold text-primary-800">Demo Credentials</h3>
              </div>
              <div className="text-xs text-primary-700 space-y-2">
                <div className="flex items-center space-x-2">
                  <Shield className="h-3 w-3 text-primary-500" />
                  <span><strong>Super Admin:</strong> superadmin / superadmin123</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Building2 className="h-3 w-3 text-primary-500" />
                  <span><strong>Admin:</strong> admin@yop.com / admin123</span>
                </div>
                <div className="flex items-center space-x-2">
                  <User className="h-3 w-3 text-primary-500" />
                  <span><strong>Username:</strong> admin / admin123</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Zap className="h-3 w-3 text-primary-500" />
                  <span><strong>Note:</strong> Create client users through admin panel</span>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center space-y-4"
        >
          <p className="text-sm text-neutral-600 font-medium">
            Don't have an account?{' '}
            <span className="text-gradient font-semibold">
              Contact your administrator
            </span>
          </p>
          
          {/* System Info */}
          <div className="pt-4 border-t border-white/20">
            <p className="text-xs text-neutral-500 mb-3 font-medium">System Information</p>
            <div className="text-xs text-neutral-600 space-y-1">
              <div className="flex items-center justify-center space-x-2">
                <Shield className="h-3 w-3 text-primary-500" />
                <span>Super Admin: Full system control</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Building2 className="h-3 w-3 text-accent-500" />
                <span>Admin: Hostel-specific management</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <User className="h-3 w-3 text-success-500" />
                <span>Client: Student & payment management</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
