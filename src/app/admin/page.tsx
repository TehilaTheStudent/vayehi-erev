'use client';

import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Listing } from '@/lib/types';
import Navbar from '@/components/Navbar';
import ListingCard from '@/components/ListingCard';

export default function AdminPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    const q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setListings(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Listing[]
      );
    }, (error) => {
      console.error('Firestore error:', error);
      // Fallback: try without ordering if index doesn't exist
      const fallbackQ = collection(db, 'listings');
      onSnapshot(fallbackQ, (snapshot) => {
        setListings(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Listing[]
        );
      });
    });
    return () => unsubscribe();
  }, []);

  const handleApprove = async (id: string) => {
    await updateDoc(doc(db, 'listings', id), { status: 'approved' });
  };

  const handleReject = async (id: string) => {
    await updateDoc(doc(db, 'listings', id), { status: 'rejected' });
  };

  const filteredListings = filter === 'all' 
    ? listings 
    : listings.filter((l) => l.status === filter);

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfcfb]">
      <Navbar />
      <main className="flex-grow p-6 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <h1 className="text-4xl font-black">ניהול מלאי (Admin)</h1>
          <div className="flex gap-2">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                  filter === status
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {status === 'all' ? 'הכל' : status === 'pending' ? 'ממתין' : status === 'approved' ? 'מאושר' : 'נדחה'}
                {status !== 'all' && (
                  <span className="mr-2 opacity-60">
                    ({listings.filter((l) => l.status === status).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="bg-white p-24 rounded-[4rem] border-4 border-dashed border-stone-50 text-center text-stone-300 italic text-xl">
            אין פריטים {filter !== 'all' ? `במצב "${filter === 'pending' ? 'ממתין' : filter === 'approved' ? 'מאושר' : 'נדחה'}"` : ''}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                showActions
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
