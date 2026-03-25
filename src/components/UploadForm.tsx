'use client';

import { useState } from 'react';
import { Camera, CheckCircle, X } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { auth, db, storage } from '@/lib/firebase';

export default function UploadForm() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [status, setStatus] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
    });
  };

  const compressImage = (file: File, maxWidth = 1024, quality = 0.7): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        const base64 = canvas.toDataURL('image/jpeg', quality).split(',')[1];
        resolve(base64);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const description = formData.get('description') as string;
      const city = formData.get('city') as string;
      const size = formData.get('size') as string;
      const price = formData.get('price') as string;
      const file = (form.querySelector('input[type="file"]') as HTMLInputElement).files?.[0];

      if (!file) throw new Error('נא לבחור תמונה');

      // Sign in anonymously
      const userCredential = await signInAnonymously(auth);
      const userId = userCredential.user.uid;

      // Upload original image
      setStatus('מעלה את התמונה...');
      const timestamp = Date.now();
      const originalRef = ref(storage, `images/${timestamp}_original_${file.name}`);
      await uploadBytes(originalRef, file);
      const originalUrl = await getDownloadURL(originalRef);

      // Process with Gemini AI (server-side)
      let processedUrl: string | null = null;
      setStatus('ה-AI מעבד את התמונה (הלבשה על בובה)...');
      
      const compressedBase64 = await compressImage(file);
      const aiResponse = await fetch('/api/process-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: compressedBase64 }),
      });
      
      const aiData = await aiResponse.json();
      if (aiData.processedImage) {
        setStatus('שומר תמונה מעובדת...');
        const processedBlob = await fetch(`data:image/jpeg;base64,${aiData.processedImage}`).then(r => r.blob());
        const processedRef = ref(storage, `images/${timestamp}_processed_${file.name}`);
        await uploadBytes(processedRef, processedBlob);
        processedUrl = await getDownloadURL(processedRef);
      }

      // Save to Firestore
      setStatus('שומר את הפרטים...');
      await addDoc(collection(db, 'listings'), {
        description,
        city,
        size,
        price: Number(price),
        originalImageUrl: originalUrl,
        processedImageUrl: processedUrl,
        status: 'pending',
        createdAt: serverTimestamp(),
        userId,
      });

      setSuccess(true);
      form.reset();
    } catch (error) {
      console.error('Upload error:', error);
      alert('שגיאה: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md w-full bg-white p-14 rounded-[3.5rem] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.08)] border border-stone-100/50 text-center">
        <div className="text-green-500 mb-8 flex justify-center">
          <CheckCircle size={72} />
        </div>
        <h2 className="text-3xl font-black mb-4">נשלח בהצלחה!</h2>
        <p className="text-stone-400 leading-relaxed mb-10">
          הנתונים עברו לעיבוד AI. ניצור איתך קשר בהקדם.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="text-stone-400 text-xs font-bold uppercase underline tracking-widest"
        >
          העלי פריט נוסף
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-xl w-full bg-white p-10 md:p-14 rounded-[3.5rem] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.08)] border border-stone-100/50 text-center">
        <h2 className="text-4xl font-black mb-4 tracking-tight text-stone-800">הצטרפות לקטלוג</h2>
        <p className="text-stone-500 text-sm leading-relaxed mb-8">
          אנו אוספים את הפריטים הנבחרים ביותר לפיילוט 2024. <br />
          העלי תמונה וה-AI שלנו יעבד אותה לקטלוג יוקרתי על בובה.
        </p>
        <form onSubmit={handleSubmit} className="space-y-5 text-right">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest mr-4">
                תיאור הבגד
              </label>
              <input
                type="text"
                name="description"
                placeholder="שמלת מעצבת אדומה..."
                required
                className="w-full p-4 bg-stone-100 rounded-2xl border border-stone-200 outline-none text-stone-800 placeholder:text-stone-400"
              />
            </div>
            <input
              type="text"
              name="city"
              placeholder="עיר מגורים"
              required
              className="p-4 bg-stone-100 rounded-2xl border border-stone-200 outline-none text-stone-800 placeholder:text-stone-400"
            />
            <input
              type="text"
              name="size"
              placeholder="מידה"
              required
              className="p-4 bg-stone-100 rounded-2xl border border-stone-200 outline-none text-stone-800 placeholder:text-stone-400"
            />
            <input
              type="number"
              name="price"
              placeholder="מחיר השכרה מבוקש"
              required
              className="col-span-2 p-4 bg-stone-100 rounded-2xl border border-stone-200 outline-none text-stone-800 placeholder:text-stone-400"
            />
          </div>
          <div className="border-2 border-dashed border-stone-300 rounded-[2rem] p-8 text-center relative hover:bg-stone-100 transition cursor-pointer group">
            <input
              type="file"
              accept="image/*"
              required
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {imagePreview ? (
              <div className="relative">
                <img src={imagePreview} alt="Preview" className="max-h-48 mx-auto rounded-xl object-contain" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImagePreview(null);
                    const input = e.currentTarget.closest('div')?.parentElement?.querySelector('input[type="file"]') as HTMLInputElement;
                    if (input) input.value = '';
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <Camera className="mx-auto text-stone-400 mb-3 group-hover:text-amber-500" size={40} />
                <p className="text-xs font-bold text-stone-500 uppercase">לחצי להעלאת תמונה</p>
              </>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-950 text-white py-6 rounded-[2rem] font-black shadow-2xl hover:bg-stone-800 transition disabled:opacity-50"
          >
            שלחי לעיבוד AI והצטרפות
          </button>
        </form>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-white/95 backdrop-blur-md z-[100] flex flex-col items-center justify-center p-10 text-center">
          <div className="w-20 h-20 border-4 border-stone-100 border-t-amber-600 rounded-full animate-spin mb-8" />
          <h2 className="text-3xl font-black mb-4 tracking-tight">{status}</h2>
        </div>
      )}
    </>
  );
}
