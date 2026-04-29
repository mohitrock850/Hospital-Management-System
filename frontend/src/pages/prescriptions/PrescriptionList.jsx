import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import { Plus, Pill, CalendarDays, Eye } from 'lucide-react';
import Modal from '../../components/ui/Modal';

function PrescriptionDetailModal({ prescription: p, onClose }) {
  if (!p) return null;
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Patient</p>
          <p className="font-semibold">{p.patientId?.name || '—'}</p>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Doctor</p>
          <p className="font-semibold">{p.doctorId?.name || '—'}</p>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Diagnosis</p>
          <p className="font-semibold">{p.diagnosis || '—'}</p>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Follow-up</p>
          <p className="font-semibold">
            {p.followUpDate ? new Date(p.followUpDate).toLocaleDateString('en-IN') : 'None'}
          </p>
        </div>
      </div>

      {p.symptoms?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Symptoms</p>
          <div className="flex flex-wrap gap-2">
            {p.symptoms.map((s, i) => (
              <span key={i} className="px-2.5 py-1 bg-orange-50 text-orange-700 text-xs font-medium rounded-full border border-orange-200">{s}</span>
            ))}
          </div>
        </div>
      )}

      {p.medicines?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Medicines</p>
          <div className="space-y-2">
            {p.medicines.map((m, i) => (
              <div key={i} className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex items-center gap-2 mb-1">
                  <Pill size={14} className="text-blue-600" />
                  <span className="font-semibold text-sm text-blue-900">{m.name} {m.dosage && `(${m.dosage})`}</span>
                </div>
                <p className="text-xs text-blue-700">{m.frequency} · {m.duration}</p>
                {m.instructions && <p className="text-xs text-slate-500 mt-0.5">{m.instructions}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {p.labTests?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Lab Tests</p>
          <div className="flex flex-wrap gap-2">
            {p.labTests.map((t, i) => (
              <span key={i} className="px-2.5 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded-full border border-purple-200">{t}</span>
            ))}
          </div>
        </div>
      )}

      {p.notes && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Notes</p>
          <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">{p.notes}</p>
        </div>
      )}
    </div>
  );
}

export default function PrescriptionList({ myView = false, patientId }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isDoctor = user?.role === 'doctor';
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewModal, setViewModal] = useState(null);
  const LIMIT = 10;

  const fetchPrescriptions = useCallback(async () => {
    setLoading(true);
    try {
      let endpoint, params = { page, limit: LIMIT };
      if (patientId) {
        endpoint = `/prescriptions/patient/${patientId}`;
        params = {};
      } else if (myView) {
        endpoint = '/prescriptions/my-prescriptions';
        params = {};
      } else {
        endpoint = '/prescriptions';
      }
      const res = await api.get(endpoint, { params });
      setPrescriptions(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
    } catch {
      toast.error('Failed to fetch prescriptions');
    } finally {
      setLoading(false);
    }
  }, [page, myView, patientId]);

  useEffect(() => { fetchPrescriptions(); }, [fetchPrescriptions]);

  const columns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => row.patientId?.name || '—',
    },
    {
      key: 'doctor',
      header: 'Doctor',
      render: (row) => (
        <div>
          <p>{row.doctorId?.name || '—'}</p>
          <p className="text-xs text-slate-400">{row.doctorId?.specialization}</p>
        </div>
      ),
    },
    { key: 'diagnosis', header: 'Diagnosis' },
    {
      key: 'medicines',
      header: 'Medicines',
      render: (row) => (
        <span className="flex items-center gap-1 text-sm">
          <Pill size={13} className="text-blue-500" />
          {row.medicines?.length || 0} prescribed
        </span>
      ),
    },
    {
      key: 'followUpDate',
      header: 'Follow-up',
      render: (row) => row.followUpDate ? (
        <span className="flex items-center gap-1 text-xs text-slate-600">
          <CalendarDays size={12} />
          {new Date(row.followUpDate).toLocaleDateString('en-IN')}
        </span>
      ) : '—',
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString('en-IN') : '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '110px',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setViewModal(row)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="View">
            <Eye size={15} />
          </button>
          {isDoctor && (
            <Link to={`/prescriptions/${row._id}/edit`}
              className="text-xs px-2.5 py-1 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition-colors font-medium">
              Edit
            </Link>
          )}
        </div>
      ),
    },
  ];

  const title = patientId ? "Patient's Prescriptions" : myView ? 'My Prescriptions' : 'All Prescriptions';

  return (
    <div>
      {!patientId && (
        <PageHeader
          title={title}
          breadcrumbs={['Home', title]}
          actions={
            isDoctor && (
              <Link to="/prescriptions/new" className="btn-primary">
                <Plus size={16} /> Write Prescription
              </Link>
            )
          }
        />
      )}

      <div className={patientId ? '' : 'card'}>
        <DataTable
          columns={columns}
          data={prescriptions}
          loading={loading}
          emptyMessage="No prescriptions found."
          pagination={!myView && !patientId ? { currentPage: page, totalPages } : null}
          onPageChange={setPage}
        />
      </div>

      <Modal isOpen={!!viewModal} onClose={() => setViewModal(null)} title="Prescription Details" size="lg">
        <PrescriptionDetailModal prescription={viewModal} onClose={() => setViewModal(null)} />
      </Modal>
    </div>
  );
}
