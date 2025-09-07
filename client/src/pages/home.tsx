import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import CarCard from "@/components/car-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import type { Car } from "@shared/schema";

export default function Home() {
  const [filters, setFilters] = useState({
    make: '',
    model: '',
    year: '',
    maxPrice: '',
  });
  const { toast } = useToast();

  const { data: featuredCars = [], isLoading: featuredLoading } = useQuery<Car[]>({
    queryKey: ['/api/cars/featured'],
  });

  const { data: allCars = [], isLoading: carsLoading } = useQuery<Car[]>({
    queryKey: ['/api/cars', filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (filters.make && filters.make !== 'all') searchParams.set('make', filters.make);
      if (filters.model && filters.model !== 'all') searchParams.set('model', filters.model);
      if (filters.year && filters.year !== 'all') searchParams.set('year', filters.year);
      if (filters.maxPrice && filters.maxPrice !== 'all') searchParams.set('maxPrice', filters.maxPrice);
      
      const url = `/api/cars${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch cars');
      return response.json();
    },
  });

  const handleSearch = () => {
    // The query will automatically refetch when filters change
    toast({
      title: "Search Updated",
      description: "Showing cars matching your criteria.",
    });
  };

  const handleSaveCar = async (carId: string) => {
    if (!authService.isAuthenticated()) {
      toast({
        title: "Login Required",
        description: "Please login to save cars.",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiRequest('POST', '/api/saved-cars', { carId }, authService.getAuthHeaders());
      toast({
        title: "Car Saved",
        description: "Car has been added to your saved list.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save car.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground py-16" data-testid="section-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-hero-title">
              Find Your Perfect Car from US Auctions
            </h2>
            <p className="text-xl md:text-2xl text-primary-foreground/90 max-w-3xl mx-auto" data-testid="text-hero-subtitle">
              Browse thousands of quality used vehicles from trusted US auction houses. 
              Perfect for Gambian buyers looking for reliable, affordable cars.
            </p>
          </div>

          {/* Search Bar */}
          <div className="bg-card rounded-lg p-6 shadow-lg max-w-5xl mx-auto" data-testid="section-search">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Make</label>
                <Select value={filters.make} onValueChange={(value) => setFilters(prev => ({ ...prev, make: value }))}>
                  <SelectTrigger data-testid="select-make">
                    <SelectValue placeholder="Any Make" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Make</SelectItem>
                    <SelectItem value="Toyota">Toyota</SelectItem>
                    <SelectItem value="Honda">Honda</SelectItem>
                    <SelectItem value="Ford">Ford</SelectItem>
                    <SelectItem value="Chevrolet">Chevrolet</SelectItem>
                    <SelectItem value="Nissan">Nissan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Model</label>
                <Select value={filters.model} onValueChange={(value) => setFilters(prev => ({ ...prev, model: value }))}>
                  <SelectTrigger data-testid="select-model">
                    <SelectValue placeholder="Any Model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Model</SelectItem>
                    <SelectItem value="Camry">Camry</SelectItem>
                    <SelectItem value="Accord">Accord</SelectItem>
                    <SelectItem value="F-150">F-150</SelectItem>
                    <SelectItem value="Malibu">Malibu</SelectItem>
                    <SelectItem value="Altima">Altima</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Year</label>
                <Select value={filters.year} onValueChange={(value) => setFilters(prev => ({ ...prev, year: value }))}>
                  <SelectTrigger data-testid="select-year">
                    <SelectValue placeholder="Any Year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Year</SelectItem>
                    <SelectItem value="2020">2020+</SelectItem>
                    <SelectItem value="2015">2015-2019</SelectItem>
                    <SelectItem value="2010">2010-2014</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Max Price</label>
                <Select value={filters.maxPrice} onValueChange={(value) => setFilters(prev => ({ ...prev, maxPrice: value }))}>
                  <SelectTrigger data-testid="select-price">
                    <SelectValue placeholder="Any Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Price</SelectItem>
                    <SelectItem value="10000">Under $10,000</SelectItem>
                    <SelectItem value="20000">Under $20,000</SelectItem>
                    <SelectItem value="30000">Under $30,000</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="mt-6 text-center">
              <Button 
                onClick={handleSearch}
                className="bg-accent text-accent-foreground px-8 py-3 rounded-md font-semibold text-lg hover:bg-accent/90 transition-colors"
                data-testid="button-search"
              >
                <Search className="mr-2 h-5 w-5" />
                Search Cars
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Cars Section */}
      <section className="py-16 bg-background" data-testid="section-featured">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-foreground mb-4" data-testid="text-featured-title">
              Featured Auction Cars
            </h3>
            <p className="text-xl text-muted-foreground" data-testid="text-featured-subtitle">
              Hand-picked vehicles from top US auction houses
            </p>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-card rounded-lg h-96 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="grid-featured-cars">
              {featuredCars.map((car) => (
                <CarCard 
                  key={car.id} 
                  car={car} 
                  onSave={handleSaveCar}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Button 
              variant="secondary"
              className="px-8 py-3 rounded-md font-semibold text-lg"
              data-testid="button-view-all"
            >
              View All Cars
              <Search className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-muted" id="how-it-works" data-testid="section-how-it-works">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-foreground mb-4" data-testid="text-how-it-works-title">
              How It Works
            </h3>
            <p className="text-xl text-muted-foreground" data-testid="text-how-it-works-subtitle">
              Simple steps to get your dream car from US auctions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8" data-testid="grid-steps">
            <div className="text-center" data-testid="step-1">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-3">Browse & Search</h4>
              <p className="text-muted-foreground">
                Search our extensive database of cars from major US auction houses. Filter by make, model, year, and price to find your perfect match.
              </p>
            </div>
            <div className="text-center" data-testid="step-2">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-3">Submit Request</h4>
              <p className="text-muted-foreground">
                Found a car you like? Submit a purchase request or demand for a specific vehicle. Our team will handle the auction bidding process.
              </p>
            </div>
            <div className="text-center" data-testid="step-3">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h4 className="text-xl font-semibold text-foreground mb-3">Get Your Car</h4>
              <p className="text-muted-foreground">
                Once purchased, we'll handle inspection, documentation, and shipping arrangements to get your car delivered to Gambia safely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground" data-testid="section-cta">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-cta-title">
            Can't Find What You're Looking For?
          </h3>
          <p className="text-xl mb-8 text-accent-foreground/90" data-testid="text-cta-subtitle">
            Submit a demand request and we'll find the perfect car for you at the next auction.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              className="bg-card text-foreground hover:bg-card/90 transition-colors"
              data-testid="button-request-car"
            >
              <Plus className="mr-2 h-5 w-5" />
              Request Specific Car
            </Button>
            <Button 
              variant="outline"
              className="border-2 border-accent-foreground text-accent-foreground hover:bg-accent-foreground hover:text-accent transition-colors"
              data-testid="button-contact"
            >
              <Phone className="mr-2 h-5 w-5" />
              Contact Us
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12" id="contact" data-testid="section-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h5 className="text-lg font-semibold text-foreground mb-4" data-testid="text-footer-brand">
                AutoAuction GM
              </h5>
              <p className="text-muted-foreground mb-4" data-testid="text-footer-description">
                Your trusted partner for importing quality used cars from US auctions to Gambia.
              </p>
            </div>
            <div>
              <h6 className="font-semibold text-foreground mb-4">Browse</h6>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">All Cars</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Featured Cars</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Popular Makes</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Under $20k</a></li>
              </ul>
            </div>
            <div>
              <h6 className="font-semibold text-foreground mb-4">Services</h6>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Car Request</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Shipping Info</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Inspection</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Documentation</a></li>
              </ul>
            </div>
            <div>
              <h6 className="font-semibold text-foreground mb-4">Support</h6>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground" data-testid="text-footer-copyright">
            <p>&copy; 2024 AutoAuction GM. All rights reserved. | Connecting Gambian buyers with US auction cars.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
