import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { Clock, CheckCircle2, XCircle, Save, Loader2, Plus, Trash2 } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function DoctorSchedule() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canEdit = ['admin', 'doctor'].includes(user?.role);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docRes, schedRes] = await Promise.all([
          api.get(`/doctors/${id}`),
          api.get(`/doctors/${id}/schedule`),
        ]);
        setDoctor(docRes.data.data);
        const rawSchedule = schedRes.data.data || docRes.data.data?.schedule || [];
        setSchedule(rawSchedule.length ? rawSchedule : [{ day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true }]);
      } catch {
        toast.error('Failed to load schedule');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const updateSlot = (i, field, value) => {
    const updated = [...schedule];
    updated[i] = { ...updated[i], [field]: value };
    setSchedule(updated);
  };

  const addSlot = () => setSchedule([...schedule, { day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true }]);
  const removeSlot = (i) => setSchedule(schedule.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/doctors/${id}/schedule`, { schedule });
      toast.success('Schedule updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update schedule');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  // Group schedule by day for display
  const dayMap = {};
  DAYS.forEach((d) => { dayMap[d] = []; });
  schedule.forEach((slot) => {
    if (dayMap[slot.day]) dayMap[slot.day].push(slot);
  });

  return (
    <div>
      <PageHeader
        title={`Dr. ${doctor?.name || ''} — Schedule`}
        subtitle={doctor?.specialization}
        breadcrumbs={['Home', 'Doctors', 'Schedule']}
        actions={
          canEdit && (
            <div className="flex gap-2">
              <button onClick={addSlot} className="btn-secondary">
                <Plus size={15} /> Add Slot
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : <><Save size={15} /> Save Schedule</>}
              </button>
            </div>
          )
        }
      />

      <div className="grid gap-4">
        {/* Edit View — List of all schedule slots */}
        {canEdit && (
          <div className="card p-6">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Edit Schedule Slots</h2>
            <div className="space-y-3">
              {schedule.map((slot, i) => (
                <div key={i} className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <select
                    value={slot.day}
                    onChange={(e) => updateSlot(i, 'day', e.target.value)}
                    className="form-select flex-1 min-w-[130px]"
                  >
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) => updateSlot(i, 'startTime', e.target.value)}
                    className="form-input w-32"
                  />
                  <span className="text-slate-400 text-sm">to</span>
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) => updateSlot(i, 'endTime', e.target.value)}
                    className="form-input w-32"
                  />
                  <label className="flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={slot.isAvailable}
                      onChange={(e) => updateSlot(i, 'isAvailable', e.target.checked)}
                      className="rounded"
                    />
                    Available
                  </label>
                  {schedule.length > 1 && (
                    <button onClick={() => removeSlot(i)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Visual Week View */}
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Clock size={16} className="text-blue-600" /> Weekly Availability
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-7 gap-3">
            {DAYS.map((day) => {
              const slots = schedule.filter((s) => s.day === day && s.isAvailable);
              const isOff = slots.length === 0;
              return (
                <div key={day} className={`rounded-xl border p-3 ${isOff ? 'border-slate-100 bg-slate-50' : 'border-blue-100 bg-blue-50'}`}>
                  <p className={`text-xs font-semibold mb-2 ${isOff ? 'text-slate-400' : 'text-blue-700'}`}>{day.slice(0, 3).toUpperCase()}</p>
                  {isOff ? (
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <XCircle size={12} /> Off
                    </div>
                  ) : (
                    slots.map((s, i) => (
                      <div key={i} className="flex items-center gap-1 text-xs text-blue-700 mb-1">
                        <CheckCircle2 size={12} className="flex-shrink-0" />
                        {s.startTime} – {s.endTime}
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
