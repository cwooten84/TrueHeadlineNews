import { Button } from "@/components/ui/button";
import { Check, Lightbulb } from "lucide-react";

export default function ContentSection() {
  const benefits = [
    "No setup fees or hidden costs",
    "24/7 customer support",
    "30-day money-back guarantee"
  ];

  return (
    <section className="py-20 bg-muted-custom" id="about">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">
              Ready to transform your workflow?
            </h2>
            <p className="text-lg text-secondary mb-8">
              Join thousands of teams who have streamlined their processes and accelerated their growth with our platform. 
              Experience the difference that modern tools can make.
            </p>
            
            <div className="space-y-4 mb-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="h-5 w-5 bg-green-500 rounded-full flex items-center justify-center">
                    <Check className="h-3 w-3 text-white" strokeWidth={3} />
                  </div>
                  <span className="text-slate-700">{benefit}</span>
                </div>
              ))}
            </div>
            
            <Button className="bg-primary-blue hover:bg-primary-blue-dark text-white px-6 py-3 font-semibold">
              Learn More
            </Button>
          </div>
          
          <div className="relative">
            <div className="aspect-square bg-gradient-to-br from-primary-blue/20 to-blue-400/20 rounded-2xl flex items-center justify-center">
              <div className="text-center">
                <div className="h-24 w-24 bg-primary-blue/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lightbulb className="h-12 w-12 text-primary-blue" />
                </div>
                <p className="text-secondary text-sm">Placeholder for image or graphic</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
