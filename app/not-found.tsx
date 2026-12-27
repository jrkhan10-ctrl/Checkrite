import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#0B3878] flex items-center justify-center text-2xl font-black mb-4 ring-2 ring-[#8CC63F]">
        CR
      </div>
      <h1 className="text-2xl font-extrabold mb-2">Page Not Found</h1>
      <p className="text-slate-400 text-sm max-w-sm mb-6">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-6 py-3 rounded-xl bg-[#8CC63F] text-[#072654] font-extrabold text-sm shadow-md hover:bg-[#73A92D] transition"
      >
        Return to Checkrite Home
      </Link>
    </div>
  );
}
