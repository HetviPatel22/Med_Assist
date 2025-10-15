import { Heart, MessageSquare, Camera, Activity, Clock, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export const HomePage = ({ onNavigate }: HomePageProps) => {
  const { user } = useAuth();

  const features = [
    {
      icon: MessageSquare,
      title: 'AI Medical Chatbot',
      description: 'Get instant health advice by describing your symptoms',
      color: 'green',
      action: () => onNavigate('chatbot'),
    },
    {
      icon: Camera,
      title: 'Medicine Scanner',
      description: 'Upload photos to identify medicines and get detailed information',
      color: 'blue',
      action: () => onNavigate('medicine'),
    },
  ];

  const benefits = [
    {
      icon: Clock,
      title: '24/7 Availability',
      description: 'Access health guidance anytime, anywhere',
    },
    {
      icon: Shield,
      title: 'Reliable Information',
      description: 'Evidence-based medical recommendations',
    },
    {
      icon: Activity,
      title: 'Personalized Care',
      description: 'Tailored health advice based on your symptoms',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gradient-to-br from-green-50 via-white to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Heart className="w-12 h-12 text-green-600" fill="currentColor" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Welcome back, {user?.username}!
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your personal health assistant is ready to help you with medical advice and medicine information
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <button
                key={index}
                onClick={feature.action}
                className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-8 border border-green-100 hover:border-green-300 text-left"
              >
                <div className="flex items-start gap-6">
                  <div
                    className={`w-16 h-16 rounded-2xl bg-${feature.color}-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className={`w-8 h-8 text-${feature.color}-600`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-green-700 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    <div className="mt-4 flex items-center gap-2 text-green-600 font-semibold group-hover:gap-3 transition-all">
                      <span>Get Started</span>
                      <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 border border-green-100 mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Why Choose MedAssist?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl shadow-xl p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Need Immediate Help?</h2>
          <p className="text-green-100 mb-6 max-w-2xl mx-auto">
            Start a conversation with our AI chatbot or scan your medicine for instant information
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('chatbot')}
              className="bg-white text-green-700 px-8 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors"
            >
              Talk to Chatbot
            </button>
            <button
              onClick={() => onNavigate('medicine')}
              className="bg-green-800 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-900 transition-colors"
            >
              Scan Medicine
            </button>
          </div>
        </div>

        <div className="mt-12 bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
              <span className="text-yellow-600 font-bold">⚠</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Important Disclaimer</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                MedAssist provides general health information and should not replace professional
                medical advice, diagnosis, or treatment. Always consult with qualified healthcare
                providers for medical concerns. In case of emergency, call your local emergency
                services immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
