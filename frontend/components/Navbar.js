import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo / Brand */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🏥</span>
            <span className="font-bold text-xl text-blue-700">HealthOne</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex space-x-6 items-center">
            <Link href="/symptoms" className="text-gray-600 hover:text-blue-600 font-medium transition">
              Symptoms
            </Link>
            <Link href="/reports" className="text-gray-600 hover:text-blue-600 font-medium transition">
              Reports
            </Link>
            <Link href="/recommendations" className="text-gray-600 hover:text-blue-600 font-medium transition">
              Health Tips
            </Link>
            
            {/* Doctor Dashboard Link */}
            <Link href="/dashboard" className="text-gray-600 hover:text-blue-600 font-medium transition border-l pl-6 border-gray-300">
              Doctor Dashboard
            </Link>
          </div>
          
        </div>
      </div>
    </nav>
  );
}