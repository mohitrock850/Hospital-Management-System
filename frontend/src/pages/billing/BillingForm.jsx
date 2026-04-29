import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import PageHeader from '../../components/ui/PageHeader';
import { Loader2, Plus, Trash2 } from 'lucide-react';

const PAYMENT_METHODS = ['cash', 'card', 'upi', 'insurance', 'cheque'];

export default function BillingForm() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [total, setTotal] = useState(0);

  const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      services: [{ description: '', amount: '' }],
      discount: 0,
      paymentMethod: 'cash',
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'services' });
  const services = watch('services');
  const discount = watch('discount') || 0;

  // Live total calculation
  useEffect(() => {
    const subtotal = (services || []).reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    setTotal(Math.max(0, subtotal - Number(discount)));
  }, [services, discount]);

  useEffect(() => {
    api.get('/patients?limit=100').then((res) => setPatients(res.data.data || []));
    api.get('/appointments?limit=100').then((res) => setAppointments(res.data.data || []));
  }, []);

  const onSubmit = async (data) => {
    const payload = {
      patientId: data.patientId,
      appointmentId: data.appointmentId || undefined,
      services: data.services.filter((s) => s.description && s.amount).map((s) => ({
        description: s.description,
        amount: Number(s.amount),
      })),
      discount: Number(data.discount) || 0,
      notes: data.notes,
      paymentMethod: data.paymentMethod,
    };
    try {
      await api.post('/bills', payload);
      toast.success('Bill generated successfully');
      navigate('/billing');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate bill');
    }
  };

  return (
    <div>
      <PageHeader
        title="Generate Bill"
        breadcrumbs={['Home', 'Billing', 'New Bill']}
      />

      <div className="max-w-3xl">
        <div className="card p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Patient & Appointment */}
            <section>
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-4">Bill For</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Patient *</label>
                  <select className={`form-select ${errors.patientId ? 'form-input-error' : ''}`}
                    {...register('patientId', { required: 'Patient is required' })}>
                    <option value="">Select patient...</option>
                    {patients.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                  {errors.patientId && <p className="form-error">{errors.patientId.message}</p>}
                </div>
                <div>
                  <label className="form-label">Linked Appointment</label>
                  <select className="form-select" {...register('appointmentId')}>
                    <option value="">None</option>
                    {appointments.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.patientId?.name || '—'} — {a.date ? new Date(a.date).toLocaleDateString('en-IN') : ''} {a.time}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Services */}
            <section>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
                <h3 className="text-sm font-semibold text-slate-700">Services / Items</h3>
                <button type="button"
                  onClick={() => append({ description: '', amount: '' })}
                  className="btn-secondary text-xs py-1 px-2.5">
                  <Plus size={13} /> Add Item
                </button>
              </div>
              <div className="space-y-3">
                {fields.map((field, i) => (
                  <div key={field.id} className="flex gap-3 items-start">
                    <div className="flex-1">
                      <input
                        className={`form-input ${errors.services?.[i]?.description ? 'form-input-error' : ''}`}
                        placeholder="Service description (e.g., Consultation Fee)"
                        {...register(`services.${i}.description`, { required: 'Description required' })}
                      />
                    </div>
                    <div className="w-36">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">₹</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className={`form-input pl-7 ${errors.services?.[i]?.amount ? 'form-input-error' : ''}`}
                          placeholder="0.00"
                          {...register(`services.${i}.amount`, { required: 'Amount required', min: { value: 0, message: 'Must be positive' } })}
                        />
                      </div>
                    </div>
                    {fields.length > 1 && (
                      <button type="button" onClick={() => remove(i)}
                        className="p-2.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Summary & Payment */}
            <section>
              <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-4">Payment Details</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Discount (₹)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">₹</span>
                    <input type="number" min="0" className="form-input pl-7"
                      {...register('discount', { min: { value: 0, message: 'Cannot be negative' } })} />
                  </div>
                </div>
                <div>
                  <label className="form-label">Payment Method</label>
                  <select className="form-select" {...register('paymentMethod')}>
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m} className="capitalize">{m.charAt(0).toUpperCase() + m.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="form-label">Notes</label>
                  <textarea rows={2} className="form-input resize-none"
                    placeholder="e.g., Insurance applicable"
                    {...register('notes')} />
                </div>
              </div>

              {/* Total Summary Box */}
              <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>₹{(services || []).reduce((sum, s) => sum + (Number(s.amount) || 0), 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Discount</span>
                    <span className="text-red-600">- ₹{Number(discount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base text-blue-900 border-t border-blue-200 pt-2 mt-2">
                    <span>Total Amount</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </section>

            <div className="flex items-center gap-3 pt-2">
              <button type="submit" disabled={isSubmitting} className="btn-primary">
                {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Generating...</> : 'Generate Bill'}
              </button>
              <button type="button" onClick={() => navigate('/billing')} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
