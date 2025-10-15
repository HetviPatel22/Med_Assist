import { Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-green-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-green-600" fill="currentColor" />
            <span className="font-semibold text-gray-800">MedAssist</span>
          </div>

          <div className="flex gap-6 text-sm text-gray-600">
            <button className="hover:text-green-600 transition-colors">About</button>
            <button className="hover:text-green-600 transition-colors">Contact</button>
            <button className="hover:text-green-600 transition-colors">Privacy</button>
          </div>

          <p className="text-sm text-gray-500">
            © 2025 MedAssist. Your health companion.
          </p>
        </div>
      </div>
    </footer>
  );
};
