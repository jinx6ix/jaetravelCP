import { NextRequest, NextResponse } from 'next/server';

function formatTripsForMessage(trips: any[]): string {
  if (trips.length === 0) {
    return 'No trips found.';
  }

  const formatted = trips
    .map((trip, index) => {
      return `Trip ${index + 1}:
📅 Date: ${trip.date}
🚗 Car: ${trip.car}
📍 Place: ${trip.place}
🎫 Tour Type: ${trip.tour_type}
⏱️ Duration: ${trip.duration || 'N/A'}
👥 Passengers: ${trip.passengers || 'N/A'}
💰 Cost: ${trip.cost ? `$${trip.cost}` : 'N/A'}
📝 Notes: ${trip.notes || 'N/A'}`;
    })
    .join('\n\n');

  return `🗓️ Trip Summary\n\n${formatted}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { trips, method } = body;

    if (!trips || trips.length === 0) {
      return NextResponse.json(
        { error: 'No trips provided' },
        { status: 400 }
      );
    }

    const formattedMessage = formatTripsForMessage(trips);

    if (method === 'whatsapp') {
      // WhatsApp Web URL format
      const encodedMessage = encodeURIComponent(formattedMessage);
      const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
      return NextResponse.json({ url: whatsappUrl, message: formattedMessage });
    } else if (method === 'email') {
      // Email format - return the formatted message
      return NextResponse.json({
        subject: 'Trip Summary',
        body: formattedMessage,
        message: formattedMessage,
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid share method' },
        { status: 400 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to prepare share message' },
      { status: 500 }
    );
  }
}
