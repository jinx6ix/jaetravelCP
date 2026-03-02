import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function convertToCSV(trips: any[]): string {
  if (trips.length === 0) {
    return '';
  }

  const headers = ['Date', 'Car', 'Place', 'Tour Type', 'Duration', 'Passengers', 'Cost', 'Notes'];
  const rows = trips.map((trip) => [
    trip.date,
    trip.car,
    trip.place,
    trip.tour_type,
    trip.duration || '',
    trip.passengers || '',
    trip.cost || '',
    `"${(trip.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  return csvContent;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tripIds, startDate, endDate } = body;

    let query = supabase.from('trips').select('*');

    if (tripIds && tripIds.length > 0) {
      query = query.in('id', tripIds);
    } else {
      if (startDate) {
        query = query.gte('date', startDate);
      }
      if (endDate) {
        query = query.lte('date', endDate);
      }
    }

    const { data: trips, error } = await query.order('date', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const csv = convertToCSV(trips || []);

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="trips-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to export CSV' },
      { status: 500 }
    );
  }
}
