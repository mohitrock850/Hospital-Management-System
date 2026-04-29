import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import PageHeader from '../../components/ui/PageHeader';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { Loader2, Plus, Trash2 } from 'lucide-react';

export default function PrescriptionForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [symptoms, setSymptoms] = useState(['']);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
    },
  });

  const { fields: medicineFields, append: appendMedicine, remove: removeMedicine } = useFieldArray({
    control,
    name: 'medicines',
  });

  useEffect(() => {
    const loadInitialData = async () => {
      const [pRes, aRes] = await Promise.allSettled([
        api.get('/patients?limit=100'),
        api.get('/appointments/my-appointments'),
      ]);
      if (pRes.value) setPatients(pRes.value.data.data || []);
      if (aRes.value) setAppointments(aRes.value.data.data || []);
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/prescriptions/${id}`).then((res) => {
      const p = res.data.data;
      reset({
        patientId: p.patientId?._id || p.patientId,
        appointmentId: p.appointmentId?._id || p.appointmentId,
        diagnosis: p.diagnosis,
        medicines: p.medicines?.length ? p.medicines : [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
        labTests: p.labTests?.join(', '),
        notes: p.notes,
        followUpDate: p.followUpDate ? p.followUpDate.split('T')[0] : '',
      });
      if (p.symptoms?.length) setSymptoms(p.symptoms);
    }).catch(() => toast.error('Failed to load prescription')).finally(() => setLoading(false));
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    const payload = {
      patientId: data.patientId,
      appointmentId: data.appointmentId || undefined,
      diagnosis: data.diagnosis,
      symptoms: symptoms.filter(Boolean),
      medicines: data.medicines.filter((m) => m.name),
      labTests: data.labTests ? data.labTests.split(',').map((t) => t.trim()).filter(Boolean) : [],
      notes: data.notes,
      followUpDate: data.followUpDate || undefined,
    };
    try {
      if (isEdit) {
        await api.put(`/prescriptions/${id}`, payload);
        toast.success('Prescription updated');
      } else {
        await api.post('/prescriptions', payload);
        toast.success('Prescription created');
      }
      navigate('/prescriptions/my');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save prescription');
    }
  };

  if (loading) return <LoadingSpinner />;

  const addSymptom = () => setSymptoms([...symptoms, '']);
  const updateSymptom = (i, val) => { const s = [...symptoms]; s[i] = val; setSymptoms(s); };
  const removeSymptom = (i) => setSymptoms(symptoms.filter((_, idx) => idx !== i));

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Prescription' : 'Write Prescription'}
        breadcrumbs={['Home', 'Prescriptions', isEdit ? 'Edit' : 'New']}
      />

      <div className="card p-6 max-w-4xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Patient & Appointment */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-4">Patient Details</h3>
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

          {/* Diagnosis & Symptoms */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-4">Clinical Details</h3>
            <div className="space-y-4">
              <div>
                <label className="form-label">Diagnosis *</label>
                <input className={`form-input ${errors.diagnosis ? 'form-input-error' : ''}`}
                  placeholder="e.g., Hypertension Stage 1"
                  {...register('diagnosis', { required: 'Diagnosis is required' })} />
                {errors.diagnosis && <p className="form-error">{errors.diagnosis.message}</p>}
              </div>

              {/* Symptoms */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="form-label mb-0">Symptoms</label>
                  <button type="button" onClick={addSymptom} className="btn-secondary text-xs py-1 px-2.5">
                    <Plus size={13} /> Add
                  </button>
                </div>
                <div className="space-y-2">
                  {symptoms.map((s, i) => (
                    <div key={i} className="flex gap-2">
                      <input className="form-input" placeholder="e.g., Headache" value={s}
                        onChange={(e) => updateSymptom(i, e.target.value)} />
                      {symptoms.length > 1 && (
                        <button type="button" onClick={() => removeSymptom(i)}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Medicines */}
          <section>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-4">
              <h3 className="text-sm font-semibold text-slate-700">💊 Medicines</h3>
              <button type="button"
                onClick={() => appendMedicine({ name: '', dosage: '', frequency: '', duration: '', instructions: '' })}
                className="btn-secondary text-xs py-1 px-2.5">
                <Plus size={13} /> Add Medicine
              </button>
            </div>
            <div className="space-y-4">
              {medicineFields.map((field, i) => (
                <div key={field.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-slate-500">Medicine #{i + 1}</p>
                    {medicineFields.length > 1 && (
                      <button type="button" onClick={() => removeMedicine(i)}
                        className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div>
                      <label className="form-label text-xs">Name *</label>
                      <input className={`form-input text-sm ${errors.medicines?.[i]?.name ? 'form-input-error' : ''}`}
                        placeholder="Amlodipine"
                        {...register(`medicines.${i}.name`, { required: 'Required' })} />
                    </div>
                    <div>
                      <label className="form-label text-xs">Dosage</label>
                      <input className="form-input text-sm" placeholder="5mg" {...register(`medicines.${i}.dosage`)} />
                    </div>
                    <div>
                      <label className="form-label text-xs">Frequency</label>
                      <input className="form-input text-sm" placeholder="Once a day" {...register(`medicines.${i}.frequency`)} />
                    </div>
                    <div>
                      <label className="form-label text-xs">Duration</label>
                      <input className="form-input text-sm" placeholder="30 days" {...register(`medicines.${i}.duration`)} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="form-label text-xs">Instructions</label>
                      <input className="form-input text-sm" placeholder="Take in the morning after food" {...register(`medicines.${i}.instructions`)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Lab Tests, Notes, Follow-up */}
          <section>
            <h3 className="text-sm font-semibold text-slate-700 border-b border-slate-100 pb-2 mb-4">Additional Information</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Lab Tests (comma-separated)</label>
                <input className="form-input" placeholder="ECG, Blood Pressure Monitoring"
                  {...register('labTests')} />
              </div>
              <div>
                <label className="form-label">Follow-up Date</label>
                <input type="date" className="form-input" {...register('followUpDate')} />
              </div>
              <div className="sm:col-span-2">
                <label className="form-label">Doctor's Notes</label>
                <textarea rows={3} className="form-input resize-none"
                  placeholder="Additional notes for the patient..."
                  {...register('notes')} />
              </div>
            </div>
          </section>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : (isEdit ? 'Update Prescription' : 'Create Prescription')}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
