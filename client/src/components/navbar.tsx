import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Car, Menu, X } from "lucide-react";
import AuthModal from "@/components/auth-modal";
import { authService } from "@/lib/auth";

export default function Navbar() {
  const [location] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authModalType, setAuthModalType] = useState<'login' | 'signup' | null>(null);
  
  const { user } = authService.getAuth();
  const isAuthenticated = authService.isAuthenticated();
  const isAdmin = authService.isAdmin();

  const handleLogout = () => {
    authService.clearAuth();
    window.location.href = '/';
  };

  return (
    <>
      <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center cursor-pointer">
                <Car className="h-8 w-8 text-primary mr-2" />
                <h1 className="text-2xl font-bold text-primary">AutoAuction GM</h1>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/">
                <span className={`font-medium transition-colors cursor-pointer ${
                  location === '/' 
                    ? 'text-primary' 
                    : 'text-foreground hover:text-primary'
                }`}>
                  Browse Cars
                </span>
              </Link>
              <a href="#how-it-works" className="text-foreground hover:text-primary font-medium transition-colors">
                How It Works
              </a>
              <a href="#contact" className="text-foreground hover:text-primary font-medium transition-colors">
                Contact
              </a>
            </nav>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-muted-foreground">
                    Welcome, {user?.firstName}
                  </span>
                  <Link href="/dashboard">
                    <Button variant="outline" size="sm" data-testid="button-dashboard">
                      Dashboard
                    </Button>
                  </Link>
                  {isAdmin && (
                    <Link href="/admin">
                      <Button variant="secondary" size="sm" data-testid="button-admin">
                        Admin
                      </Button>
                    </Link>
                  )}
                  <Button variant="ghost" size="sm" onClick={handleLogout} data-testid="button-logout">
                    Logout
                  </Button>
                </div>
              ) : (
                <>
                  <Button 
                    variant="ghost" 
                    onClick={() => setAuthModalType('login')}
                    data-testid="button-login"
                  >
                    Login
                  </Button>
                  <Button 
                    onClick={() => setAuthModalType('signup')}
                    data-testid="button-signup"
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                data-testid="button-menu"
              >
                {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden border-t border-border py-4">
              <div className="flex flex-col space-y-4">
                <Link href="/">
                  <span className="text-foreground hover:text-primary font-medium cursor-pointer">Browse Cars</span>
                </Link>
                <a href="#how-it-works" className="text-foreground hover:text-primary font-medium">
                  How It Works
                </a>
                <a href="#contact" className="text-foreground hover:text-primary font-medium">
                  Contact
                </a>
                
                {isAuthenticated ? (
                  <div className="flex flex-col space-y-2 pt-4 border-t border-border">
                    <span className="text-sm text-muted-foreground">Welcome, {user?.firstName}</span>
                    <Link href="/dashboard">
                      <Button variant="outline" size="sm" className="w-full justify-start">
                        Dashboard
                      </Button>
                    </Link>
                    {isAdmin && (
                      <Link href="/admin">
                        <Button variant="secondary" size="sm" className="w-full justify-start">
                          Admin
                        </Button>
                      </Link>
                    )}
                    <Button variant="ghost" size="sm" onClick={handleLogout} className="w-full justify-start">
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col space-y-2 pt-4 border-t border-border">
                    <Button variant="ghost" onClick={() => setAuthModalType('login')} className="w-full justify-start">
                      Login
                    </Button>
                    <Button onClick={() => setAuthModalType('signup')} className="w-full justify-start">
                      Sign Up
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      <AuthModal 
        type={authModalType} 
        onClose={() => setAuthModalType(null)} 
      />
    </>
  );
}
