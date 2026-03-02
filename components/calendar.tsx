'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Trip {
  id: string;
  date: string;
  car: string;
  place: string;
  tour_type: string;
  cost?: number;
  duration?: string;
  passengers?: number;
  notes?: string;
}

interface CalendarProps {
  trips: Trip[];
  onDayClick: (date: string) => void;
  selectedDate: string | null;
}

export function Calendar({ trips, onDayClick, selectedDate }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const tripsByDate = trips.reduce((acc, trip) => {
    if (!acc[trip.date]) {
      acc[trip.date] = [];
    }
    acc[trip.date].push(trip);
    return acc;
  }, {} as Record<string, Trip[]>);

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const formatDate = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return date.toISOString().split('T')[0];
  };

  const days = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={previousMonth}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={nextMonth}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-4">
        {dayNames.map((day) => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day, index) => {
          const dateStr = day ? formatDate(day) : '';
          const tripsForDay = dateStr ? tripsByDate[dateStr] || [] : [];
          const isSelected = dateStr === selectedDate;

          return (
            <div
              key={index}
              onClick={() => day && onDayClick(dateStr)}
              className={`
                min-h-24 p-2 rounded-lg border-2 cursor-pointer transition-all
                ${day ? 'hover:border-blue-300' : 'bg-gray-50 cursor-default'}
                ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'}
                ${day ? '' : 'pointer-events-none'}
              `}
            >
              {day && (
                <div className="h-full flex flex-col">
                  <span className={`text-sm font-medium ${isSelected ? 'text-blue-600' : 'text-gray-700'}`}>
                    {day}
                  </span>
                  {tripsForDay.length > 0 && (
                    <div className="mt-1 flex-1 overflow-hidden">
                      <div className={`text-xs font-semibold ${tripsForDay.length > 0 ? 'text-blue-600' : 'text-gray-500'}`}>
                        {tripsForDay.length} trip{tripsForDay.length !== 1 ? 's' : ''}
                      </div>
                      <div className="text-xs text-gray-600 truncate">
                        {tripsForDay[0].place}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
