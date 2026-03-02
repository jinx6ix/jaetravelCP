'use client';

import { useState, useEffect } from 'react';
import { Calendar } from '@/components/calendar';
import { TripFormModal } from '@/components/trip-form-modal';
import { TripsList } from '@/components/trips-list';
import { ShareModal } from '@/components/share-modal';
import { ExportToolbar } from '@/components/export-toolbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trip, TripFormData } from '@/types/trip';
import { Plus, Loader } from 'lucide-react';
import { toast } from 'sonner';

export default function Home() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | undefined>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Load trips on mount
  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/trips');
      if (!response.ok) throw new Error('Failed to fetch trips');
      const data = await response.json();
      setTrips(data);
    } catch (error) {
      toast.error('Failed to load trips');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDayClick = (date: string) => {
    setSelectedDate(date);
    setEditingTrip(undefined);
    setFormOpen(true);
  };

  const handleAddTrip = () => {
    if (!selectedDate) {
      const today = new Date().toISOString().split('T')[0];
      setSelectedDate(today);
    }
    setEditingTrip(undefined);
    setFormOpen(true);
  };

  const handleEditTrip = (trip: Trip) => {
    setEditingTrip(trip);
    setSelectedDate(trip.date);
    setFormOpen(true);
  };

  const handleDeleteTrip = async (id: string) => {
    if (!confirm('Are you sure you want to delete this trip?')) {
      return;
    }

    try {
      const response = await fetch(`/api/trips/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete trip');
      toast.success('Trip deleted successfully');
      await fetchTrips();
    } catch (error) {
      toast.error('Failed to delete trip');
      console.error(error);
    }
  };

  const handleSubmitTrip = async (formData: TripFormData) => {
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        cost: formData.cost ? parseFloat(formData.cost) : null,
        passengers: formData.passengers ? parseInt(formData.passengers) : null,
      };

      if (editingTrip) {
        // Update existing trip
        const response = await fetch(`/api/trips/${editingTrip.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Failed to update trip');
        toast.success('Trip updated successfully');
      } else {
        // Create new trip
        const response = await fetch('/api/trips', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Failed to create trip');
        toast.success('Trip added successfully');
      }

      await fetchTrips();
    } catch (error) {
      throw error instanceof Error ? error : new Error('Failed to save trip');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedDateTrips = selectedDate
    ? trips.filter((trip) => trip.date === selectedDate)
    : [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex flex-col items-center gap-4">
          <Loader className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-gray-600">Loading trips...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Trip Calendar</h1>
          <p className="text-gray-600">Plan and manage your trips with ease</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <Calendar
              trips={trips}
              onDayClick={handleDayClick}
              selectedDate={selectedDate}
            />
          </div>

          {/* Right Sidebar */}
          <div className="space-y-4">
            {/* Add Trip Button */}
            <Button
              onClick={handleAddTrip}
              size="lg"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="h-5 w-5 mr-2" />
              New Trip
            </Button>

            {/* Export Toolbar */}
            <Card className="p-4">
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-gray-900">Actions</h3>
                <ExportToolbar
                  trips={trips}
                  onShareClick={() => setShareOpen(true)}
                  disabled={trips.length === 0}
                />
              </div>
            </Card>

            {/* Trip Stats */}
            <Card className="p-4">
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-gray-900">Statistics</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Trips:</span>
                    <span className="font-semibold text-gray-900">{trips.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Cost:</span>
                    <span className="font-semibold text-gray-900">
                      ${trips.reduce((sum, trip) => sum + (trip.cost || 0), 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">This Date:</span>
                    <span className="font-semibold text-gray-900">
                      {selectedDateTrips.length} trip{selectedDateTrips.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Selected Date Trips */}
        {selectedDate && (
          <div className="mt-6">
            <Card className="p-6 bg-white">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Trips for {new Date(selectedDate).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </h2>
              </div>
              <TripsList
                trips={selectedDateTrips}
                onEdit={handleEditTrip}
                onDelete={handleDeleteTrip}
              />
            </Card>
          </div>
        )}
      </div>

      {/* Modals */}
      <TripFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmitTrip}
        initialData={editingTrip}
        selectedDate={selectedDate || new Date().toISOString().split('T')[0]}
      />

      <ShareModal
        open={shareOpen}
        onOpenChange={setShareOpen}
        trips={trips}
      />
    </div>
  );
}
