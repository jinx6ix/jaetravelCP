'use client';

import { Button } from '@/components/ui/button';
import { FileDown, Printer, Share2 } from 'lucide-react';
import { exportToPDF, exportToCSV, printTrips } from '@/lib/export-utils';
import { toast } from 'sonner';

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

interface ExportToolbarProps {
  trips: Trip[];
  onShareClick: () => void;
  disabled?: boolean;
}

export function ExportToolbar({ trips, onShareClick, disabled = false }: ExportToolbarProps) {
  const handlePDFExport = async () => {
    if (trips.length === 0) {
      toast.error('No trips to export');
      return;
    }
    try {
      await exportToPDF(trips);
      toast.success('PDF exported successfully');
    } catch (error) {
      toast.error('Failed to export PDF');
    }
  };

  const handleCSVExport = async () => {
    if (trips.length === 0) {
      toast.error('No trips to export');
      return;
    }
    try {
      await exportToCSV(trips);
      toast.success('CSV exported successfully');
    } catch (error) {
      toast.error('Failed to export CSV');
    }
  };

  const handlePrint = () => {
    if (trips.length === 0) {
      toast.error('No trips to print');
      return;
    }
    try {
      printTrips(trips);
    } catch (error) {
      toast.error('Failed to print');
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrint}
        disabled={disabled || trips.length === 0}
        title="Print trip summary"
      >
        <Printer className="h-4 w-4 mr-2" />
        Print
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={handlePDFExport}
        disabled={disabled || trips.length === 0}
        title="Download as PDF"
      >
        <FileDown className="h-4 w-4 mr-2" />
        PDF
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={handleCSVExport}
        disabled={disabled || trips.length === 0}
        title="Download as CSV"
      >
        <FileDown className="h-4 w-4 mr-2" />
        CSV
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={onShareClick}
        disabled={disabled || trips.length === 0}
        title="Share via Email or WhatsApp"
      >
        <Share2 className="h-4 w-4 mr-2" />
        Share
      </Button>
    </div>
  );
}
