import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // ✅ CORRECT KEY
  {
    auth: {
      persistSession: false,
    },
  }
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let query = supabase.from('trips').select('*');

    if (startDate) query = query.gte('date', startDate);
    if (endDate) query = query.lte('date', endDate);

    const { data, error } = await query.order('date', { ascending: true });

    if (error) {
      console.error('SUPABASE GET ERROR:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('GET /api/trips FAILED:', err);
    return NextResponse.json({ error: 'Failed to fetch trips' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      car,
      date,
      place,
      tour_type,
      cost,
      duration,
      passengers,
      notes,
    } = body;

    if (!car || !date || !place || !tour_type) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('trips')
      .insert({
        car,
        date,
        place,
        tour_type,
        cost: cost ? Number(cost) : null,
        duration,
        passengers: passengers ? Number(passengers) : null,
        notes,
      })
      .select()
      .single();

    if (error) {
      console.error('SUPABASE INSERT ERROR:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    console.error('POST /api/trips FAILED:', err);
    return NextResponse.json({ error: 'Failed to create trip' }, { status: 500 });
  }
}