import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative py-20 sm:py-32 bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight mb-6">
            Build Something{" "}
            <span className="text-primary-blue">Amazing</span>
          </h1>
          <p className="text-lg sm:text-xl text-secondary mb-10 max-w-2xl mx-auto leading-relaxed">
            Create beautiful, responsive websites with our modern design system. 
            Fast, accessible, and built for the future.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg"
              className="bg-primary-blue hover:bg-primary-blue-dark text-white px-8 py-4 text-lg font-semibold transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl"
            >
              Get Started Free
            </Button>
            <Button 
              variant="ghost" 
              size="lg"
              className="text-secondary hover:text-slate-900 px-8 py-4 text-lg font-semibold transition-colors duration-200"
            >
              <span>Watch Demo</span>
              <Play className="ml-2 h-5 w-5" />
            </Button>
          </div>
          
          {/* Social Proof */}
          <div className="mt-16 pt-8 border-t border-slate-200">
            <p className="text-sm text-secondary mb-6">Trusted by teams at</p>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
              <div className="h-8 w-24 bg-slate-200 rounded"></div>
              <div className="h-8 w-24 bg-slate-200 rounded"></div>
              <div className="h-8 w-24 bg-slate-200 rounded"></div>
              <div className="h-8 w-24 bg-slate-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-primary-blue/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-400/5 rounded-full blur-3xl"></div>
      </div>
    </section>
  );
}
