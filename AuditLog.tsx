import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Layout from '../../components/Layout';
import { supabase } from '../../lib/supabase';
import { AuditLog as AuditLogType } from '../../types';

interface LogWithUser extends AuditLogType {
  user: { full_name: string } | null;
}

export default function AuditLog() {
  const [logs, setLogs] = useState<LogWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const LOGS_PER_PAGE = 20;

  useEffect(() => {
    fetchLogs(0);
  }, []);

  async function fetchLogs(pageToFetch: number) {
    setLoading(true);
    setError('');
    try {
      const from = pageToFetch * LOGS_PER_PAGE;
      const to = from + LOGS_PER_PAGE - 1;

      const { data, error } = await supabase
        .from('audit_logs')
        .select('*, user:profiles(full_name)')
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;

      setLogs(prevLogs => pageToFetch === 0 ? (data || []) : [...prevLogs, ...(data || [])]);
      setPage(pageToFetch);
      setHasMore(data?.length === LOGS_PER_PAGE);

    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
            Audit Log
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            Track all significant actions performed in the system.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="p-4 grid grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Filter by action..."
              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
            />
            <input
              type="text"
              placeholder="Filter by user..."
              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
            />
            <input
              type="date"
              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs uppercase text-slate-700 dark:text-slate-400">
                <tr>
                  <th scope="col" className="px-6 py-3">Timestamp</th>
                  <th scope="col" className="px-6 py-3">User</th>
                  <th scope="col" className="px-6 py-3">Action</th>
                  <th scope="col" className="px-6 py-3">Entity</th>
                  <th scope="col" className="px-6 py-3">Details</th>
                </tr>
              </thead>
              <tbody>
                {loading && page === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center p-4">Loading logs...</td>
                  </tr>
                )}
                {error && (
                  <tr>
                    <td colSpan={5} className="text-center p-4 text-red-500">{error}</td>
                  </tr>
                )}
                {!loading && logs.length === 0 && (
                    <tr>
                        <td colSpan={5} className="text-center p-4">No audit logs found.</td>
                    </tr>
                )}
                {logs.map((log) => (
                  <motion.tr
                    key={log.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-slate-200 dark:border-slate-700"
                  >
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {log.user?.full_name || 'System'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      {log.entity_type} {log.entity_id && `(${log.entity_id.substring(0, 8)}...)`}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      <pre className="bg-slate-100 dark:bg-slate-900 p-2 rounded-md">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 text-center">
            {hasMore && (
              <button
                onClick={() => fetchLogs(page + 1)}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-600 disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}