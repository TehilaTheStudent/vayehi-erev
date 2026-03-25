'use client';

import { Listing } from '@/lib/types';

interface ListingCardProps {
  listing: Listing;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  showActions?: boolean;
}

export default function ListingCard({ listing, onApprove, onReject, showActions = false }: ListingCardProps) {
  const statusStyles = {
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    pending: 'bg-amber-100 text-amber-700',
  };

  const statusLabels = {
    approved: 'מאושר',
    rejected: 'נדחה',
    pending: 'ממתין',
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-[0_30px_60px_-12px_rgba(0,0,0,0.08)] border border-stone-100/50">
      <div className="aspect-square bg-stone-100 relative">
        <img
          src={listing.processedImageUrl || listing.originalImageUrl}
          alt={listing.description}
          className="w-full h-full object-cover"
        />
        <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold ${statusStyles[listing.status]}`}>
          {statusLabels[listing.status]}
        </span>
      </div>
      <div className="p-6">
        <h3 className="font-bold text-lg mb-2">{listing.description}</h3>
        <div className="text-sm text-stone-400 space-y-1 mb-4">
          <p>מידה: {listing.size} | עיר: {listing.city}</p>
          <p className="text-xl font-black text-stone-900">₪{listing.price} להשכרה</p>
        </div>
        {showActions && listing.status === 'pending' && listing.id && (
          <div className="flex gap-2">
            <button
              onClick={() => onApprove?.(listing.id!)}
              className="flex-1 bg-green-500 text-white py-2 rounded-xl font-bold hover:bg-green-600 transition-colors"
            >
              אשר
            </button>
            <button
              onClick={() => onReject?.(listing.id!)}
              className="flex-1 bg-red-500 text-white py-2 rounded-xl font-bold hover:bg-red-600 transition-colors"
            >
              דחה
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
