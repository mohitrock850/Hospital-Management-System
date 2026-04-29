import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/ui/PageHeader';
import DataTable from '../../components/ui/DataTable';
import { Plus, Search, Eye, Edit2, Trash2 } from 'lucide-react';

export default function PatientList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const LIMIT = 10;

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (search) params.name = search;
      if (bloodGroup) params.bloodGroup = bloodGroup;
      const res = await api.get('/patients', { params });
      const data = res.data;
      setPatients(data.data || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch {
      toast.error('Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  }, [page, search, bloodGroup]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete patient "${name}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/patients/${id}`);
      toast.success('Patient deleted');
      fetchPatients();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPatients();
  };

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const canEdit = ['admin', 'receptionist'].includes(user?.role);

  const columns = [
    {
      key: 'name',
      header: 'Patient',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-400">{row.email}</p>
        </div>
      ),
    },
    { key: 'age', header: 'Age', render: (row) => row.age ? `${row.age} yrs` : '—' },
    { key: 'gender', header: 'Gender', render: (row) => <span className="capitalize">{row.gender || '—'}</span> },
    { key: 'bloodGroup', header: 'Blood Group' },
    {
      key: 'contact',
      header: 'Contact',
      render: (row) => row.contact || '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '140px',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Link to={`/patients/${row._id}`} className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="View">
            <Eye size={15} />
          </Link>
          {canEdit && (
            <Link to={`/patients/${row._id}/edit`} className="p-1.5 rounded-lg text-slate-500 hover:text-green-600 hover:bg-green-50 transition-colors" title="Edit">
              <Edit2 size={15} />
            </Link>
          )}
          {user?.role === 'admin' && (
            <button onClick={() => handleDelete(row._id, row.name)} className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors" title="Delete">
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
        title="Patients"
        subtitle={`${total} registered patients`}
        breadcrumbs={['Home', 'Patients']}
        actions={
          canEdit && (
            <Link to="/patients/new" className="btn-primary">
              <Plus size={16} /> Add Patient
            </Link>
          )
        }
      />

      {/* Search & Filters */}
      <div className="card mb-4 p-4 flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-9"
            />
          </div>
          <button type="submit" className="btn-primary px-3">Search</button>
        </form>

        <select
          value={bloodGroup}
          onChange={(e) => { setBloodGroup(e.target.value); setPage(1); }}
          className="form-select w-36"
        >
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
        </select>

        {(search || bloodGroup) && (
          <button
            onClick={() => { setSearch(''); setBloodGroup(''); setPage(1); }}
            className="btn-secondary text-xs"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card">
        <DataTable
          columns={columns}
          data={patients}
          loading={loading}
          emptyMessage="No patients found. Add your first patient to get started."
          pagination={{ currentPage: page, totalPages, total }}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
