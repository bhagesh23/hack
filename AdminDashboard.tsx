import { motion } from 'framer-motion';
import { Users, Building2, Calendar, Activity, TrendingUp, AlertCircle } from 'lucide-react';
import Layout from '../components/Layout';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { AuditLog } from '../types';
import { Link } from 'react-router-dom';

interface RecentActivity extends AuditLog {
    user: { full_name: string } | null;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    facilities: 0,
    bookings: 0,
    health: 98, // Placeholder
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [users, facilities, bookings, activity] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('facilities').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('bookings').select('id', { count: 'exact', head: true }),
        supabase.from('audit_logs').select('*, user:profiles(full_name)').limit(5).order('created_at', { ascending: false })
      ]);

      setStats({
        users: users.count ?? 0,
        facilities: facilities.count ?? 0,
        bookings: bookings.count ?? 0,
        health: 98,
      });

      setRecentActivity(activity.data as any || []);

    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  }

  const statCards = [
    { label: 'Total Users', value: stats.users, color: 'from-blue-500 to-blue-600', icon: Users },
    { label: 'Active Facilities', value: stats.facilities, color: 'from-emerald-500 to-emerald-600', icon: Building2 },
    { label: 'Total Bookings', value: stats.bookings, color: 'from-purple-500 to-purple-600', icon: Calendar },
    { label: 'System Health', value: `${stats.health}%`, color: 'from-amber-500 to-amber-600', icon: Activity },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
            Admin Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            System-wide analytics and management
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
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
                {/* Change indicator can be added later */}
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

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
              Recent Activity
            </h2>

            <div className="space-y-4">
              {loading && <p>Loading activity...</p>}
              {!loading && recentActivity.length === 0 && <p className="text-slate-500">No recent activity.</p>}
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
                  <div className="flex-1">
                    <div className="text-sm text-slate-800 dark:text-white">
                      <span className="font-medium">{activity.user?.full_name || 'System'}</span> {activity.action}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                      {new Date(activity.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
              System Alerts
            </h2>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-amber-900 dark:text-amber-100">
                    High booking volume detected
                  </div>
                  <div className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    Auditorium A has 15 pending requests for next week
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-blue-900 dark:text-blue-100">
                    Maintenance scheduled
                  </div>
                  <div className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                    Conference Room 5 will be unavailable Oct 20-22
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
            Quick Actions
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            <Link to="/admin/users" className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors text-left">
              <Users className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-2" />
              <div className="font-medium text-slate-800 dark:text-white">Manage Users</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Add, edit, or remove users</div>
            </Link>

            <Link to="/facilities" className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors text-left">
              <Building2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mb-2" />
              <div className="font-medium text-slate-800 dark:text-white">Manage Facilities</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Configure facility settings</div>
            </Link>

            <Link to="/admin/audit" className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors text-left">
              <Activity className="w-8 h-8 text-purple-600 dark:text-purple-400 mb-2" />
              <div className="font-medium text-slate-800 dark:text-white">View Audit Logs</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">System activity history</div>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}