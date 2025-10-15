import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useToast } from './hooks/useToast';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { HomePage } from './pages/HomePage';
import { ChatbotPage } from './pages/ChatbotPage';
import { MedicineInfoPage } from './pages/MedicineInfoPage';

function AppContent() {
  const { user, isLoading } = useAuth();
  const { showToast, ToastContainer } = useToast();
  const [currentPage, setCurrentPage] = useState<'home' | 'chatbot' | 'medicine'>('home');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LandingPage onLoginSuccess={() => {}} showToast={showToast} />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1">
        {currentPage === 'home' && <HomePage onNavigate={setCurrentPage} />}
        {currentPage === 'chatbot' && <ChatbotPage showToast={showToast} />}
        {currentPage === 'medicine' && <MedicineInfoPage showToast={showToast} />}
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
