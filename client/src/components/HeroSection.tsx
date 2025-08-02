import { Button } from "@/components/ui/button";
import { Bot, TrendingUp, Mic, Play, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function HeroSection() {
  const [, setLocation] = useLocation();

  return (
    <section className="relative py-20 sm:py-32 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          {/* Logo/Brand */}
          <div className="flex justify-center items-center mb-6">
            <Bot className="h-12 w-12 text-blue-400 mr-3" />
            <h1 className="text-3xl font-bold text-white">VERTEK</h1>
          </div>
          
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight mb-6">
            AI-Powered News{" "}
            <span className="text-blue-400">Revolution</span>
          </h2>
          
          <p className="text-lg sm:text-xl text-blue-100 mb-10 max-w-3xl mx-auto leading-relaxed">
            Transform news into YouTube-ready content with Vertex AI. Aggregate headlines, 
            fact-check articles, generate compliant scripts, and create professional 
            voice narration - all powered by cutting-edge artificial intelligence.
          </p>
          
          {/* Key Features Pills */}
          <div className="flex flex-wrap gap-3 justify-center mb-12">
            <div className="flex items-center bg-blue-900/30 backdrop-blur-sm border border-blue-400/20 rounded-full px-4 py-2">
              <TrendingUp className="h-4 w-4 text-blue-400 mr-2" />
              <span className="text-blue-100 text-sm">AI Trend Analysis</span>
            </div>
            <div className="flex items-center bg-blue-900/30 backdrop-blur-sm border border-blue-400/20 rounded-full px-4 py-2">
              <Bot className="h-4 w-4 text-blue-400 mr-2" />
              <span className="text-blue-100 text-sm">Fact Checking</span>
            </div>
            <div className="flex items-center bg-blue-900/30 backdrop-blur-sm border border-blue-400/20 rounded-full px-4 py-2">
              <Mic className="h-4 w-4 text-blue-400 mr-2" />
              <span className="text-blue-100 text-sm">40+ TTS Voices</span>
            </div>
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg"
              onClick={() => setLocation('/dashboard')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 text-lg font-semibold transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl border-0"
            >
              Launch Dashboard
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-blue-400/30 text-blue-100 hover:bg-blue-900/20 px-8 py-4 text-lg font-semibold transition-colors duration-200"
            >
              <Play className="mr-2 h-5 w-5" />
              Watch Demo
            </Button>
          </div>
          
          {/* Process Flow */}
          <div className="mt-20 pt-8 border-t border-blue-400/20">
            <p className="text-sm text-blue-200 mb-8">5-Phase AI Pipeline</p>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-400 font-bold">1</span>
                </div>
                <p className="text-blue-100 text-sm">News Gathering</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-400 font-bold">2</span>
                </div>
                <p className="text-blue-100 text-sm">Fact Checking</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-400 font-bold">3</span>
                </div>
                <p className="text-blue-100 text-sm">Content Enhancement</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-400 font-bold">4</span>
                </div>
                <p className="text-blue-100 text-sm">Script Generation</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-blue-400 font-bold">5</span>
                </div>
                <p className="text-blue-100 text-sm">Media Creation</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl"></div>
      </div>
    </section>
  );
}