import Navbar from '@/components/Navbar';
import UploadForm from '@/components/UploadForm';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fdfcfb]">
      <Navbar />
      <main className="flex-grow flex items-center justify-center p-6">
        <UploadForm />
      </main>
    </div>
  );
}
