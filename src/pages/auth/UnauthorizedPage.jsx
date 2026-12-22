import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../../components/common/UI';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME } from '../../utils/constants';

export default function UnauthorizedPage() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <div className="p-4 rounded-2xl bg-rose-100 text-rose-600 mb-4">
        <ShieldAlert className="h-10 w-10" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
      <p className="text-sm text-slate-500 mt-2 max-w-md">
        You do not have permission to view this page with your current role.
      </p>
      <Link to={ROLE_HOME[user?.role] || '/login'} className="mt-6">
        <Button>Go Back to Dashboard</Button>
      </Link>
    </div>
  );
}
