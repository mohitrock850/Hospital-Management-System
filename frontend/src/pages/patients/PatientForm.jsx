import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import PageHeader from '../../components/ui/PageHeader';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { Loader2, Plus, Trash2 } from 'lucide-react';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export default function PatientForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [allergies, setAllergies] = useState(['']);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/patients/${id}`).then((res) => {
      const p = res.data.data;
      reset({
        name: p.name,
        email: p.email,
        age: p.age,
        gender: p.gender,
        contact: p.contact,
        address: p.address,
        bloodGroup: p.bloodGroup,
        ecName: p.emergencyContact?.name,
        ecRelationship: p.emergencyContact?.relationship,
        ecPhone: p.emergencyContact?.phone,
      });
      if (p.allergies?.length) setAllergies(p.allergies);
    }).catch(() => {
      toast.error('Failed to load patient data');
    }).finally(() => setLoading(false));
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    const payload = {
      name: data.name,
      email: data.email,
      age: Number(data.age),
      gender: data.gender,
      contact: data.contact,
      address: data.address,
      bloodGroup: data.bloodGroup,
      allergies: allergies.filter(Boolean),
      emergencyContact: {
        name: data.ecName,
        relationship: data.ecRelationship,
        phone: data.ecPhone,
      },
    };

    try {
      if (isEdit) {
        await api.put(`/patients/${id}`, payload);
        toast.success('Patient updated successfully');
      } else {
        await api.post('/patients', payload);
        toast.success('Patient created successfully');
      }
      navigate('/patients');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  if (loading) return <LoadingSpinner />;

  const addAllergy = () => setAllergies([...allergies, '']);
  const removeAllergy = (i) => setAllergies(allergies.filter((_, idx) => idx !== i));
  const updateAllergy = (i, val) => {
    const updated = [...allergies];
    updated[i] = val;
    setAllergies(updated);
  };

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Patient' : 'Add New Patient'}
        breadcrumbs={['Home', 'Patients', isEdit ? 'Edit' : 'New']}
      />

      <div className="card p-6 max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-4">
              Personal Information
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Full Name *</label>
                <input className={`form-input ${errors.name ? 'form-input-error' : ''}`}
                  placeholder="John Doe"
                  {...register('name', { required: 'Name is required' })} />
                {errors.name && <p className="form-error">{errors.name.message}</p>}
              </div>
              <div>
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" placeholder="patient@email.com"
                  {...register('email', { pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })} />
                {errors.email && <p className="form-error">{errors.email.message}</p>}
              </div>
              <div>
                <label className="form-label">Age *</label>
                <input type="number" min="0" max="150" className={`form-input ${errors.age ? 'form-input-error' : ''}`}
                  placeholder="30"
                  {...register('age', { required: 'Age is required', min: { value: 0, message: 'Invalid age' } })} />
                {errors.age && <p className="form-error">{errors.age.message}</p>}
              </div>
              <div>
                <label className="form-label">Gender *</label>
                <select className={`form-select ${errors.gender ? 'form-input-error' : ''}`}
                  {...register('gender', { required: 'Gender is required' })}>
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                {errors.gender && <p className="form-error">{errors.gender.message}</p>}
              </div>
              <div>
                <label className="form-label">Contact Number *</label>
                <input className={`form-input ${errors.contact ? 'form-input-error' : ''}`}
                  placeholder="9876543210"
                  {...register('contact', { required: 'Contact is required' })} />
                {errors.contact && <p className="form-error">{errors.contact.message}</p>}
              </div>
              <div>
                <label className="form-label">Blood Group</label>
                <select className="form-select" {...register('bloodGroup')}>
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="form-label">Address</label>
                <textarea rows={2} className="form-input resize-none" placeholder="123, Main Street, City"
                  {...register('address')} />
              </div>
            </div>
          </section>

          {/* Allergies */}
          <section>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <h3 className="text-sm font-semibold text-slate-700">Allergies</h3>
              <button type="button" onClick={addAllergy} className="btn-secondary text-xs py-1 px-2.5">
                <Plus size={13} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {allergies.map((a, i) => (
                <div key={i} className="flex gap-2">
                  <input className="form-input" placeholder="e.g., Penicillin" value={a}
                    onChange={(e) => updateAllergy(i, e.target.value)} />
                  {allergies.length > 1 && (
                    <button type="button" onClick={() => removeAllergy(i)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Emergency Contact */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-4">
              Emergency Contact
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Bob Brown" {...register('ecName')} />
              </div>
              <div>
                <label className="form-label">Relationship</label>
                <input className="form-input" placeholder="Spouse" {...register('ecRelationship')} />
              </div>
              <div>
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="9000011111" {...register('ecPhone')} />
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : (isEdit ? 'Update Patient' : 'Create Patient')}
            </button>
            <button type="button" onClick={() => navigate('/patients')} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
