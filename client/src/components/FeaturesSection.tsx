import { Card, CardContent } from "@/components/ui/card";
import { Zap, Heart, Shield } from "lucide-react";

export default function FeaturesSection() {
  const features = [
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Optimized for performance with modern build tools and best practices."
    },
    {
      icon: Heart,
      title: "Developer Friendly",
      description: "Built with developers in mind, featuring clean code and great documentation."
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with 99.9% uptime and regular updates."
    }
  ];

  return (
    <section className="py-20 bg-white" id="features">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            Everything you need to get started
          </h2>
          <p className="text-lg text-secondary">
            Powerful features designed to help you build better, faster, and more efficiently.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <Card 
                key={index}
                className="text-center p-6 border border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all duration-200"
              >
                <CardContent className="pt-6">
                  <div className="h-12 w-12 bg-primary-blue/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="h-6 w-6 text-primary-blue" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-secondary">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
