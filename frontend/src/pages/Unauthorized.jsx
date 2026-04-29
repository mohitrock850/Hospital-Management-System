import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';

export default function Unauthorized() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
      <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center">
        <ShieldOff size={32} className="text-red-500" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
      <p className="text-slate-500 max-w-sm text-sm">
        You don't have permission to view this page. Please contact your administrator.
      </p>
      <Link to="/dashboard" className="btn-primary mt-2">
        Return to Dashboard
      </Link>
    </div>
  );
}
