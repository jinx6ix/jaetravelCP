'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X } from 'lucide-react';

interface Trip {
  id?: string;
  date: string;
  car: string;
  place: string;
  tour_type: string;
  cost?: string;
  duration?: string;
  passengers?: string;
  notes?: string;
}

interface TripFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (trip: Trip) => Promise<void>;
  initialData?: Trip;
  selectedDate: string;
}

const tourTypes = [
  'Business',
  'Leisure',
  'Adventure',
  'City Tour',
  'Mountain',
  'Beach',
  'Cultural',
  'Food Tour',
  'Other',
];

export function TripFormModal({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  selectedDate,
}: TripFormModalProps) {
  const [formData, setFormData] = useState<Trip>({
    date: selectedDate,
    car: '',
    place: '',
    tour_type: '',
    cost: '',
    duration: '',
    passengers: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        date: selectedDate,
        car: '',
        place: '',
        tour_type: '',
        cost: '',
        duration: '',
        passengers: '',
        notes: '',
      });
    }
    setError('');
  }, [open, initialData, selectedDate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.car.trim() || !formData.place.trim() || !formData.tour_type.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save trip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Trip' : 'Add New Trip'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                disabled
                className="bg-gray-50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="car">Car *</Label>
              <Input
                id="car"
                name="car"
                placeholder="e.g., Honda CR-V"
                value={formData.car}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="place">Place *</Label>
            <Input
              id="place"
              name="place"
              placeholder="e.g., Grand Canyon"
              value={formData.place}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tour_type">Tour Type *</Label>
              <select
                id="tour_type"
                name="tour_type"
                value={formData.tour_type}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select type</option>
                {tourTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                name="duration"
                placeholder="e.g., 3 days"
                value={formData.duration}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="passengers">Passengers</Label>
              <Input
                id="passengers"
                name="passengers"
                type="number"
                placeholder="e.g., 4"
                value={formData.passengers}
                onChange={handleChange}
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cost">Cost ($)</Label>
              <Input
                id="cost"
                name="cost"
                type="number"
                placeholder="e.g., 500"
                value={formData.cost}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Any additional notes about the trip..."
              value={formData.notes}
              onChange={handleChange}
              className="min-h-24"
            />
          </div>

          <DialogFooter className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : initialData ? 'Update Trip' : 'Add Trip'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
