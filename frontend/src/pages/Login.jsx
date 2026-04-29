import React from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { Heart, Loader2 } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    await login(data.email, data.password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Heading */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4 shadow-lg">
            <Heart size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">MediCare HMS</h1>
          <p className="text-slate-500 mt-1.5 text-sm">Hospital Management System</p>
        </div>

        {/* Card */}
        <div className="card shadow-lg">
          <div className="p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-1">Sign in to your account</h2>
            <p className="text-sm text-slate-500 mb-6">Enter your credentials to access the system</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email */}
              <div>
                <label className="form-label" htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@hospital.com"
                  className={`form-input ${errors.email ? 'form-input-error' : ''}`}
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' },
                  })}
                />
                {errors.email && <p className="form-error">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="form-label" htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="••••••••"
                  className={`form-input ${errors.password ? 'form-input-error' : ''}`}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                  })}
                />
                {errors.password && <p className="form-error">{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full justify-center py-2.5 mt-2"
                id="login-submit"
              >
                {isSubmitting ? (
                  <><Loader2 size={16} className="animate-spin" /> Signing in...</>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>

          {/* Hint Box */}
          <div className="border-t border-slate-100 px-8 py-4 bg-slate-50 rounded-b-xl">
            <p className="text-xs text-slate-400 text-center">
              Contact your system administrator for access credentials
            </p>
          </div>
        </div>

        {/* Demo hint */}
        <p className="text-center text-xs text-slate-400 mt-6">
          © {new Date().getFullYear()} MediCare Hospital Management System
        </p>
      </div>
    </div>
  );
}