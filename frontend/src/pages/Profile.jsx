import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { User, Lock, Loader2, Mail, Phone, Calendar, MapPin } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  useEffect(() => {
    api.get('/auth/me').then((res) => {
      setProfile(res.data.data);
    }).catch(() => {
      toast.error('Failed to load profile');
    }).finally(() => setLoading(false));
  }, []);

  const onChangePassword = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    try {
      await api.put('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password changed successfully');
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    }
  };

  if (loading) return <LoadingSpinner />;

  const infoItems = [
    { icon: Mail, label: 'Email', value: profile?.email },
    { icon: Phone, label: 'Contact', value: profile?.contact },
    { icon: Calendar, label: 'Age', value: profile?.age ? `${profile.age} years` : null },
    { icon: MapPin, label: 'Address', value: profile?.address },
  ].filter((i) => i.value);

  return (
    <div>
      <PageHeader title="My Profile" breadcrumbs={['Home', 'Profile']} />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="card p-6 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-3xl font-bold mb-4">
            {profile?.name?.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-lg font-semibold text-slate-900">{profile?.name}</h2>
          <span className="inline-block mt-1 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full capitalize">
            {profile?.role}
          </span>

          <div className="w-full mt-6 space-y-3 text-left">
            {infoItems.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                  <Icon size={15} className="text-slate-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 font-medium">{label}</p>
                  <p className="text-sm text-slate-700 font-medium break-words">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Change Password */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
              <Lock size={18} className="text-blue-600" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
          </div>

          <form onSubmit={handleSubmit(onChangePassword)} className="space-y-4 max-w-md">
            <div>
              <label className="form-label" htmlFor="currentPassword">Current Password</label>
              <input
                id="currentPassword"
                type="password"
                placeholder="••••••••"
                className={`form-input ${errors.currentPassword ? 'form-input-error' : ''}`}
                {...register('currentPassword', { required: 'Current password is required' })}
              />
              {errors.currentPassword && <p className="form-error">{errors.currentPassword.message}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                type="password"
                placeholder="••••••••"
                className={`form-input ${errors.newPassword ? 'form-input-error' : ''}`}
                {...register('newPassword', {
                  required: 'New password is required',
                  minLength: { value: 6, message: 'Minimum 6 characters' },
                })}
              />
              {errors.newPassword && <p className="form-error">{errors.newPassword.message}</p>}
            </div>
            <div>
              <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                className={`form-input ${errors.confirmPassword ? 'form-input-error' : ''}`}
                {...register('confirmPassword', { required: 'Please confirm your new password' })}
              />
              {errors.confirmPassword && <p className="form-error">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Updating...</> : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
