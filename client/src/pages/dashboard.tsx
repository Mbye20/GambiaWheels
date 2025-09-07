import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navbar from "@/components/navbar";
import CarCard from "@/components/car-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { authService } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Heart, Clock, CheckCircle, XCircle, Car, MessageSquare } from "lucide-react";
import type { SavedCarWithDetails, PurchaseRequestWithDetails, DemandRequestWithUser } from "../../../server/storage";
import { useEffect } from "react";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  useEffect(() => {
    if (!authService.isAuthenticated()) {
      setLocation('/');
      return;
    }
  }, [setLocation]);

  const { data: savedCars = [], isLoading: savedCarsLoading, refetch: refetchSavedCars } = useQuery<SavedCarWithDetails[]>({
    queryKey: ['/api/saved-cars'],
    enabled: authService.isAuthenticated(),
  });

  const { data: purchaseRequests = [], isLoading: purchaseRequestsLoading } = useQuery<PurchaseRequestWithDetails[]>({
    queryKey: ['/api/purchase-requests'],
    enabled: authService.isAuthenticated(),
  });

  const { data: demandRequests = [], isLoading: demandRequestsLoading } = useQuery<DemandRequestWithUser[]>({
    queryKey: ['/api/demand-requests'],
    enabled: authService.isAuthenticated(),
  });

  const handleUnsaveCar = async (carId: string) => {
    try {
      await apiRequest('DELETE', `/api/saved-cars/${carId}`, undefined, authService.getAuthHeaders());
      toast({
        title: "Car Removed",
        description: "Car has been removed from your saved list.",
      });
      refetchSavedCars();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to remove car.",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'declined':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'pending':
        return 'secondary' as const;
      case 'approved':
        return 'default' as const;
      case 'declined':
        return 'destructive' as const;
      default:
        return 'outline' as const;
    }
  };

  if (!authService.isAuthenticated()) {
    return null;
  }

  const { user } = authService.getAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="dashboard-container">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-dashboard-title">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-muted-foreground" data-testid="text-dashboard-subtitle">
            Manage your saved cars, purchase requests, and demands.
          </p>
        </div>

        <Tabs defaultValue="saved" className="w-full">
          <TabsList className="grid w-full grid-cols-3" data-testid="tabs-dashboard">
            <TabsTrigger value="saved" data-testid="tab-saved">
              <Heart className="h-4 w-4 mr-2" />
              Saved Cars ({savedCars.length})
            </TabsTrigger>
            <TabsTrigger value="purchases" data-testid="tab-purchases">
              <Car className="h-4 w-4 mr-2" />
              Purchase Requests ({purchaseRequests.length})
            </TabsTrigger>
            <TabsTrigger value="demands" data-testid="tab-demands">
              <MessageSquare className="h-4 w-4 mr-2" />
              Demand Requests ({demandRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="saved" className="mt-6">
            <Card data-testid="card-saved-cars">
              <CardHeader>
                <CardTitle>Saved Cars</CardTitle>
              </CardHeader>
              <CardContent>
                {savedCarsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="bg-muted rounded-lg h-64 animate-pulse" />
                    ))}
                  </div>
                ) : savedCars.length === 0 ? (
                  <div className="text-center py-12" data-testid="text-no-saved-cars">
                    <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No saved cars yet.</p>
                    <p className="text-sm text-muted-foreground">Save cars while browsing to see them here.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="grid-saved-cars">
                    {savedCars.map((savedCar) => (
                      <CarCard 
                        key={savedCar.car.id} 
                        car={savedCar.car}
                        onSave={() => handleUnsaveCar(savedCar.car.id)}
                        isSaved={true}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="purchases" className="mt-6">
            <Card data-testid="card-purchase-requests">
              <CardHeader>
                <CardTitle>Purchase Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {purchaseRequestsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="bg-muted rounded-lg h-20 animate-pulse" />
                    ))}
                  </div>
                ) : purchaseRequests.length === 0 ? (
                  <div className="text-center py-12" data-testid="text-no-purchase-requests">
                    <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No purchase requests yet.</p>
                    <p className="text-sm text-muted-foreground">Submit purchase requests for cars you're interested in.</p>
                  </div>
                ) : (
                  <div className="space-y-4" data-testid="list-purchase-requests">
                    {purchaseRequests.map((request) => (
                      <div key={request.id} className="border border-border rounded-lg p-4 flex items-center justify-between" data-testid={`request-${request.id}`}>
                        <div className="flex items-center space-x-4">
                          {getStatusIcon(request.status)}
                          <div>
                            <h4 className="font-semibold text-foreground" data-testid={`text-request-car-${request.id}`}>
                              {request.car.year} {request.car.make} {request.car.model}
                            </h4>
                            <p className="text-sm text-muted-foreground" data-testid={`text-request-price-${request.id}`}>
                              Price: ${parseFloat(request.car.price).toLocaleString()}
                            </p>
                            {request.message && (
                              <p className="text-sm text-muted-foreground mt-1" data-testid={`text-request-message-${request.id}`}>
                                Message: {request.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={getStatusBadgeVariant(request.status)} data-testid={`badge-status-${request.id}`}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1" data-testid={`text-request-date-${request.id}`}>
                            {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="demands" className="mt-6">
            <Card data-testid="card-demand-requests">
              <CardHeader>
                <CardTitle>Demand Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {demandRequestsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="bg-muted rounded-lg h-20 animate-pulse" />
                    ))}
                  </div>
                ) : demandRequests.length === 0 ? (
                  <div className="text-center py-12" data-testid="text-no-demand-requests">
                    <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No demand requests yet.</p>
                    <p className="text-sm text-muted-foreground">Submit demands for specific cars you're looking for.</p>
                  </div>
                ) : (
                  <div className="space-y-4" data-testid="list-demand-requests">
                    {demandRequests.map((request) => (
                      <div key={request.id} className="border border-border rounded-lg p-4 flex items-center justify-between" data-testid={`demand-${request.id}`}>
                        <div className="flex items-center space-x-4">
                          {getStatusIcon(request.status)}
                          <div>
                            <h4 className="font-semibold text-foreground" data-testid={`text-demand-car-${request.id}`}>
                              {request.make} {request.model} {request.year && `(${request.year})`}
                            </h4>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {request.maxPrice && (
                                <span className="text-sm text-muted-foreground" data-testid={`text-demand-price-${request.id}`}>
                                  Max: ${parseFloat(request.maxPrice).toLocaleString()}
                                </span>
                              )}
                              {request.color && (
                                <span className="text-sm text-muted-foreground" data-testid={`text-demand-color-${request.id}`}>
                                  Color: {request.color}
                                </span>
                              )}
                            </div>
                            {request.message && (
                              <p className="text-sm text-muted-foreground mt-1" data-testid={`text-demand-message-${request.id}`}>
                                Message: {request.message}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={getStatusBadgeVariant(request.status)} data-testid={`badge-demand-status-${request.id}`}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1" data-testid={`text-demand-date-${request.id}`}>
                            {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
