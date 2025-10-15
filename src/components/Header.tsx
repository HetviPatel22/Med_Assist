import { Heart, MessageSquare, Camera, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Header = ({ currentPage, onNavigate }: HeaderProps) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="bg-white shadow-sm border-b border-green-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('home')}>
            <Heart className="w-8 h-8 text-green-600" fill="currentColor" />
            <span className="text-xl font-bold text-gray-800">MedAssist</span>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => onNavigate('home')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                currentPage === 'home'
                  ? 'bg-green-50 text-green-700 font-medium'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Heart className="w-5 h-5" />
              <span>Home</span>
            </button>
            <button
              onClick={() => onNavigate('chatbot')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                currentPage === 'chatbot'
                  ? 'bg-green-50 text-green-700 font-medium'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span>Chatbot</span>
            </button>
            <button
              onClick={() => onNavigate('medicine')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                currentPage === 'medicine'
                  ? 'bg-green-50 text-green-700 font-medium'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Camera className="w-5 h-5" />
              <span>Medicine Info</span>
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 hidden sm:block">
              Welcome, {user.username}
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <nav className="md:hidden flex items-center gap-2 pb-3 overflow-x-auto">
          <button
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              currentPage === 'home'
                ? 'bg-green-50 text-green-700 font-medium'
                : 'text-gray-600 hover:text-green-600'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Home</span>
          </button>
          <button
            onClick={() => onNavigate('chatbot')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              currentPage === 'chatbot'
                ? 'bg-green-50 text-green-700 font-medium'
                : 'text-gray-600 hover:text-green-600'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chatbot</span>
          </button>
          <button
            onClick={() => onNavigate('medicine')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              currentPage === 'medicine'
                ? 'bg-green-50 text-green-700 font-medium'
                : 'text-gray-600 hover:text-green-600'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Medicine Info</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
