import { Button } from "@/components/ui/button";
import { Check, Bot, Zap, Shield, Mic } from "lucide-react";
import { useLocation } from "wouter";

export default function ContentSection() {
  const [, setLocation] = useLocation();

  const benefits = [
    "No setup fees - Open source foundation",
    "Enterprise-grade AI processing",
    "40+ professional voice options",
    "Real-time fact-checking & verification"
  ];

  const stats = [
    { value: "5", label: "AI-Powered Phases", icon: Bot },
    { value: "40+", label: "TTS Voices", icon: Mic },
    { value: "99.9%", label: "Accuracy Rate", icon: Shield },
    { value: "<2s", label: "Processing Time", icon: Zap }
  ];

  return (
    <section className="py-20 bg-white" id="about">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">
              Transform News into 
              <span className="text-blue-600"> YouTube Gold</span>
            </h2>
            <p className="text-lg text-slate-600 mb-8">
              Vertek revolutionizes content creation by intelligently processing raw news 
              into polished, YouTube-ready scripts with professional narration. 
              Powered by Google's most advanced AI models.
            </p>
            
            <div className="space-y-4 mb-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check className="h-3 w-3 text-white" strokeWidth={3} />
                  </div>
                  <span className="text-slate-700">{benefit}</span>
                </div>
              ))}
            </div>
            
            <div className="flex gap-4">
              <Button 
                onClick={() => setLocation('/dashboard')}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 font-semibold"
              >
                Try Vertek Now
              </Button>
              <Button 
                variant="outline" 
                className="border-slate-300 text-slate-700 hover:bg-slate-50 px-6 py-3 font-semibold"
              >
                View Documentation
              </Button>
            </div>
          </div>
          
          <div className="relative">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <div key={index} className="bg-slate-50 rounded-xl p-6 text-center border border-slate-200 hover:shadow-md transition-shadow">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-3">
                    <stat.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mb-1">{stat.value}</div>
                  <div className="text-sm text-slate-600">{stat.label}</div>
                </div>
              ))}
            </div>
            
            {/* Background decoration */}
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-50 to-slate-50 rounded-2xl transform rotate-3"></div>
          </div>
        </div>
      </div>
    </section>
  );
}