import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MapPin, Gauge, Palette, Calendar, Building, Heart, MessageSquare } from "lucide-react";
import { authService } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Car } from "@shared/schema";
import { useState } from "react";

export default function CarDetails() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');

  const { data: car, isLoading } = useQuery<Car>({
    queryKey: ['/api/cars', id],
    enabled: !!id,
  });

  const purchaseRequestMutation = useMutation({
    mutationFn: async (data: { carId: string; message: string }) => {
      const response = await apiRequest('POST', '/api/purchase-requests', data, authService.getAuthHeaders());
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Request Submitted",
        description: "Your purchase request has been submitted successfully.",
      });
      setIsRequestDialogOpen(false);
      setRequestMessage('');
      queryClient.invalidateQueries({ queryKey: ['/api/purchase-requests'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit request.",
        variant: "destructive",
      });
    },
  });

  const saveCarMutation = useMutation({
    mutationFn: async (carId: string) => {
      const response = await apiRequest('POST', '/api/saved-cars', { carId }, authService.getAuthHeaders());
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Car Saved",
        description: "Car has been added to your saved list.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/saved-cars'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save car.",
        variant: "destructive",
      });
    },
  });

  const handlePurchaseRequest = () => {
    if (!authService.isAuthenticated()) {
      toast({
        title: "Login Required",
        description: "Please login to submit a purchase request.",
        variant: "destructive",
      });
      return;
    }

    if (!car) return;

    purchaseRequestMutation.mutate({
      carId: car.id,
      message: requestMessage,
    });
  };

  const handleSaveCar = () => {
    if (!authService.isAuthenticated()) {
      toast({
        title: "Login Required",
        description: "Please login to save cars.",
        variant: "destructive",
      });
      return;
    }

    if (!car) return;
    saveCarMutation.mutate(car.id);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="bg-muted rounded-lg h-96" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-muted rounded-lg h-64" />
              <div className="bg-muted rounded-lg h-64" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12" data-testid="text-car-not-found">
            <h1 className="text-2xl font-bold text-foreground mb-4">Car Not Found</h1>
            <p className="text-muted-foreground mb-8">The car you're looking for doesn't exist or has been removed.</p>
            <Button onClick={() => setLocation('/')} data-testid="button-back-home">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const formatPrice = (price: string) => {
    const numPrice = parseFloat(price);
    return {
      usd: numPrice.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
      gmd: `≈ ${(numPrice * 50).toLocaleString()} GMD` // Approximate conversion rate
    };
  };

  const { usd, gmd } = formatPrice(car.price);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="car-details-container">
        {/* Car Image */}
        <div className="mb-8">
          <img 
            src={car.imageUrl || "https://images.unsplash.com/photo-1550355291-bbee04a92027?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=600"} 
            alt={`${car.year} ${car.make} ${car.model}`}
            className="w-full h-96 object-cover rounded-lg shadow-lg"
            data-testid="img-car-main"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Car Information */}
          <Card data-testid="card-car-info">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-car-title">
                    {car.year} {car.make} {car.model}
                  </h1>
                  {car.featured && (
                    <Badge variant="default" data-testid="badge-featured">
                      Featured
                    </Badge>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSaveCar}
                  disabled={saveCarMutation.isPending}
                  data-testid="button-save-car"
                >
                  <Heart className="h-4 w-4 mr-2" />
                  Save Car
                </Button>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center text-muted-foreground" data-testid="text-car-mileage">
                  <Gauge className="h-5 w-5 mr-3" />
                  <span>{car.mileage.toLocaleString()} miles</span>
                </div>
                <div className="flex items-center text-muted-foreground" data-testid="text-car-location">
                  <MapPin className="h-5 w-5 mr-3" />
                  <span>{car.auctionHouse} - {car.location}</span>
                </div>
                <div className="flex items-center text-muted-foreground" data-testid="text-car-color">
                  <Palette className="h-5 w-5 mr-3" />
                  <span>{car.color}</span>
                </div>
                <div className="flex items-center text-muted-foreground" data-testid="text-car-year">
                  <Calendar className="h-5 w-5 mr-3" />
                  <span>{car.year}</span>
                </div>
                <div className="flex items-center text-muted-foreground" data-testid="text-car-auction">
                  <Building className="h-5 w-5 mr-3" />
                  <span>{car.auctionHouse}</span>
                </div>
              </div>

              {car.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-foreground mb-2">Description</h3>
                  <p className="text-muted-foreground" data-testid="text-car-description">
                    {car.description}
                  </p>
                </div>
              )}

              <div className="border-t border-border pt-6">
                <div className="mb-4">
                  <span className="text-3xl font-bold text-foreground" data-testid="text-car-price-usd">
                    {usd}
                  </span>
                  <p className="text-lg text-muted-foreground" data-testid="text-car-price-gmd">
                    {gmd}
                  </p>
                </div>

                <Badge 
                  variant={car.status === 'available' ? 'default' : 'secondary'}
                  className="mb-4"
                  data-testid="badge-car-status"
                >
                  {car.status.charAt(0).toUpperCase() + car.status.slice(1)}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card data-testid="card-car-actions">
            <CardContent className="p-6">
              <h2 className="text-2xl font-bold text-foreground mb-6">Interested in this car?</h2>
              
              <div className="space-y-4">
                <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full" 
                      size="lg"
                      disabled={car.status !== 'available'}
                      data-testid="button-request-purchase"
                    >
                      <MessageSquare className="h-5 w-5 mr-2" />
                      Request Purchase
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-testid="dialog-purchase-request">
                    <DialogHeader>
                      <DialogTitle>Submit Purchase Request</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-4">
                          Submit a purchase request for this {car.year} {car.make} {car.model}. 
                          Our team will review your request and contact you with next steps.
                        </p>
                      </div>
                      <div>
                        <Label htmlFor="message">Message (Optional)</Label>
                        <Textarea
                          id="message"
                          value={requestMessage}
                          onChange={(e) => setRequestMessage(e.target.value)}
                          placeholder="Add any specific requirements or questions..."
                          className="mt-2"
                          data-testid="textarea-request-message"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={handlePurchaseRequest}
                          disabled={purchaseRequestMutation.isPending}
                          className="flex-1"
                          data-testid="button-submit-request"
                        >
                          {purchaseRequestMutation.isPending ? 'Submitting...' : 'Submit Request'}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setIsRequestDialogOpen(false)}
                          data-testid="button-cancel-request"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="border-t border-border pt-4">
                  <h3 className="font-semibold text-foreground mb-2">Why choose our service?</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Professional inspection and documentation</li>
                    <li>• Secure shipping to Gambia</li>
                    <li>• Import handling and customs clearance</li>
                    <li>• Full support throughout the process</li>
                  </ul>
                </div>

                <div className="border-t border-border pt-4">
                  <h3 className="font-semibold text-foreground mb-2">Need help?</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Contact our team for personalized assistance.
                  </p>
                  <Button variant="outline" className="w-full" data-testid="button-contact-support">
                    Contact Support
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
