import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Users, Calendar, TrendingUp } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Booking, Profile } from '../types';

interface BookingWithUser extends Booking {
  user: Profile;
}

export default function HODDashboard() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState<BookingWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile?.department) {
      fetchRequests();
    }
  }, [profile]);

  async function fetchRequests() {
    if (!profile?.department) return;
    setLoading(true);
    setError('');

    try {
      // This is a bit tricky. We need to get bookings from users in the same department.
      // A database function would be best here. As a fallback, we can fetch users
      // in the department first, then fetch their bookings.

      // Step 1: Get all users in the HOD's department
      const { data: usersInDept, error: usersError } = await supabase
        .from('profiles')
        .select('id')
        .eq('department', profile.department);

      if (usersError) throw usersError;

      const userIds = usersInDept.map(u => u.id);

      // Step 2: Get bookings from those users
      const { data, error: bookingsError } = await supabase
        .from('bookings')
        .select('*, user:profiles(*), facility:facilities(*)')
        .in('user_id', userIds)
        .order('created_at', { ascending: false });

      if (bookingsError) throw bookingsError;

      setRequests(data as BookingWithUser[] || []);
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching HOD data:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleApproval = async (bookingId: string, newStatus: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus, hod_approval: newStatus === 'approved' })
        .eq('id', bookingId);

      if (error) throw error;

      // Refresh data
      fetchRequests();
    } catch (error) {
      console.error('Error updating booking status:', error);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');

  const stats = {
    pending: pendingRequests.length,
    approvedToday: requests.filter(r => r.status === 'approved' && new Date(r.updated_at).toDateString() === new Date().toDateString()).length,
    active: requests.filter(r => r.status === 'approved' && new Date(r.end_time) > new Date()).length,
    // Utilization rate is complex, needs more data. Placeholder for now.
    utilization: 78,
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
            HOD Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            {profile?.department || 'Department'} Management
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {[
            { label: 'Pending Approvals', value: stats.pending, color: 'from-amber-500 to-amber-600', icon: Clock },
            { label: 'Approved Today', value: stats.approvedToday, color: 'from-emerald-500 to-emerald-600', icon: CheckCircle },
            { label: 'Active Bookings', value: stats.active, color: 'from-blue-500 to-blue-600', icon: Calendar },
            { label: 'Utilization Rate', value: `${stats.utilization}%`, color: 'from-purple-500 to-purple-600', icon: TrendingUp },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-3xl font-bold text-slate-800 dark:text-white mb-1">
                {loading ? '...' : stat.value}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">
              Pending Approval Requests
            </h2>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              {loading ? '...' : `${pendingRequests.length} requests`}
            </div>
          </div>

          <div className="space-y-4">
            {loading && <p>Loading requests...</p>}
            {error && <p className="text-red-500">{error}</p>}
            {!loading && pendingRequests.length === 0 && <p className="text-slate-500">No pending requests.</p>}
            {pendingRequests.map((request) => (
              <div
                key={request.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span className="font-medium text-slate-800 dark:text-white">
                        {request.user?.full_name || 'Student'}
                      </span>
                    </div>
                    <div className="text-lg font-semibold text-slate-800 dark:text-white">
                      {request.facility?.name || 'Facility'}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">
                      {new Date(request.start_time).toLocaleString()} - {new Date(request.end_time).toLocaleTimeString()}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Purpose: {request.purpose}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleApproval(request.id, 'approved')}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleApproval(request.id, 'rejected')}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                  <button className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}