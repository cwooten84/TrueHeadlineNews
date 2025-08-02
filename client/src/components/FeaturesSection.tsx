import { Card, CardContent } from "@/components/ui/card";
import { 
  Bot, 
  TrendingUp, 
  Shield, 
  FileText, 
  Mic, 
  Image,
  Zap,
  CheckCircle,
  Globe,
  Clock
} from "lucide-react";

export default function FeaturesSection() {
  const phases = [
    {
      phase: "Phase 1",
      title: "News Gathering & Ranking",
      description: "AI-powered aggregation from multiple sources with intelligent trend scoring",
      features: [
        { icon: Globe, text: "Multi-source aggregation (Google News, NewsAPI, GNews)" },
        { icon: TrendingUp, text: "AI trend analysis with 1-10 scoring" },
        { icon: Zap, text: "Real-time search with custom filters" }
      ],
      color: "blue"
    },
    {
      phase: "Phase 2", 
      title: "Article Collection & Fact-Checking",
      description: "Comprehensive fact-checking with multiple verification layers",
      features: [
        { icon: Bot, text: "Intelligent web scraping for full articles" },
        { icon: Shield, text: "Multi-layer fact-checking with Vertex AI" },
        { icon: CheckCircle, text: "Credibility scoring and verification details" }
      ],
      color: "green"
    },
    {
      phase: "Phase 3",
      title: "Content Enhancement", 
      description: "AI-generated context and backstories for deeper understanding",
      features: [
        { icon: FileText, text: "200-word AI-generated backstories" },
        { icon: Clock, text: "Historical analysis and significance" },
        { icon: Bot, text: "RAG-powered content enrichment" }
      ],
      color: "purple"
    },
    {
      phase: "Phase 4",
      title: "Script Generation & Compliance",
      description: "YouTube-compliant scripts with quality assurance",
      features: [
        { icon: FileText, text: "Multiple tone options (professional, conversational)" },
        { icon: Shield, text: "YouTube compliance checking" },
        { icon: TrendingUp, text: "Quality scoring (1-100) with suggestions" }
      ],
      color: "orange"
    },
    {
      phase: "Phase 5",
      title: "Visual & Audio Integration",
      description: "Professional media generation with 40+ voice options",
      features: [
        { icon: Mic, text: "40 US voice options for text-to-speech" },
        { icon: Image, text: "AI-generated image prompts" },
        { icon: Zap, text: "Batch export for production workflows" }
      ],
      color: "pink"
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: "border-blue-500/20 bg-blue-50/50 text-blue-600",
      green: "border-green-500/20 bg-green-50/50 text-green-600", 
      purple: "border-purple-500/20 bg-purple-50/50 text-purple-600",
      orange: "border-orange-500/20 bg-orange-50/50 text-orange-600",
      pink: "border-pink-500/20 bg-pink-50/50 text-pink-600"
    };
    return colors[color as keyof typeof colors];
  };

  return (
    <section className="py-20 bg-slate-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
            Complete AI-Powered Pipeline
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            From raw news to polished YouTube content in 5 intelligent phases, 
            powered by Google Vertex AI and Gemini
          </p>
        </div>

        <div className="grid gap-8 max-w-6xl mx-auto">
          {phases.map((phase, index) => (
            <Card key={index} className="border-2 border-slate-200 hover:shadow-lg transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="flex flex-col lg:flex-row gap-6">
                  <div className="lg:w-1/3">
                    <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${getColorClasses(phase.color)}`}>
                      {phase.phase}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">
                      {phase.title}
                    </h3>
                    <p className="text-slate-600">
                      {phase.description}
                    </p>
                  </div>
                  
                  <div className="lg:w-2/3">
                    <div className="grid gap-4">
                      {phase.features.map((feature, featureIndex) => (
                        <div key={featureIndex} className="flex items-center gap-3">
                          <div className="flex-shrink-0">
                            <feature.icon className="h-5 w-5 text-slate-600" />
                          </div>
                          <span className="text-slate-700">{feature.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tech Stack */}
        <div className="mt-20 text-center">
          <h3 className="text-2xl font-bold text-slate-900 mb-8">
            Powered by Leading AI Technology
          </h3>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-70">
            <div className="flex items-center gap-2">
              <Bot className="h-6 w-6 text-blue-600" />
              <span className="font-semibold text-slate-700">Google Vertex AI</span>
            </div>
            <div className="flex items-center gap-2">
              <Mic className="h-6 w-6 text-green-600" />
              <span className="font-semibold text-slate-700">Gemini TTS</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-red-600" />
              <span className="font-semibold text-slate-700">Fact Check API</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-6 w-6 text-purple-600" />
              <span className="font-semibold text-slate-700">NewsAPI</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}