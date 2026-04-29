import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import { Plus, Search, Edit2, Trash2, Calendar, Stethoscope } from 'lucide-react';

const SPECIALIZATIONS = [
  'Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology',
  'General Medicine', 'Neurology', 'Oncology', 'Ophthalmology',
  'Orthopedics', 'Pediatrics', 'Psychiatry', 'Pulmonology',
  'Radiology', 'Surgery', 'Urology',
];

export default function DoctorList() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const LIMIT = 10;

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (search) params.name = search;
      if (specialization) params.specialization = specialization;
      const res = await api.get('/doctors', { params });
      setDoctors(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch {
      toast.error('Failed to fetch doctors');
    } finally {
      setLoading(false);
    }
  }, [page, search, specialization]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Deactivate Dr. ${name}?`)) return;
    try {
      await api.delete(`/doctors/${id}`);
      toast.success('Doctor deactivated');
      fetchDoctors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Deactivate failed');
    }
  };

  const isAdmin = user?.role === 'admin';

  const columns = [
    {
      key: 'name',
      header: 'Doctor',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm flex-shrink-0">
            {row.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{row.name}</p>
            <p className="text-xs text-slate-400">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'specialization',
      header: 'Specialization',
      render: (row) => (
        <span className="inline-flex items-center gap-1 text-sm">
          <Stethoscope size={13} className="text-blue-500" /> {row.specialization}
        </span>
      ),
    },
    { key: 'qualification', header: 'Qualification' },
    { key: 'experience', header: 'Experience', render: (row) => row.experience ? `${row.experience} yrs` : '—' },
    { key: 'consultationFee', header: 'Fee', render: (row) => row.consultationFee ? `₹${row.consultationFee}` : '—' },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => <StatusBadge status={row.isActive !== false ? 'active' : 'inactive'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '130px',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Link
            to={`/doctors/${row._id}/schedule`}
            className="p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-purple-50 transition-colors"
            title="View Schedule"
          >
            <Calendar size={15} />
          </Link>
          {isAdmin && (
            <Link
              to={`/doctors/${row._id}/edit`}
              className="p-1.5 rounded-lg text-slate-500 hover:text-green-600 hover:bg-green-50 transition-colors"
              title="Edit"
            >
              <Edit2 size={15} />
            </Link>
          )}
          {isAdmin && (
            <button
              onClick={() => handleDelete(row._id, row.name)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Deactivate"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Doctors"
        subtitle={`${total} doctors on staff`}
        breadcrumbs={['Home', 'Doctors']}
        actions={
          isAdmin && (
            <Link to="/doctors/new" className="btn-primary">
              <Plus size={16} /> Add Doctor
            </Link>
          )
        }
      />

      {/* Filters */}
      <div className="card mb-4 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="form-input pl-9"
          />
        </div>
        <select
          value={specialization}
          onChange={(e) => { setSpecialization(e.target.value); setPage(1); }}
          className="form-select w-48"
        >
          <option value="">All Specializations</option>
          {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {(search || specialization) && (
          <button onClick={() => { setSearch(''); setSpecialization(''); setPage(1); }} className="btn-secondary text-xs">
            Clear
          </button>
        )}
      </div>

      <div className="card">
        <DataTable
          columns={columns}
          data={doctors}
          loading={loading}
          emptyMessage="No doctors found."
          pagination={{ currentPage: page, totalPages, total }}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
