'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Copy, Mail, MessageCircle, Send } from 'lucide-react';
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

interface ShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trips: Trip[];
}

export function ShareModal({ open, onOpenChange, trips }: ShareModalProps) {
  const [loading, setLoading] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');
  const [message, setMessage] = useState('');
  const [shareMethod, setShareMethod] = useState<'whatsapp' | 'email' | null>(null);

  const formatTripsForMessage = (tripsToShare: Trip[]): string => {
    if (tripsToShare.length === 0) return 'No trips to share.';

    const formatted = tripsToShare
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
  };

  const handleShareWhatsApp = async () => {
    const text = formatTripsForMessage(trips);
    const encodedMessage = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    onOpenChange(false);
  };

  const handleShareEmail = async () => {
    if (!emailAddress.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    setLoading(true);
    try {
      const text = formatTripsForMessage(trips);
      const subject = encodeURIComponent('Trip Summary');
      const body = encodeURIComponent(text);
      const mailtoUrl = `mailto:${emailAddress}?subject=${subject}&body=${body}`;
      window.location.href = mailtoUrl;
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to prepare email');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = async () => {
    const text = formatTripsForMessage(trips);
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Trip summary copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen);
    if (!newOpen) {
      setShareMethod(null);
      setEmailAddress('');
      setMessage('');
    }
  };

  const currentMessage = message || formatTripsForMessage(trips);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Share Trip Summary</DialogTitle>
          <DialogDescription>
            Share {trips.length} trip{trips.length !== 1 ? 's' : ''} via WhatsApp or Email
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Preview */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <Label className="text-sm font-semibold mb-2 block">Message Preview</Label>
            <Textarea
              value={currentMessage}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-32 text-sm resize-none"
              readOnly={false}
            />
          </div>

          {/* Share Options */}
          <div className="grid grid-cols-3 gap-3">
            <Button
              variant={shareMethod === 'whatsapp' ? 'default' : 'outline'}
              onClick={() => setShareMethod(shareMethod === 'whatsapp' ? null : 'whatsapp')}
              className="flex flex-col items-center gap-2 h-auto py-4"
            >
              <MessageCircle className="h-5 w-5" />
              <span className="text-sm">WhatsApp</span>
            </Button>

            <Button
              variant={shareMethod === 'email' ? 'default' : 'outline'}
              onClick={() => setShareMethod(shareMethod === 'email' ? null : 'email')}
              className="flex flex-col items-center gap-2 h-auto py-4"
            >
              <Mail className="h-5 w-5" />
              <span className="text-sm">Email</span>
            </Button>

            <Button
              variant="outline"
              onClick={handleCopyToClipboard}
              className="flex flex-col items-center gap-2 h-auto py-4"
            >
              <Copy className="h-5 w-5" />
              <span className="text-sm">Copy</span>
            </Button>
          </div>

          {/* Email Input */}
          {shareMethod === 'email' && (
            <div className="space-y-3 bg-blue-50 p-4 rounded-lg border border-blue-200">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="recipient@example.com"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                className="bg-white"
              />
              <Button
                onClick={handleShareEmail}
                disabled={loading || !emailAddress.trim()}
                className="w-full"
              >
                <Send className="h-4 w-4 mr-2" />
                {loading ? 'Preparing Email...' : 'Send Email'}
              </Button>
            </div>
          )}

          {/* WhatsApp Action */}
          {shareMethod === 'whatsapp' && (
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-gray-700 mb-4">
                Click the button below to open WhatsApp and share your trip summary.
              </p>
              <Button
                onClick={handleShareWhatsApp}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Open WhatsApp
              </Button>
            </div>
          )}

          {/* Info Text */}
          {!shareMethod && (
            <p className="text-sm text-gray-600 text-center">
              Select a sharing method or copy the message to share manually.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
