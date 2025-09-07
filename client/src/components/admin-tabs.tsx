import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, Check, X, Car, Users, MessageSquare } from "lucide-react";
import { authService } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Car as CarType, User } from "@shared/schema";
import type { PurchaseRequestWithDetails, DemandRequestWithUser } from "../../../server/storage";

export default function AdminTabs() {
  const [activeTab, setActiveTab] = useState("cars");
  const [isAddCarOpen, setIsAddCarOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<CarType | null>(null);
  const [carForm, setCarForm] = useState({
    make: '',
    model: '',
    year: '',
    mileage: '',
    price: '',
    color: '',
    auctionHouse: '',
    location: '',
    imageUrl: '',
    description: '',
    featured: false,
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries
  const { data: cars = [], isLoading: carsLoading } = useQuery<CarType[]>({
    queryKey: ['/api/cars'],
    enabled: activeTab === 'cars',
  });

  const { data: purchaseRequests = [], isLoading: requestsLoading } = useQuery<PurchaseRequestWithDetails[]>({
    queryKey: ['/api/purchase-requests'],
    enabled: activeTab === 'requests',
  });

  const { data: demandRequests = [], isLoading: demandsLoading } = useQuery<DemandRequestWithUser[]>({
    queryKey: ['/api/demand-requests'],
    enabled: activeTab === 'requests',
  });

  // Mutations
  const createCarMutation = useMutation({
    mutationFn: async (carData: any) => {
      const response = await apiRequest('POST', '/api/cars', carData, authService.getAuthHeaders());
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Car added successfully." });
      setIsAddCarOpen(false);
      resetCarForm();
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to add car.", variant: "destructive" });
    },
  });

  const updateCarMutation = useMutation({
    mutationFn: async ({ id, ...carData }: any) => {
      const response = await apiRequest('PUT', `/api/cars/${id}`, carData, authService.getAuthHeaders());
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Car updated successfully." });
      setEditingCar(null);
      resetCarForm();
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update car.", variant: "destructive" });
    },
  });

  const deleteCarMutation = useMutation({
    mutationFn: async (carId: string) => {
      await apiRequest('DELETE', `/api/cars/${carId}`, undefined, authService.getAuthHeaders());
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Car deleted successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/cars'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete car.", variant: "destructive" });
    },
  });

  const updateRequestStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest('PUT', `/api/purchase-requests/${id}/status`, { status }, authService.getAuthHeaders());
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Request status updated." });
      queryClient.invalidateQueries({ queryKey: ['/api/purchase-requests'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update status.", variant: "destructive" });
    },
  });

  const updateDemandStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest('PUT', `/api/demand-requests/${id}/status`, { status }, authService.getAuthHeaders());
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Demand status updated." });
      queryClient.invalidateQueries({ queryKey: ['/api/demand-requests'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update status.", variant: "destructive" });
    },
  });

  const resetCarForm = () => {
    setCarForm({
      make: '',
      model: '',
      year: '',
      mileage: '',
      price: '',
      color: '',
      auctionHouse: '',
      location: '',
      imageUrl: '',
      description: '',
      featured: false,
    });
  };

  const handleCarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const carData = {
      ...carForm,
      year: parseInt(carForm.year),
      mileage: parseInt(carForm.mileage),
      price: carForm.price,
    };

    if (editingCar) {
      updateCarMutation.mutate({ id: editingCar.id, ...carData });
    } else {
      createCarMutation.mutate(carData);
    }
  };

  const handleEditCar = (car: CarType) => {
    setEditingCar(car);
    setCarForm({
      make: car.make,
      model: car.model,
      year: car.year.toString(),
      mileage: car.mileage.toString(),
      price: car.price,
      color: car.color,
      auctionHouse: car.auctionHouse,
      location: car.location,
      imageUrl: car.imageUrl || '',
      description: car.description || '',
      featured: car.featured || false,
    });
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary' as const;
      case 'approved': return 'default' as const;
      case 'declined': return 'destructive' as const;
      default: return 'outline' as const;
    }
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-3" data-testid="admin-tabs">
        <TabsTrigger value="cars" data-testid="tab-cars">
          <Car className="h-4 w-4 mr-2" />
          Car Listings
        </TabsTrigger>
        <TabsTrigger value="users" data-testid="tab-users">
          <Users className="h-4 w-4 mr-2" />
          Users
        </TabsTrigger>
        <TabsTrigger value="requests" data-testid="tab-requests">
          <MessageSquare className="h-4 w-4 mr-2" />
          Requests
        </TabsTrigger>
      </TabsList>

      {/* Cars Tab */}
      <TabsContent value="cars" className="mt-6">
        <Card data-testid="card-cars-management">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Manage Car Listings</CardTitle>
              <Dialog open={isAddCarOpen || !!editingCar} onOpenChange={(open) => {
                if (!open) {
                  setIsAddCarOpen(false);
                  setEditingCar(null);
                  resetCarForm();
                }
              }}>
                <DialogTrigger asChild>
                  <Button onClick={() => setIsAddCarOpen(true)} data-testid="button-add-car">
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Car
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-car-form">
                  <DialogHeader>
                    <DialogTitle>
                      {editingCar ? 'Edit Car' : 'Add New Car'}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCarSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="make">Make</Label>
                        <Input
                          id="make"
                          value={carForm.make}
                          onChange={(e) => setCarForm(prev => ({ ...prev, make: e.target.value }))}
                          required
                          data-testid="input-car-make"
                        />
                      </div>
                      <div>
                        <Label htmlFor="model">Model</Label>
                        <Input
                          id="model"
                          value={carForm.model}
                          onChange={(e) => setCarForm(prev => ({ ...prev, model: e.target.value }))}
                          required
                          data-testid="input-car-model"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="year">Year</Label>
                        <Input
                          id="year"
                          type="number"
                          value={carForm.year}
                          onChange={(e) => setCarForm(prev => ({ ...prev, year: e.target.value }))}
                          required
                          data-testid="input-car-year"
                        />
                      </div>
                      <div>
                        <Label htmlFor="mileage">Mileage</Label>
                        <Input
                          id="mileage"
                          type="number"
                          value={carForm.mileage}
                          onChange={(e) => setCarForm(prev => ({ ...prev, mileage: e.target.value }))}
                          required
                          data-testid="input-car-mileage"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="price">Price (USD)</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          value={carForm.price}
                          onChange={(e) => setCarForm(prev => ({ ...prev, price: e.target.value }))}
                          required
                          data-testid="input-car-price"
                        />
                      </div>
                      <div>
                        <Label htmlFor="color">Color</Label>
                        <Input
                          id="color"
                          value={carForm.color}
                          onChange={(e) => setCarForm(prev => ({ ...prev, color: e.target.value }))}
                          required
                          data-testid="input-car-color"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="auctionHouse">Auction House</Label>
                        <Select value={carForm.auctionHouse} onValueChange={(value) => setCarForm(prev => ({ ...prev, auctionHouse: value }))}>
                          <SelectTrigger data-testid="select-auction-house">
                            <SelectValue placeholder="Select auction house" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Copart">Copart</SelectItem>
                            <SelectItem value="IAAI">IAAI</SelectItem>
                            <SelectItem value="Manheim">Manheim</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={carForm.location}
                          onChange={(e) => setCarForm(prev => ({ ...prev, location: e.target.value }))}
                          required
                          data-testid="input-car-location"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="imageUrl">Image URL</Label>
                      <Input
                        id="imageUrl"
                        type="url"
                        value={carForm.imageUrl}
                        onChange={(e) => setCarForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                        data-testid="input-car-image"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={carForm.description}
                        onChange={(e) => setCarForm(prev => ({ ...prev, description: e.target.value }))}
                        data-testid="textarea-car-description"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="featured"
                        checked={carForm.featured}
                        onChange={(e) => setCarForm(prev => ({ ...prev, featured: e.target.checked }))}
                        data-testid="checkbox-car-featured"
                      />
                      <Label htmlFor="featured">Featured Car</Label>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        type="submit" 
                        disabled={createCarMutation.isPending || updateCarMutation.isPending}
                        data-testid="button-submit-car"
                      >
                        {createCarMutation.isPending || updateCarMutation.isPending 
                          ? 'Saving...' 
                          : editingCar ? 'Update Car' : 'Add Car'
                        }
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => {
                          setIsAddCarOpen(false);
                          setEditingCar(null);
                          resetCarForm();
                        }}
                        data-testid="button-cancel-car"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {carsLoading ? (
              <div className="text-center py-8">Loading cars...</div>
            ) : (
              <Table data-testid="table-cars">
                <TableHeader>
                  <TableRow>
                    <TableHead>Car</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Auction</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cars.map((car) => (
                    <TableRow key={car.id} data-testid={`row-car-${car.id}`}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <img 
                            src={car.imageUrl || "https://images.unsplash.com/photo-1550355291-bbee04a92027?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=60"} 
                            alt={`${car.year} ${car.make} ${car.model}`}
                            className="w-12 h-8 object-cover rounded"
                          />
                          <div>
                            <p className="font-medium" data-testid={`text-car-title-${car.id}`}>
                              {car.year} {car.make} {car.model}
                            </p>
                            <p className="text-sm text-muted-foreground" data-testid={`text-car-mileage-${car.id}`}>
                              {car.mileage.toLocaleString()} miles
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-car-price-${car.id}`}>
                        ${parseFloat(car.price).toLocaleString()}
                      </TableCell>
                      <TableCell data-testid={`text-car-auction-${car.id}`}>
                        {car.auctionHouse}
                      </TableCell>
                      <TableCell>
                        <Badge variant={car.status === 'available' ? 'default' : 'secondary'} data-testid={`badge-car-status-${car.id}`}>
                          {car.status}
                        </Badge>
                        {car.featured && (
                          <Badge variant="outline" className="ml-1" data-testid={`badge-car-featured-${car.id}`}>
                            Featured
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditCar(car)}
                            data-testid={`button-edit-car-${car.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteCarMutation.mutate(car.id)}
                            disabled={deleteCarMutation.isPending}
                            data-testid={`button-delete-car-${car.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Users Tab */}
      <TabsContent value="users" className="mt-6">
        <Card data-testid="card-users-management">
          <CardHeader>
            <CardTitle>User Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground" data-testid="text-users-placeholder">
              User management features will be implemented in future updates.
              <br />
              Currently showing user data through requests and statistics.
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Requests Tab */}
      <TabsContent value="requests" className="mt-6">
        <div className="space-y-6">
          {/* Purchase Requests */}
          <Card data-testid="card-purchase-requests-admin">
            <CardHeader>
              <CardTitle>Purchase Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {requestsLoading ? (
                <div className="text-center py-8">Loading requests...</div>
              ) : purchaseRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground" data-testid="text-no-purchase-requests-admin">
                  No purchase requests found.
                </div>
              ) : (
                <Table data-testid="table-purchase-requests">
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Car</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchaseRequests.map((request) => (
                      <TableRow key={request.id} data-testid={`row-purchase-request-${request.id}`}>
                        <TableCell data-testid={`text-request-user-${request.id}`}>
                          {request.user.firstName} {request.user.lastName}
                          <br />
                          <span className="text-sm text-muted-foreground">{request.user.email}</span>
                        </TableCell>
                        <TableCell data-testid={`text-request-car-admin-${request.id}`}>
                          {request.car.year} {request.car.make} {request.car.model}
                          <br />
                          <span className="text-sm text-muted-foreground">
                            ${parseFloat(request.car.price).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell data-testid={`text-request-date-admin-${request.id}`}>
                          {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(request.status)} data-testid={`badge-request-status-admin-${request.id}`}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {request.status === 'pending' && (
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateRequestStatusMutation.mutate({ id: request.id, status: 'approved' })}
                                disabled={updateRequestStatusMutation.isPending}
                                data-testid={`button-approve-request-${request.id}`}
                              >
                                <Check className="h-4 w-4 text-green-600" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateRequestStatusMutation.mutate({ id: request.id, status: 'declined' })}
                                disabled={updateRequestStatusMutation.isPending}
                                data-testid={`button-decline-request-${request.id}`}
                              >
                                <X className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Demand Requests */}
          <Card data-testid="card-demand-requests-admin">
            <CardHeader>
              <CardTitle>Demand Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {demandsLoading ? (
                <div className="text-center py-8">Loading demands...</div>
              ) : demandRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground" data-testid="text-no-demand-requests-admin">
                  No demand requests found.
                </div>
              ) : (
                <Table data-testid="table-demand-requests">
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Car Requested</TableHead>
                      <TableHead>Max Price</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {demandRequests.map((request) => (
                      <TableRow key={request.id} data-testid={`row-demand-request-${request.id}`}>
                        <TableCell data-testid={`text-demand-user-${request.id}`}>
                          {request.user.firstName} {request.user.lastName}
                          <br />
                          <span className="text-sm text-muted-foreground">{request.user.email}</span>
                        </TableCell>
                        <TableCell data-testid={`text-demand-car-admin-${request.id}`}>
                          {request.make} {request.model} {request.year && `(${request.year})`}
                          {request.color && (
                            <>
                              <br />
                              <span className="text-sm text-muted-foreground">Color: {request.color}</span>
                            </>
                          )}
                        </TableCell>
                        <TableCell data-testid={`text-demand-price-admin-${request.id}`}>
                          {request.maxPrice ? `$${parseFloat(request.maxPrice).toLocaleString()}` : 'Not specified'}
                        </TableCell>
                        <TableCell data-testid={`text-demand-date-admin-${request.id}`}>
                          {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(request.status)} data-testid={`badge-demand-status-admin-${request.id}`}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {request.status === 'pending' && (
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateDemandStatusMutation.mutate({ id: request.id, status: 'fulfilled' })}
                                disabled={updateDemandStatusMutation.isPending}
                                data-testid={`button-fulfill-demand-${request.id}`}
                              >
                                <Check className="h-4 w-4 text-green-600" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateDemandStatusMutation.mutate({ id: request.id, status: 'declined' })}
                                disabled={updateDemandStatusMutation.isPending}
                                data-testid={`button-decline-demand-${request.id}`}
                              >
                                <X className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  );
}
