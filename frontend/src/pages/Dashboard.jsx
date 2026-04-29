import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatCard from '../components/dashboard/StatCard';
import {
  Users, Stethoscope, Calendar, CreditCard,
  FileText, ArrowRight, Activity,
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    patients: null, doctors: null, appointments: null,
    bills: null, prescriptions: null,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const fetchIf = (cond, fn) => (cond ? fn() : Promise.resolve(null));

        const isAdmin = ['admin', 'receptionist'].includes(user?.role);
        const isDoctor = user?.role === 'doctor';
        const isPatient = user?.role === 'patient';

        const [patients, doctors, appts, bills, prescriptions, myAppts] = await Promise.allSettled([
          fetchIf(isAdmin, () => api.get('/patients?limit=1')),
          fetchIf(isAdmin, () => api.get('/doctors?limit=1')),
          fetchIf(isAdmin, () => api.get('/appointments?limit=5')),
          fetchIf(isAdmin, () => api.get('/bills?limit=1')),
          fetchIf(isAdmin || isDoctor, () => api.get(isAdmin ? '/prescriptions?limit=1' : '/prescriptions/my-prescriptions')),
          fetchIf(isDoctor || isPatient, () => api.get('/appointments/my-appointments')),
        ]);

        setStats({
          patients:      patients.value?.data?.total ?? patients.value?.data?.data?.length,
          doctors:       doctors.value?.data?.total ?? doctors.value?.data?.data?.length,
          appointments:  appts.value?.data?.total ?? appts.value?.data?.data?.length,
          bills:         bills.value?.data?.total ?? bills.value?.data?.data?.length,
          prescriptions: prescriptions.value?.data?.total ?? prescriptions.value?.data?.data?.length,
        });

        if (isAdmin && appts.value?.data?.data) {
          setRecentAppointments(appts.value.data.data.slice(0, 5));
        } else if ((isDoctor || isPatient) && myAppts.value?.data?.data) {
          setRecentAppointments(myAppts.value.data.data.slice(0, 5));
        }
      } catch (_) {
        // Silently handle — dashboard is best-effort
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const isAdmin = ['admin', 'receptionist'].includes(user?.role);

  return (
    <div>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 mb-6 text-white flex items-center justify-between">
        <div>
          <p className="text-blue-100 text-sm font-medium">Good day,</p>
          <h1 className="text-2xl font-bold mt-0.5">{user?.name}</h1>
          <p className="text-blue-200 text-sm mt-1 capitalize">
            {user?.role} — {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="hidden sm:flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl">
          <Activity size={32} className="text-white" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {isAdmin && (
          <>
            <StatCard title="Total Patients"      value={loading ? '…' : stats.patients}      icon={Users}       color="blue"   />
            <StatCard title="Total Doctors"       value={loading ? '…' : stats.doctors}       icon={Stethoscope} color="green"  />
            <StatCard title="Appointments"        value={loading ? '…' : stats.appointments}  icon={Calendar}    color="purple" />
            <StatCard title="Prescriptions"       value={loading ? '…' : stats.prescriptions} icon={FileText}    color="orange" />
          </>
        )}
        {user?.role === 'doctor' && (
          <>
            <StatCard title="My Prescriptions"  value={loading ? '…' : stats.prescriptions} icon={FileText}  color="blue"   />
            <StatCard title="My Appointments"   value={loading ? '…' : recentAppointments.length} icon={Calendar} color="green"  />
          </>
        )}
        {user?.role === 'patient' && (
          <>
            <StatCard title="My Appointments"   value={loading ? '…' : recentAppointments.length} icon={Calendar} color="blue"  />
          </>
        )}
      </div>

      {/* Recent Appointments Table */}
      {recentAppointments.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">Recent Appointments</h2>
            <Link
              to={isAdmin ? '/appointments' : '/appointments/my'}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="table-th">Patient</th>
                  <th className="table-th">Doctor</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Time</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appt) => (
                  <tr key={appt._id} className="hover:bg-slate-50/50">
                    <td className="table-td font-medium">{appt.patientId?.name || appt.patient?.name || '—'}</td>
                    <td className="table-td text-slate-500">{appt.doctorId?.name || appt.doctor?.name || '—'}</td>
                    <td className="table-td">{appt.date ? new Date(appt.date).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="table-td">{appt.time || '—'}</td>
                    <td className="table-td">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border
                        ${appt.status === 'completed' ? 'bg-slate-100 text-slate-600 border-slate-200' :
                          appt.status === 'cancelled' ? 'bg-red-50 text-red-600 border-red-200' :
                          appt.status === 'confirmed' ? 'bg-green-50 text-green-600 border-green-200' :
                          'bg-blue-50 text-blue-600 border-blue-200'}`}>
                        {appt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-6">
        <h2 className="text-base font-semibold text-slate-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {isAdmin && (
            <>
              <Link to="/patients/new"      className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors"><Users size={18} className="text-blue-600" /></div>
                <span className="text-sm font-medium text-slate-700">Add Patient</span>
              </Link>
              <Link to="/doctors/new"       className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors"><Stethoscope size={18} className="text-green-600" /></div>
                <span className="text-sm font-medium text-slate-700">Add Doctor</span>
              </Link>
              <Link to="/appointments/book" className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-purple-50 rounded-xl flex items-center justify-center group-hover:bg-purple-100 transition-colors"><Calendar size={18} className="text-purple-600" /></div>
                <span className="text-sm font-medium text-slate-700">Book Appointment</span>
              </Link>
              <Link to="/billing/new"       className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center group-hover:bg-orange-100 transition-colors"><CreditCard size={18} className="text-orange-600" /></div>
                <span className="text-sm font-medium text-slate-700">Generate Bill</span>
              </Link>
            </>
          )}
          {user?.role === 'doctor' && (
            <>
              <Link to="/prescriptions/new" className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors"><FileText size={18} className="text-blue-600" /></div>
                <span className="text-sm font-medium text-slate-700">Write Prescription</span>
              </Link>
              <Link to="/appointments/my"   className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors"><Calendar size={18} className="text-green-600" /></div>
                <span className="text-sm font-medium text-slate-700">My Appointments</span>
              </Link>
            </>
          )}
          {user?.role === 'patient' && (
            <>
              <Link to="/appointments/book" className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors"><Calendar size={18} className="text-blue-600" /></div>
                <span className="text-sm font-medium text-slate-700">Book Appointment</span>
              </Link>
              <Link to="/prescriptions/my"  className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-purple-50 rounded-xl flex items-center justify-center group-hover:bg-purple-100 transition-colors"><FileText size={18} className="text-purple-600" /></div>
                <span className="text-sm font-medium text-slate-700">My Prescriptions</span>
              </Link>
              <Link to="/billing/my"        className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3 group">
                <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors"><CreditCard size={18} className="text-green-600" /></div>
                <span className="text-sm font-medium text-slate-700">My Bills</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
