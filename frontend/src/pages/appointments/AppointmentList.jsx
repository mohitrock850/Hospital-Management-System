import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import { Plus, Filter, Loader2 } from 'lucide-react';

const STATUSES = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no-show'];

export default function AppointmentList({ myView = false }) {
  const { user } = useAuth();
  const isAdmin = ['admin', 'receptionist'].includes(user?.role);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusModal, setStatusModal] = useState(null); // { id, currentStatus }
  const LIMIT = 10;

  const { register, handleSubmit, formState: { isSubmitting }, reset } = useForm();

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = myView ? '/appointments/my-appointments' : '/appointments';
      const params = myView ? {} : { page, limit: LIMIT };
      if (statusFilter) params.status = statusFilter;
      if (dateFilter && !myView) params.date = dateFilter;
      const res = await api.get(endpoint, { params });
      const data = res.data;
      setAppointments(data.data || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || (data.data?.length ?? 0));
    } catch {
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, dateFilter, myView]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleUpdateStatus = async (data) => {
    try {
      await api.put(`/appointments/${statusModal.id}/status`, data);
      toast.success('Appointment status updated');
      setStatusModal(null);
      reset();
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  const columns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => <span className="font-medium">{row.patientId?.name || row.patient?.name || '—'}</span>,
    },
    {
      key: 'doctor',
      header: 'Doctor',
      render: (row) => (
        <div>
          <p>{row.doctorId?.name || row.doctor?.name || '—'}</p>
          <p className="text-xs text-slate-400">{row.doctorId?.specialization || row.doctor?.specialization}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (row) => row.date ? new Date(row.date).toLocaleDateString('en-IN') : '—',
    },
    { key: 'time', header: 'Time' },
    { key: 'reason', header: 'Reason', render: (row) => <span className="truncate max-w-[160px] block">{row.reason || '—'}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '130px',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          {isAdmin && row.status !== 'cancelled' && row.status !== 'completed' && (
            <button
              onClick={() => { setStatusModal({ id: row._id, currentStatus: row.status }); reset({ status: row.status }); }}
              className="text-xs px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors font-medium"
            >
              Update
            </button>
          )}
          {(isAdmin || user?.role === 'patient') && row.status === 'scheduled' && (
            <button
              onClick={() => handleCancel(row._id)}
              className="text-xs px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-medium"
            >
              Cancel
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={myView ? 'My Appointments' : 'All Appointments'}
        subtitle={`${total} appointments`}
        breadcrumbs={['Home', myView ? 'My Appointments' : 'Appointments']}
        actions={
          <Link to="/appointments/book" className="btn-primary">
            <Plus size={16} /> Book Appointment
          </Link>
        }
      />

      {/* Filters */}
      <div className="card mb-4 p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-slate-500">
          <Filter size={15} />
          <span className="text-sm font-medium">Filters:</span>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="form-select w-44"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        {isAdmin && (
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
            className="form-input w-40"
          />
        )}
        {(statusFilter || dateFilter) && (
          <button onClick={() => { setStatusFilter(''); setDateFilter(''); setPage(1); }} className="btn-secondary text-xs">
            Clear
          </button>
        )}
      </div>

      <div className="card">
        <DataTable
          columns={columns}
          data={appointments}
          loading={loading}
          emptyMessage="No appointments found."
          pagination={!myView ? { currentPage: page, totalPages, total } : null}
          onPageChange={setPage}
        />
      </div>

      {/* Update Status Modal */}
      <Modal isOpen={!!statusModal} onClose={() => setStatusModal(null)} title="Update Appointment Status">
        <form onSubmit={handleSubmit(handleUpdateStatus)} className="space-y-4">
          <div>
            <label className="form-label">New Status *</label>
            <select className="form-select" {...register('status', { required: true })}>
              {STATUSES.map((s) => (
                <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Notes</label>
            <textarea rows={3} className="form-input resize-none"
              placeholder="Optional notes about this status change..."
              {...register('notes')} />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Updating...</> : 'Update Status'}
            </button>
            <button type="button" onClick={() => setStatusModal(null)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
