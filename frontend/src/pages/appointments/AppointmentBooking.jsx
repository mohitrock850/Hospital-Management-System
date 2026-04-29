import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import { CheckCircle2, AlertCircle, Loader2, Search } from 'lucide-react';

export default function AppointmentBooking() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [availability, setAvailability] = useState(null); // null | { available: bool, message, slots }
  const [checkingAvail, setCheckingAvail] = useState(false);
  const isAdmin = ['admin', 'receptionist'].includes(user?.role);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm();

  const doctorId = watch('doctorId');
  const date = watch('date');

  useEffect(() => {
    api.get('/doctors?limit=100').then((res) => setDoctors(res.data.data || []));
    if (isAdmin) {
      api.get('/patients?limit=100').then((res) => setPatients(res.data.data || []));
    }
  }, [isAdmin]);

  // Auto-check availability when doctor + date change
  useEffect(() => {
    if (!doctorId || !date) { setAvailability(null); return; }
    const timer = setTimeout(async () => {
      setCheckingAvail(true);
      setAvailability(null);
      try {
        const res = await api.post('/appointments/check-availability', { doctorId, date });
        setAvailability(res.data);
      } catch (err) {
        setAvailability({ available: false, message: err.response?.data?.message || 'Error checking availability' });
      } finally {
        setCheckingAvail(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [doctorId, date]);

  const onSubmit = async (data) => {
    if (availability && !availability.available) {
      toast.error('Doctor is not available on this date');
      return;
    }
    const payload = {
      doctorId: data.doctorId,
      date: data.date,
      time: data.time,
      reason: data.reason,
    };
    if (isAdmin) payload.patientId = data.patientId;

    try {
      await api.post('/appointments', payload);
      toast.success('Appointment booked successfully!');
      navigate(isAdmin ? '/appointments' : '/appointments/my');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    }
  };

  return (
    <div>
      <PageHeader
        title="Book Appointment"
        breadcrumbs={['Home', 'Appointments', 'Book']}
      />

      <div className="max-w-2xl">
        <div className="card p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Patient selection (admin only) */}
            {isAdmin && (
              <div>
                <label className="form-label">Patient *</label>
                <select className={`form-select ${errors.patientId ? 'form-input-error' : ''}`}
                  {...register('patientId', { required: 'Patient is required' })}>
                  <option value="">Select patient...</option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} ({p.contact || p.email})</option>
                  ))}
                </select>
                {errors.patientId && <p className="form-error">{errors.patientId.message}</p>}
              </div>
            )}

            {/* Doctor */}
            <div>
              <label className="form-label">Doctor *</label>
              <select className={`form-select ${errors.doctorId ? 'form-input-error' : ''}`}
                {...register('doctorId', { required: 'Doctor is required' })}>
                <option value="">Select doctor...</option>
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} — {d.specialization} (₹{d.consultationFee})
                  </option>
                ))}
              </select>
              {errors.doctorId && <p className="form-error">{errors.doctorId.message}</p>}
            </div>

            {/* Date */}
            <div>
              <label className="form-label">Appointment Date *</label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                className={`form-input ${errors.date ? 'form-input-error' : ''}`}
                {...register('date', { required: 'Date is required' })}
              />
              {errors.date && <p className="form-error">{errors.date.message}</p>}
            </div>

            {/* Availability Check Result */}
            {(checkingAvail || availability) && (
              <div className={`flex items-start gap-3 p-4 rounded-xl border text-sm ${
                checkingAvail ? 'bg-slate-50 border-slate-200 text-slate-600' :
                availability?.available
                  ? 'bg-green-50 border-green-200 text-green-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                {checkingAvail ? (
                  <><Loader2 size={16} className="animate-spin mt-0.5 flex-shrink-0" /> Checking doctor availability...</>
                ) : availability?.available ? (
                  <><CheckCircle2 size={16} className="mt-0.5 flex-shrink-0 text-green-600" />
                    <div>
                      <p className="font-semibold">Doctor is available!</p>
                      {availability.message && <p className="text-xs mt-0.5">{availability.message}</p>}
                    </div>
                  </>
                ) : (
                  <><AlertCircle size={16} className="mt-0.5 flex-shrink-0 text-red-600" />
                    <div>
                      <p className="font-semibold">Not Available</p>
                      {availability.message && <p className="text-xs mt-0.5">{availability.message}</p>}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Time */}
            <div>
              <label className="form-label">Appointment Time *</label>
              <input
                type="time"
                className={`form-input ${errors.time ? 'form-input-error' : ''}`}
                {...register('time', { required: 'Time is required' })}
              />
              {errors.time && <p className="form-error">{errors.time.message}</p>}
            </div>

            {/* Reason */}
            <div>
              <label className="form-label">Reason for Visit *</label>
              <textarea
                rows={3}
                className={`form-input resize-none ${errors.reason ? 'form-input-error' : ''}`}
                placeholder="Describe your symptoms or reason for visiting..."
                {...register('reason', { required: 'Reason is required', minLength: { value: 5, message: 'Please be more specific' } })}
              />
              {errors.reason && <p className="form-error">{errors.reason.message}</p>}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isSubmitting || (availability && !availability.available)}
                className="btn-primary"
              >
                {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Booking...</> : 'Book Appointment'}
              </button>
              <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>

        {/* Info Note */}
        <p className="text-xs text-slate-400 mt-3 flex items-center gap-1.5">
          <AlertCircle size={12} />
          Availability is checked automatically when you select a doctor and date.
        </p>
      </div>
    </div>
  );
}
