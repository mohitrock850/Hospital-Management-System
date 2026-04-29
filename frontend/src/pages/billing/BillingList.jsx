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
import { Plus, CreditCard, Eye, Loader2, Trash2 } from 'lucide-react';

function BillDetailModal({ bill: b }) {
  if (!b) return null;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Patient</p>
          <p className="font-semibold">{b.patientId?.name || '—'}</p>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Status</p>
          <StatusBadge status={b.status} />
        </div>
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Total Amount</p>
          <p className="font-bold text-green-700">₹{b.totalAmount?.toFixed(2) || '0.00'}</p>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Paid Amount</p>
          <p className="font-bold">₹{b.paidAmount?.toFixed(2) || '0.00'}</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Services</p>
        <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg overflow-hidden">
          {b.services?.map((s, i) => (
            <div key={i} className="flex justify-between px-3 py-2 text-sm">
              <span className="text-slate-700">{s.description}</span>
              <span className="font-medium">₹{s.amount?.toFixed(2)}</span>
            </div>
          ))}
          {b.discount > 0 && (
            <div className="flex justify-between px-3 py-2 text-sm bg-red-50">
              <span className="text-red-600">Discount</span>
              <span className="font-medium text-red-600">- ₹{b.discount?.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between px-3 py-2.5 text-sm font-bold bg-slate-50">
            <span>Total</span>
            <span>₹{b.totalAmount?.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {b.notes && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Notes</p>
          <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">{b.notes}</p>
        </div>
      )}
    </div>
  );
}

const PAYMENT_METHODS = ['cash', 'card', 'upi', 'insurance', 'cheque'];

export default function BillingList({ myView = false, patientId }) {
  const { user } = useAuth();
  const isAdmin = ['admin', 'receptionist'].includes(user?.role);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [viewModal, setViewModal] = useState(null);
  const [paymentModal, setPaymentModal] = useState(null);
  const LIMIT = 10;

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  const fetchBills = useCallback(async () => {
    setLoading(true);
    try {
      let endpoint, params = { page, limit: LIMIT };
      if (patientId) { endpoint = `/bills/patient/${patientId}`; params = {}; }
      else if (myView) { endpoint = '/bills/my-bills'; params = {}; }
      else { endpoint = '/bills'; if (statusFilter) params.status = statusFilter; }

      const res = await api.get(endpoint, { params });
      setBills(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
    } catch {
      toast.error('Failed to fetch bills');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, myView, patientId]);

  useEffect(() => { fetchBills(); }, [fetchBills]);

  const handleDeleteBill = async (id) => {
    if (!window.confirm('Delete this bill? This cannot be undone.')) return;
    try {
      await api.delete(`/bills/${id}`);
      toast.success('Bill deleted');
      fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handlePayment = async (data) => {
    try {
      await api.put(`/bills/${paymentModal}/payment`, {
        paidAmount: Number(data.paidAmount),
        paymentMethod: data.paymentMethod,
      });
      toast.success('Payment recorded');
      setPaymentModal(null);
      reset();
      fetchBills();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    }
  };

  const columns = [
    {
      key: 'patient',
      header: 'Patient',
      render: (row) => <span className="font-medium">{row.patientId?.name || '—'}</span>,
    },
    {
      key: 'services',
      header: 'Services',
      render: (row) => `${row.services?.length || 0} item(s)`,
    },
    {
      key: 'totalAmount',
      header: 'Total',
      render: (row) => <span className="font-semibold">₹{row.totalAmount?.toFixed(2) || '0.00'}</span>,
    },
    {
      key: 'paidAmount',
      header: 'Paid',
      render: (row) => <span>₹{row.paidAmount?.toFixed(2) || '0.00'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString('en-IN') : '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '150px',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setViewModal(row)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="View">
            <Eye size={15} />
          </button>
          {isAdmin && row.status !== 'paid' && (
            <button onClick={() => { setPaymentModal(row._id); reset({ paidAmount: row.totalAmount - (row.paidAmount || 0), paymentMethod: 'cash' }); }}
              className="p-1.5 rounded-lg text-slate-500 hover:text-green-600 hover:bg-green-50 transition-colors" title="Record Payment">
              <CreditCard size={15} />
            </button>
          )}
          {user?.role === 'admin' && (
            <button onClick={() => handleDeleteBill(row._id)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  const title = patientId ? "Patient's Bills" : myView ? 'My Bills' : 'All Bills';

  return (
    <div>
      {!patientId && (
        <PageHeader
          title={title}
          breadcrumbs={['Home', title]}
          actions={
            isAdmin && (
              <Link to="/billing/new" className="btn-primary">
                <Plus size={16} /> Generate Bill
              </Link>
            )
          }
        />
      )}

      {/* Status filter (admin only) */}
      {isAdmin && !patientId && (
        <div className="card mb-4 p-4 flex flex-wrap items-center gap-3">
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="form-select w-44">
            <option value="">All Statuses</option>
            {['pending', 'partial', 'paid'].map((s) => (
              <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
          {statusFilter && (
            <button onClick={() => { setStatusFilter(''); setPage(1); }} className="btn-secondary text-xs">Clear</button>
          )}
        </div>
      )}

      <div className={patientId ? '' : 'card'}>
        <DataTable
          columns={columns}
          data={bills}
          loading={loading}
          emptyMessage="No bills found."
          pagination={!myView && !patientId ? { currentPage: page, totalPages } : null}
          onPageChange={setPage}
        />
      </div>

      {/* View Bill Modal */}
      <Modal isOpen={!!viewModal} onClose={() => setViewModal(null)} title="Bill Details" size="md">
        <BillDetailModal bill={viewModal} />
      </Modal>

      {/* Record Payment Modal */}
      <Modal isOpen={!!paymentModal} onClose={() => { setPaymentModal(null); reset(); }} title="Record Payment">
        <form onSubmit={handleSubmit(handlePayment)} className="space-y-4">
          <div>
            <label className="form-label">Amount Paid (₹) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
              <input type="number" min="0" step="0.01" className="form-input pl-7"
                {...register('paidAmount', { required: 'Amount is required', min: { value: 0.01, message: 'Must be positive' } })} />
            </div>
          </div>
          <div>
            <label className="form-label">Payment Method *</label>
            <select className="form-select" {...register('paymentMethod', { required: true })}>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m} className="capitalize">{m.charAt(0).toUpperCase() + m.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? <><Loader2 size={15} className="animate-spin" /> Recording...</> : 'Record Payment'}
            </button>
            <button type="button" onClick={() => { setPaymentModal(null); reset(); }} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
