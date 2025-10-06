import { useState, useEffect } from 'react';
import { Facility } from '../types';

interface FacilityFormProps {
  facility?: Facility | null;
  onSave: (facilityData: Partial<Facility>) => void;
  onCancel: () => void;
  loading: boolean;
}

export default function FacilityForm({ facility, onSave, onCancel, loading }: FacilityFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [capacity, setCapacity] = useState(10);
  const [amenities, setAmenities] = useState('');

  useEffect(() => {
    if (facility) {
      setName(facility.name);
      setDescription(facility.description);
      setCapacity(facility.capacity);
      setAmenities(facility.amenities.join(', '));
    } else {
      setName('');
      setDescription('');
      setCapacity(10);
      setAmenities('');
    }
  }, [facility]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const facilityData = {
      name,
      description,
      capacity,
      amenities: amenities.split(',').map(a => a.trim()).filter(Boolean),
      is_active: true,
    };
    onSave(facilityData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Facility Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Capacity</label>
        <input
          type="number"
          value={capacity}
          onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
          required
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Amenities (comma-separated)</label>
        <input
          type="text"
          value={amenities}
          onChange={(e) => setAmenities(e.target.value)}
          placeholder="e.g. Projector, Whiteboard, Wi-Fi"
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
        />
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600">Cancel</button>
        <button type="submit" disabled={loading} className="px-4 py-2 rounded-lg bg-blue-600 text-white disabled:opacity-50">
          {loading ? 'Saving...' : 'Save Facility'}
        </button>
      </div>
    </form>
  );
}
