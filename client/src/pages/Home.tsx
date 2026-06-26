import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MessageCircle, Settings, LogOut, LogIn, ArrowRight } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Navigation Bar */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-xl font-bold text-white">FAQ</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">FAQ Chatbot</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated && user ? (
              <>
                <Button
                  onClick={() => navigate("/chat")}
                  className="gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat
                </Button>
                {user.role === "admin" && (
                  <Button
                    onClick={() => navigate("/admin")}
                    variant="outline"
                    className="gap-2"
                  >
                    <Settings className="w-4 h-4" />
                    Admin
                  </Button>
                )}
                <Button
                  onClick={logout}
                  variant="outline"
                  className="gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </Button>
              </>
            ) : (
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                <LogIn className="w-4 h-4" />
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-slate-900 dark:text-white mb-6">
            Intelligent FAQ Assistant
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-8">
            Get instant answers to your questions powered by advanced NLP and similarity matching.
            Our intelligent chatbot understands your queries and provides accurate, relevant responses.
          </p>
          {isAuthenticated && user ? (
            <Button
              onClick={() => navigate("/chat")}
              size="lg"
              className="gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-lg px-8"
            >
              Start Chatting
              <ArrowRight className="w-5 h-5" />
            </Button>
          ) : (
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              size="lg"
              className="gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-lg px-8"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </Button>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="p-8 hover:shadow-lg transition-shadow border border-slate-200 dark:border-slate-700">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-4">
              <MessageCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Natural Conversations
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Chat naturally and get instant answers. Our NLP engine understands context and nuance.
            </p>
          </Card>

          <Card className="p-8 hover:shadow-lg transition-shadow border border-slate-200 dark:border-slate-700">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-4">
              <span className="text-xl">⚡</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Lightning Fast
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Get answers instantly with our optimized similarity matching algorithm.
            </p>
          </Card>

          <Card className="p-8 hover:shadow-lg transition-shadow border border-slate-200 dark:border-slate-700">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-4">
              <span className="text-xl">🎯</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Confidence Scores
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              See how confident our system is in each answer with transparency metrics.
            </p>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">15+</p>
            <p className="text-slate-600 dark:text-slate-400 mt-2">FAQ Topics</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">85%</p>
            <p className="text-slate-600 dark:text-slate-400 mt-2">Avg. Confidence</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-green-600 dark:text-green-400">24/7</p>
            <p className="text-slate-600 dark:text-slate-400 mt-2">Available</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-orange-600 dark:text-orange-400">0ms</p>
            <p className="text-slate-600 dark:text-slate-400 mt-2">Response Time</p>
          </div>
        </div>
      </div>
    </div>
  );
}
