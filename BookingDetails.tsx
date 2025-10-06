import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, Users, CheckCircle, XCircle, Loader, ArrowLeft } from 'lucide-react';
import Layout from '../components/Layout';
import FacilityViewer3D from '../components/FacilityViewer3D';
import { supabase } from '../lib/supabase';
import { Booking, Profile, Facility } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface FullBooking extends Booking {
  facility: Facility;
  user: Profile;
}

export default function BookingDetails() {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<FullBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchBookingDetails();
    }
  }, [id]);

  async function fetchBookingDetails() {
    setLoading(true);
    setError('');
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, facility:facilities(*), user:profiles(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      setBooking(data as FullBooking);
    } catch (err: any) {
      setError('Failed to load booking details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleStatusChange = async (newStatus: 'approved' | 'rejected' | 'cancelled') => {
    if (!booking) return;
    try {
        const updateData: Partial<Booking> = { status: newStatus };
        if (profile?.role === 'hod') {
            updateData.hod_approval = newStatus === 'approved';
        }
        if (profile?.role === 'admin') {
            updateData.admin_approval = newStatus === 'approved';
        }

        const { error } = await supabase
            .from('bookings')
            .update(updateData)
            .eq('id', booking.id);

        if (error) throw error;
        fetchBookingDetails(); // Refresh data
    } catch (error) {
        console.error('Error updating status:', error);
    }
  };

  const statusConfig = {
    pending: { icon: Loader, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950', label: 'Pending Approval' },
    approved: { icon: CheckCircle, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950', label: 'Approved' },
    rejected: { icon: XCircle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950', label: 'Rejected' },
    cancelled: { icon: XCircle, color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800', label: 'Cancelled' },
  };

  if (loading) {
    return <Layout><p>Loading booking details...</p></Layout>;
  }

  if (error || !booking) {
    return <Layout><p className="text-red-500">{error}</p></Layout>;
  }

  const StatusPill = statusConfig[booking.status];

  const canStudentCancel = profile?.id === booking.user_id && booking.status === 'pending';
  const canHodApprove = profile?.role === 'hod' && profile?.department === booking.user?.department && booking.status === 'pending';
  const canAdminManage = profile?.role === 'admin';

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
              <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
                        {booking.facility.name}
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400">
                        Booked by {booking.user.full_name}
                    </p>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${StatusPill.bg} ${StatusPill.color}`}>
                    <StatusPill.icon className="w-4 h-4" />
                    {StatusPill.label}
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-6 grid grid-cols-2 gap-4">
                <div>
                    <div className="text-sm text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-2"><Calendar className="w-4 h-4" /> Date & Time</div>
                    <p className="font-medium text-slate-800 dark:text-white">{new Date(booking.start_time).toLocaleString()} - {new Date(booking.end_time).toLocaleTimeString()}</p>
                </div>
                <div>
                    <div className="text-sm text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-2"><Users className="w-4 h-4" /> Attendees</div>
                    <p className="font-medium text-slate-800 dark:text-white">{booking.expected_attendees}</p>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Purpose</div>
                <p className="text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">{booking.purpose}</p>
              </div>
            </div>

            {(canStudentCancel || canHodApprove || canAdminManage) && (
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Actions</h3>
                    <div className="flex gap-3">
                        {canHodApprove || canAdminManage && booking.status === 'pending' && (
                            <>
                                <button onClick={() => handleStatusChange('approved')} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors">Approve</button>
                                <button onClick={() => handleStatusChange('rejected')} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors">Reject</button>
                            </>
                        )}
                        {canStudentCancel || canAdminManage && booking.status !== 'cancelled' && (
                             <button onClick={() => handleStatusChange('cancelled')} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-500 hover:bg-slate-600 text-white transition-colors">Cancel Booking</button>
                        )}
                    </div>
                </div>
            )}
          </div>

          <div className="sticky top-24">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                Facility Preview
              </h3>
              <FacilityViewer3D
                seatingArrangement={booking.seating_arrangement}
                capacity={booking.expected_attendees}
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}