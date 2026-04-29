import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import PageHeader from '../../components/ui/PageHeader';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { Loader2, Plus, Trash2 } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SPECIALIZATIONS = [
  'Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology',
  'General Medicine', 'Neurology', 'Oncology', 'Ophthalmology',
  'Orthopedics', 'Pediatrics', 'Psychiatry', 'Pulmonology',
  'Radiology', 'Surgery', 'Urology',
];

export default function DoctorForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);

  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      schedule: [{ day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'schedule' });

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/doctors/${id}`).then((res) => {
      const d = res.data.data;
      reset({
        name: d.name,
        email: d.email,
        specialization: d.specialization,
        qualification: d.qualification,
        experience: d.experience,
        contact: d.contact,
        consultationFee: d.consultationFee,
        department: d.department,
        schedule: d.schedule?.length ? d.schedule : [{ day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true }],
      });
    }).catch(() => {
      toast.error('Failed to load doctor data');
    }).finally(() => setLoading(false));
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      experience: Number(data.experience),
      consultationFee: Number(data.consultationFee),
      schedule: data.schedule.map((s) => ({ ...s, isAvailable: Boolean(s.isAvailable) })),
    };
    if (isEdit) delete payload.password;

    try {
      if (isEdit) {
        await api.put(`/doctors/${id}`, payload);
        toast.success('Doctor updated successfully');
      } else {
        await api.post('/doctors', payload);
        toast.success('Doctor created successfully');
      }
      navigate('/doctors');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Doctor' : 'Add New Doctor'}
        breadcrumbs={['Home', 'Doctors', isEdit ? 'Edit' : 'New']}
      />

      <div className="card p-6 max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-4">Personal & Professional Details</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Full Name *</label>
                <input className={`form-input ${errors.name ? 'form-input-error' : ''}`}
                  placeholder="Dr. Raj Sharma"
                  {...register('name', { required: 'Name is required' })} />
                {errors.name && <p className="form-error">{errors.name.message}</p>}
              </div>
              <div>
                <label className="form-label">Email Address *</label>
                <input type="email" className={`form-input ${errors.email ? 'form-input-error' : ''}`}
                  placeholder="dr.raj@hospital.com"
                  {...register('email', { required: 'Email is required' })} />
                {errors.email && <p className="form-error">{errors.email.message}</p>}
              </div>
              {!isEdit && (
                <div>
                  <label className="form-label">Password *</label>
                  <input type="password" className={`form-input ${errors.password ? 'form-input-error' : ''}`}
                    placeholder="••••••••"
                    {...register('password', { required: !isEdit && 'Password is required', minLength: { value: 6, message: '6 chars minimum' } })} />
                  {errors.password && <p className="form-error">{errors.password.message}</p>}
                </div>
              )}
              <div>
                <label className="form-label">Specialization *</label>
                <select className={`form-select ${errors.specialization ? 'form-input-error' : ''}`}
                  {...register('specialization', { required: 'Specialization is required' })}>
                  <option value="">Select specialization</option>
                  {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.specialization && <p className="form-error">{errors.specialization.message}</p>}
              </div>
              <div>
                <label className="form-label">Qualification *</label>
                <input className={`form-input ${errors.qualification ? 'form-input-error' : ''}`}
                  placeholder="MBBS, MD"
                  {...register('qualification', { required: 'Qualification is required' })} />
                {errors.qualification && <p className="form-error">{errors.qualification.message}</p>}
              </div>
              <div>
                <label className="form-label">Experience (years)</label>
                <input type="number" min="0" className="form-input" placeholder="10"
                  {...register('experience')} />
              </div>
              <div>
                <label className="form-label">Contact Number</label>
                <input className="form-input" placeholder="9811122233" {...register('contact')} />
              </div>
              <div>
                <label className="form-label">Consultation Fee (₹)</label>
                <input type="number" min="0" className="form-input" placeholder="800"
                  {...register('consultationFee')} />
              </div>
              <div>
                <label className="form-label">Department</label>
                <input className="form-input" placeholder="Heart & Vascular" {...register('department')} />
              </div>
            </div>
          </section>

          {/* Schedule */}
          <section>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <h3 className="text-sm font-semibold text-slate-700">Weekly Schedule</h3>
              <button type="button"
                onClick={() => append({ day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true })}
                className="btn-secondary text-xs py-1 px-2.5">
                <Plus size={13} /> Add Slot
              </button>
            </div>
            <div className="space-y-3">
              {fields.map((field, i) => (
                <div key={field.id} className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <select className="form-select flex-1 min-w-[130px]" {...register(`schedule.${i}.day`)}>
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <input type="time" className="form-input w-32" {...register(`schedule.${i}.startTime`)} />
                  <span className="text-slate-400 text-sm">to</span>
                  <input type="time" className="form-input w-32" {...register(`schedule.${i}.endTime`)} />
                  <label className="flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer">
                    <input type="checkbox" className="rounded" {...register(`schedule.${i}.isAvailable`)} />
                    Available
                  </label>
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(i)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : (isEdit ? 'Update Doctor' : 'Create Doctor')}
            </button>
            <button type="button" onClick={() => navigate('/doctors')} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
