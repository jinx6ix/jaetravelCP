import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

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

export async function exportToPDF(trips: Trip[]) {
  if (trips.length === 0) {
    alert('No trips to export');
    return;
  }

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let yPosition = margin;

  // Title
  doc.setFontSize(20);
  doc.text('Trip Summary', margin, yPosition);
  yPosition += 10;

  // Date generated
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, yPosition);
  yPosition += 8;

  doc.setTextColor(0);

  // Table data
  const tableData = trips.map((trip) => [
    trip.date,
    trip.car,
    trip.place,
    trip.tour_type,
    trip.duration || 'N/A',
    trip.passengers || 'N/A',
    trip.cost ? `$${trip.cost.toFixed(2)}` : 'N/A',
    trip.notes ? trip.notes.substring(0, 30) + '...' : 'N/A',
  ]);

  const tableRows = trips.map((trip) => [
    trip.date,
    trip.car,
    trip.place,
    trip.tour_type,
    trip.duration || 'N/A',
    trip.passengers || 'N/A',
    trip.cost ? `$${trip.cost.toFixed(2)}` : 'N/A',
    trip.notes || '',
  ]);

  // Add table
  (doc as any).autoTable({
    head: [['Date', 'Car', 'Place', 'Tour Type', 'Duration', 'Passengers', 'Cost', 'Notes']],
    body: tableRows,
    startY: yPosition,
    margin: margin,
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
  });

  // Summary
  const totalCost = trips.reduce((sum, trip) => sum + (trip.cost || 0), 0);
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text(`Total Trips: ${trips.length}`, margin, finalY);
  doc.text(`Total Cost: $${totalCost.toFixed(2)}`, margin, finalY + 7);

  // Download
  doc.save(`trips-${new Date().toISOString().split('T')[0]}.pdf`);
}

export async function exportToCSV(trips: Trip[]) {
  if (trips.length === 0) {
    alert('No trips to export');
    return;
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
    trip.notes ? `"${trip.notes.replace(/"/g, '""')}"` : '',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `trips-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export function printTrips(trips: Trip[]) {
  const printWindow = window.open('', '', 'width=800,height=600');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Trip Summary</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #3b82f6; color: white; font-weight: bold; }
          tr:nth-child(even) { background-color: #f5f5f5; }
          .summary { margin-top: 20px; font-size: 14px; }
          .total { font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>Trip Summary</h1>
        <p>Generated: ${new Date().toLocaleDateString()}</p>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Car</th>
              <th>Place</th>
              <th>Tour Type</th>
              <th>Duration</th>
              <th>Passengers</th>
              <th>Cost</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${trips.map((trip) => `
              <tr>
                <td>${trip.date}</td>
                <td>${trip.car}</td>
                <td>${trip.place}</td>
                <td>${trip.tour_type}</td>
                <td>${trip.duration || 'N/A'}</td>
                <td>${trip.passengers || 'N/A'}</td>
                <td>${trip.cost ? '$' + trip.cost.toFixed(2) : 'N/A'}</td>
                <td>${trip.notes || ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="summary">
          <p class="total">Total Trips: ${trips.length}</p>
          <p class="total">Total Cost: $${trips.reduce((sum, trip) => sum + (trip.cost || 0), 0).toFixed(2)}</p>
        </div>
        <script>
          window.print();
          window.onafterprint = function() { window.close(); };
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}
