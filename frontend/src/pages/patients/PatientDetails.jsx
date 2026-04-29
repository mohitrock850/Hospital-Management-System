import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
  Edit2, Plus, Phone, Mail, MapPin, Droplets, AlertTriangle,
  User, ClipboardList, CalendarDays, Loader2,
} from 'lucide-react';

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-2.5 border-b border-slate-50 last:border-0">
      <span className="text-xs font-medium text-slate-400 uppercase tracking-wide w-36 flex-shrink-0">{label}</span>
      <span className="text-sm text-slate-800">{value}</span>
    </div>
  );
}

export default function PatientDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [historyModal, setHistoryModal] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const fetchPatient = () => {
    setLoading(true);
    api.get(`/patients/${id}`)
      .then((res) => setPatient(res.data.data))
      .catch(() => toast.error('Failed to load patient'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPatient(); }, [id]);

  const onAddHistory = async (data) => {
    try {
      await api.post(`/patients/${id}/medical-history`, data);
      toast.success('Medical history added');
      setHistoryModal(false);
      reset();
      fetchPatient();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add history');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!patient) return <div className="text-center py-20 text-slate-500">Patient not found.</div>;

  const canEdit = ['admin', 'receptionist'].includes(user?.role);
  const canAddHistory = ['admin', 'doctor', 'receptionist'].includes(user?.role);

  return (
    <div>
      <PageHeader
        title={patient.name}
        subtitle="Patient Details"
        breadcrumbs={['Home', 'Patients', patient.name]}
        actions={
          <div className="flex gap-2">
            {canEdit && (
              <Link to={`/patients/${id}/edit`} className="btn-secondary">
                <Edit2 size={15} /> Edit
              </Link>
            )}
            {canAddHistory && (
              <button onClick={() => setHistoryModal(true)} className="btn-primary">
                <Plus size={15} /> Add History
              </button>
            )}
          </div>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Identity Card */}
          <div className="card p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                {patient.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="font-bold text-slate-900">{patient.name}</h2>
                <p className="text-xs text-slate-500 capitalize">{patient.gender} · {patient.age} years</p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              {patient.email && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail size={14} className="text-slate-400 flex-shrink-0" /> {patient.email}
                </div>
              )}
              {patient.contact && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone size={14} className="text-slate-400 flex-shrink-0" /> {patient.contact}
                </div>
              )}
              {patient.address && (
                <div className="flex items-start gap-2 text-slate-600">
                  <MapPin size={14} className="text-slate-400 flex-shrink-0 mt-0.5" /> {patient.address}
                </div>
              )}
              {patient.bloodGroup && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Droplets size={14} className="text-red-400 flex-shrink-0" />
                  <span className="font-semibold text-red-600">{patient.bloodGroup}</span>
                </div>
              )}
            </div>
          </div>

          {/* Allergies */}
          {patient.allergies?.length > 0 && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
                <AlertTriangle size={15} className="text-orange-500" /> Allergies
              </h3>
              <div className="flex flex-wrap gap-2">
                {patient.allergies.map((a, i) => (
                  <span key={i} className="px-2.5 py-1 bg-orange-50 text-orange-700 text-xs font-medium rounded-full border border-orange-200">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Emergency Contact */}
          {patient.emergencyContact?.name && (
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
                <User size={15} className="text-blue-500" /> Emergency Contact
              </h3>
              <InfoRow label="Name" value={patient.emergencyContact.name} />
              <InfoRow label="Relationship" value={patient.emergencyContact.relationship} />
              <InfoRow label="Phone" value={patient.emergencyContact.phone} />
            </div>
          )}
        </div>

        {/* Right Column — Medical History */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
              <ClipboardList size={18} className="text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">Medical History</h2>
              <span className="ml-auto text-xs text-slate-400">{patient.medicalHistory?.length || 0} records</span>
            </div>

            {!patient.medicalHistory?.length ? (
              <div className="py-16 text-center text-slate-400 text-sm">
                No medical history recorded yet.
                {canAddHistory && (
                  <button onClick={() => setHistoryModal(true)} className="block mx-auto mt-3 btn-primary text-xs">
                    Add First Record
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {patient.medicalHistory.map((item, i) => (
                  <div key={i} className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{item.condition}</p>
                        {item.notes && <p className="text-sm text-slate-500 mt-1">{item.notes}</p>}
                      </div>
                      {item.diagnosedOn && (
                        <div className="flex items-center gap-1 text-xs text-slate-400 flex-shrink-0">
                          <CalendarDays size={12} />
                          {new Date(item.diagnosedOn).toLocaleDateString('en-IN')}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Medical History Modal */}
      <Modal isOpen={historyModal} onClose={() => setHistoryModal(false)} title="Add Medical History">
        <form onSubmit={handleSubmit(onAddHistory)} className="space-y-4">
          <div>
            <label className="form-label">Condition / Diagnosis *</label>
            <input className={`form-input ${errors.condition ? 'form-input-error' : ''}`}
              placeholder="e.g., Hypertension"
              {...register('condition', { required: 'Condition is required' })} />
            {errors.condition && <p className="form-error">{errors.condition.message}</p>}
          </div>
          <div>
            <label className="form-label">Diagnosed On</label>
            <input type="date" className="form-input" {...register('diagnosedOn')} />
          </div>
          <div>
            <label className="form-label">Notes</label>
            <textarea rows={3} className="form-input resize-none"
              placeholder="Additional notes about the condition..."
              {...register('notes')} />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Adding...</> : 'Add Record'}
            </button>
            <button type="button" onClick={() => setHistoryModal(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
