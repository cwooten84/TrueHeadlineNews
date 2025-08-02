import { Bot, Github, Twitter, Linkedin } from "lucide-react";

export default function Footer() {
  const footerSections = [
    {
      title: "Product",
      links: [
        { label: "Features", href: "#features" },
        { label: "Dashboard", href: "/dashboard" },
        { label: "Documentation", href: "#docs" },
        { label: "API Reference", href: "#api" }
      ]
    },
    {
      title: "AI Technology",
      links: [
        { label: "Vertex AI", href: "#vertex" },
        { label: "Gemini TTS", href: "#gemini" },
        { label: "Fact Checking", href: "#factcheck" },
        { label: "News APIs", href: "#newsapi" }
      ]
    },
    {
      title: "Resources", 
      links: [
        { label: "Setup Guide", href: "#setup" },
        { label: "GitHub", href: "#github" },
        { label: "Community", href: "#community" },
        { label: "Support", href: "#support" }
      ]
    }
  ];

  return (
    <footer className="bg-slate-900 text-white py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <Bot className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold">VERTEK</span>
              <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full">
                v1.0
              </span>
            </div>
            <p className="text-slate-400 text-sm mb-6">
              AI-powered news aggregation and script generation platform. 
              Transform headlines into YouTube-ready content with cutting-edge artificial intelligence.
            </p>
            
            {/* Tech Stack Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded">
                Vertex AI
              </span>
              <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded">
                React
              </span>
              <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded">
                Node.js
              </span>
            </div>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              <a 
                href="#github" 
                className="text-slate-400 hover:text-white transition-colors duration-200"
                aria-label="GitHub"
              >
                <Github className="h-5 w-5" />
              </a>
              <a 
                href="#twitter" 
                className="text-slate-400 hover:text-white transition-colors duration-200"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a 
                href="#linkedin" 
                className="text-slate-400 hover:text-white transition-colors duration-200"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="font-semibold mb-4 text-blue-300">{section.title}</h4>
              <ul className="space-y-2 text-sm">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <a 
                      href={link.href} 
                      className="text-slate-400 hover:text-white transition-colors duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        {/* Bottom Bar */}
        <div className="border-t border-slate-800 pt-8 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-400 text-sm">
              © 2024 Vertek. Built with ❤️ using Vertex AI, React, and Node.js. Open source.
            </p>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <span className="text-slate-500 text-xs">
                🚀 Powered by Google Vertex AI
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}