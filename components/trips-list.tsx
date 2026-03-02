'use client';

import { Trip } from '@/types/trip';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Edit2 } from 'lucide-react';

interface TripsListProps {
  trips: Trip[];
  onEdit: (trip: Trip) => void;
  onDelete: (id: string) => Promise<void>;
}

export function TripsList({ trips, onEdit, onDelete }: TripsListProps) {
  if (trips.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-gray-500">No trips planned for this date</p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {trips.map((trip) => (
        <Card
          key={trip.id}
          className="p-4 border-l-4 border-l-blue-500 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-2">
                <h3 className="font-semibold text-gray-900">{trip.place}</h3>
                <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                  {trip.tour_type}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Car:</span> {trip.car}
                </div>
                {trip.duration && (
                  <div>
                    <span className="font-medium">Duration:</span> {trip.duration}
                  </div>
                )}
                {trip.passengers && (
                  <div>
                    <span className="font-medium">Passengers:</span> {trip.passengers}
                  </div>
                )}
                {trip.cost && (
                  <div>
                    <span className="font-medium">Cost:</span> ${trip.cost.toFixed(2)}
                  </div>
                )}
              </div>

              {trip.notes && (
                <p className="mt-3 text-sm text-gray-600 bg-gray-50 p-2 rounded italic">
                  {trip.notes}
                </p>
              )}
            </div>

            <div className="flex gap-2 flex-shrink-0">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(trip)}
                title="Edit trip"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(trip.id)}
                title="Delete trip"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
