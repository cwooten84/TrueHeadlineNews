import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Bot } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useLocation } from "wouter";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [, setLocation] = useLocation();

  const navItems = [
    { label: "Features", href: "#features" },
    { label: "Dashboard", href: "/dashboard" },
    { label: "About", href: "#about" },
    { label: "Documentation", href: "#docs" },
  ];

  const handleNavigation = (href: string) => {
    if (href.startsWith('#')) {
      // Scroll to section
      const element = document.querySelector(href);
      element?.scrollIntoView({ behavior: 'smooth' });
    } else {
      // Navigate to route
      setLocation(href);
    }
    setIsOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/20 bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-slate-900/80">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <Bot className="h-8 w-8 text-blue-400" />
            <span className="text-xl font-bold text-white">VERTEK</span>
            <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full">
              AI-Powered
            </span>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleNavigation(item.href)}
                className="text-sm font-medium text-blue-100 hover:text-white transition-colors duration-200 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>
          
          {/* Desktop CTA Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Button 
              variant="ghost" 
              className="text-sm font-medium text-blue-100 hover:text-white hover:bg-blue-900/30"
            >
              Sign In
            </Button>
            <Button 
              onClick={() => setLocation('/dashboard')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm font-medium border-0"
            >
              Launch App
            </Button>
          </div>
          
          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-blue-100 hover:text-white hover:bg-blue-900/30">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-slate-900 border-slate-700">
              <div className="flex flex-col space-y-4 mt-8">
                <div className="flex items-center space-x-3 mb-6">
                  <Bot className="h-6 w-6 text-blue-400" />
                  <span className="text-lg font-bold text-white">VERTEK</span>
                </div>
                
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleNavigation(item.href)}
                    className="text-left text-lg font-medium text-blue-100 hover:text-white transition-colors duration-200"
                  >
                    {item.label}
                  </button>
                ))}
                
                <div className="flex flex-col space-y-3 pt-6 border-t border-slate-700">
                  <Button variant="ghost" className="justify-start text-blue-100 hover:text-white hover:bg-blue-900/30">
                    Sign In
                  </Button>
                  <Button 
                    onClick={() => {
                      setLocation('/dashboard');
                      setIsOpen(false);
                    }}
                    className="justify-start bg-blue-500 hover:bg-blue-600 border-0"
                  >
                    Launch App
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}