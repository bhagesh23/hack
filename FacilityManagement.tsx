import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Building, Users, Plus, Edit, Trash2 } from 'lucide-react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { Facility } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Modal from '../components/Modal';
import FacilityForm from '../components/FacilityForm';

export default function FacilityManagement() {
  const { profile } = useAuth();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchFacilities();
  }, []);

  async function fetchFacilities() {
    setLoading(true);
    setError('');
    try {
      const { data, error } = await supabase
        .from('facilities')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setFacilities(data || []);
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching facilities:', err);
    } finally {
      setLoading(false);
    }
  }

  const openAddModal = () => {
    setEditingFacility(null);
    setIsModalOpen(true);
  };

  const openEditModal = (facility: Facility) => {
    setEditingFacility(facility);
    setIsModalOpen(true);
  };

  const handleSave = async (facilityData: Partial<Facility>) => {
    setFormLoading(true);
    try {
      let error;
      if (editingFacility) {
        ({ error } = await supabase.from('facilities').update(facilityData).eq('id', editingFacility.id));
      } else {
        ({ error } = await supabase.from('facilities').insert(facilityData));
      }
      if (error) throw error;
      setIsModalOpen(false);
      fetchFacilities();
    } catch (err) {
      console.error('Error saving facility:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (facilityId: string) => {
    if (window.confirm('Are you sure you want to delete this facility?')) {
      try {
        const { error } = await supabase.from('facilities').delete().eq('id', facilityId);
        if (error) throw error;
        fetchFacilities();
      } catch (err) {
        console.error('Error deleting facility:', err);
      }
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Facilities</h1>
            <p className="text-slate-600 dark:text-slate-300">Browse and manage campus facilities.</p>
          </div>
          {profile?.role === 'admin' && (
            <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors">
              <Plus className="w-4 h-4" />
              Add Facility
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {!loading && facilities.map((facility, index) => (
            <motion.div
              key={facility.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden group"
            >
              <div className="h-48 bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                <Building className="w-16 h-16 text-slate-400 dark:text-slate-500" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{facility.name}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 h-10">{facility.description}</p>
                <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300 mb-4">
                  <div className="flex items-center gap-2"><Users className="w-4 h-4" /><span>{facility.capacity} Capacity</span></div>
                </div>
                <div className="flex flex-wrap gap-2 mb-6">
                  {facility.amenities.map(amenity => (
                    <span key={amenity} className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">{amenity}</span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors">Book Now</button>
                  {profile?.role === 'admin' && (
                    <>
                      <button onClick={() => openEditModal(facility)} className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(facility.id)} className="p-2 rounded-md hover:bg-red-100 dark:hover:bg-red-900/50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingFacility ? 'Edit Facility' : 'Add New Facility'}>
        <FacilityForm
          facility={editingFacility}
          onSave={handleSave}
          onCancel={() => setIsModalOpen(false)}
          loading={formLoading}
        />
      </Modal>
    </Layout>
  );
}
