import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0A122E] p-6 text-white">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-white/80 text-center space-y-5 text-slate-800">
        <div className="text-5xl font-black text-[#0066FF]">404</div>
        <h1 className="text-xl font-bold">Page Not Found</h1>
        <p className="text-xs text-slate-500">
          The page or resource you are looking for does not exist or has been moved.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/?home=true"
            className="bg-[#0066FF] hover:bg-blue-600 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
