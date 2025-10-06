import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';

export default function CalendarView() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, facility:facilities(name)')
        .eq('status', 'approved');

      if (error) throw error;

      const formattedEvents = data.map((booking: any) => ({
        id: booking.id,
        title: `${booking.facility.name}: ${booking.purpose}`,
        start: booking.start_time,
        end: booking.end_time,
        backgroundColor: getStatusColor(booking.status),
        borderColor: getStatusColor(booking.status),
      }));

      setEvents(formattedEvents as any);
    } catch (error) {
      console.error('Error fetching bookings for calendar:', error);
    } finally {
      setLoading(false);
    }
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'approved':
        return '#10B981'; // Emerald Green
      case 'pending':
        return '#F59E0B'; // Amber Gold
      default:
        return '#64748B'; // Slate Gray
    }
  }

  const handleEventClick = (clickInfo: any) => {
    navigate(`/booking/${clickInfo.event.id}`);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
            Facility Calendar
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            View all approved bookings across the campus.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          {loading ? (
            <p>Loading calendar...</p>
          ) : (
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
              }}
              events={events}
              eventClick={handleEventClick}
              height="auto"
            />
          )}
        </div>
      </div>
    </Layout>
  );
}