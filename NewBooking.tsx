import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, Users, Mic, Monitor, Coffee, ArrowRight, ArrowLeft } from 'lucide-react';
import Layout from '../components/Layout';
import FacilityViewer3D from '../components/FacilityViewer3D';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Facility } from '../types';

export default function NewBooking() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [step, setStep] = useState(1);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    facility_id: '',
    date: '',
    start_time: '',
    end_time: '',
    purpose: '',
    expected_attendees: 50,
    seating_arrangement: 'theater',
    av_requirements: {
      projector: false,
      microphone: false,
      speakers: false,
    },
    catering_requirements: {
      required: false,
      details: '',
    },
  });

  useEffect(() => {
    fetchFacilities();
  }, []);

  async function fetchFacilities() {
    try {
      const { data, error } = await supabase
        .from('facilities')
        .select('*')
        .eq('is_active', true);
      if (error) throw error;
      setFacilities(data || []);
    } catch (error) {
      console.error('Error fetching facilities:', error);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('You must be logged in to create a booking.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const startDateTime = `${formData.date}T${formData.start_time}`;
      const endDateTime = `${formData.date}T${formData.end_time}`;

      const { error } = await supabase.from('bookings').insert({
        facility_id: formData.facility_id,
        user_id: user.id,
        start_time: startDateTime,
        end_time: endDateTime,
        purpose: formData.purpose,
        expected_attendees: formData.expected_attendees,
        seating_arrangement: formData.seating_arrangement,
        av_requirements: formData.av_requirements,
        catering_requirements: formData.catering_requirements,
        status: 'pending',
        hod_approval: false,
        admin_approval: false,
      });

      if (error) throw error;

      // TODO: Show a success toast notification
      navigate(`/dashboard/${profile?.role}`);

    } catch (err: any) {
      setError(err.message);
      console.error('Error creating booking:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateAvRequirements = (field: string, value: boolean) => {
    setFormData(prev => ({
      ...prev,
      av_requirements: { ...prev.av_requirements, [field]: value },
    }));
  };

  const updateCatering = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      catering_requirements: { ...prev.catering_requirements, [field]: value },
    }));
  };

  const seatingOptions = [
    { value: 'theater', label: 'Theater Style', icon: Users },
    { value: 'classroom', label: 'Classroom Style', icon: Users },
    { value: 'roundtable', label: 'Round Table', icon: Users },
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
            New Booking Request
          </h1>
          <p className="text-slate-600 dark:text-slate-300">
            Configure your facility booking with 3D preview
          </p>
        </div>

        <div className="flex items-center justify-center mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-medium transition-all ${
                  step >= s
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                }`}
              >
                {s}
              </div>
              {s < 3 && (
                <div
                  className={`w-24 h-1 transition-all ${
                    step > s ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                      Basic Information
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Select Facility
                        </label>
                        <select
                          value={formData.facility_id}
                          onChange={(e) => updateFormData('facility_id', e.target.value)}
                          required
                          className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Choose a facility...</option>
                          {facilities.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name} (Capacity: {f.capacity})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          Date
                        </label>
                        <input
                          type="date"
                          value={formData.date}
                          onChange={(e) => updateFormData('date', e.target.value)}
                          required
                          className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            <Clock className="w-4 h-4 inline mr-1" />
                            Start Time
                          </label>
                          <input
                            type="time"
                            value={formData.start_time}
                            onChange={(e) => updateFormData('start_time', e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            End Time
                          </label>
                          <input
                            type="time"
                            value={formData.end_time}
                            onChange={(e) => updateFormData('end_time', e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Purpose of Booking
                        </label>
                        <textarea
                          value={formData.purpose}
                          onChange={(e) => updateFormData('purpose', e.target.value)}
                          required
                          rows={3}
                          className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500"
                          placeholder="Describe the purpose..."
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                      Configuration
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          <Users className="w-4 h-4 inline mr-1" />
                          Expected Attendees: {formData.expected_attendees}
                        </label>
                        <input
                          type="range"
                          min="10"
                          max="500"
                          value={formData.expected_attendees}
                          onChange={(e) => updateFormData('expected_attendees', parseInt(e.target.value))}
                          className="w-full"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                          Seating Arrangement
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                          {seatingOptions.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => updateFormData('seating_arrangement', option.value)}
                              className={`p-4 rounded-lg border-2 transition-all ${
                                formData.seating_arrangement === option.value
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                                  : 'border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              <option.icon className="w-6 h-6 mx-auto mb-2 text-slate-600 dark:text-slate-300" />
                              <div className="text-sm font-medium text-slate-800 dark:text-white">
                                {option.label}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                      Additional Requirements
                    </h3>

                    <div className="space-y-4">
                      <label className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.av_requirements.projector}
                          onChange={(e) => updateAvRequirements('projector', e.target.checked)}
                          className="w-5 h-5 rounded"
                        />
                        <Monitor className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        <div>
                          <div className="font-medium text-slate-800 dark:text-white">Projector</div>
                          <div className="text-sm text-slate-600 dark:text-slate-400">
                            HD projector with HDMI connection
                          </div>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.av_requirements.microphone}
                          onChange={(e) => updateAvRequirements('microphone', e.target.checked)}
                          className="w-5 h-5 rounded"
                        />
                        <Mic className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        <div>
                          <div className="font-medium text-slate-800 dark:text-white">Microphone</div>
                          <div className="text-sm text-slate-600 dark:text-slate-400">
                            Wireless microphone system
                          </div>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.catering_requirements.required}
                          onChange={(e) => updateCatering('required', e.target.checked)}
                          className="w-5 h-5 rounded"
                        />
                        <Coffee className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        <div>
                          <div className="font-medium text-slate-800 dark:text-white">Catering</div>
                          <div className="text-sm text-slate-600 dark:text-slate-400">
                            Refreshments and snacks
                          </div>
                        </div>
                      </label>

                      {formData.catering_requirements.required && (
                        <textarea
                          value={formData.catering_requirements.details}
                          onChange={(e) => updateCatering('details', e.target.value)}
                          placeholder="Describe your catering requirements..."
                          rows={3}
                          className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500"
                        />
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {error && <p className="text-red-500">{error}</p>}

              <div className="flex gap-3">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Previous
                  </button>
                )}
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step + 1)}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:shadow-lg transition-all"
                  >
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {loading ? 'Submitting...' : 'Submit Request'}
                  </button>
                )}
              </div>
            </div>

            <div className="sticky top-24">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 mb-6">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
                  Live Preview
                </h3>
                <FacilityViewer3D
                  seatingArrangement={formData.seating_arrangement}
                  capacity={formData.expected_attendees}
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
}