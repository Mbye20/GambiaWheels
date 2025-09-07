import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import AdminTabs from "@/components/admin-tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Users, Clock, DollarSign } from "lucide-react";
import { authService } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

interface AdminStats {
  totalCars: number;
  activeUsers: number;
  pendingRequests: number;
  monthlyRevenue: number;
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      toast({
        title: "Access Denied",
        description: "Please login to access the admin panel.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }

    if (!authService.isAdmin()) {
      toast({
        title: "Access Denied", 
        description: "You don't have permission to access the admin panel.",
        variant: "destructive",
      });
      setLocation('/');
      return;
    }
  }, [setLocation, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    enabled: authService.isAuthenticated() && authService.isAdmin(),
  });

  if (!authService.isAuthenticated() || !authService.isAdmin()) {
    return null;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="admin-container">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-admin-title">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground" data-testid="text-admin-subtitle">
            Manage cars, users, and requests from this central dashboard.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="grid-admin-stats">
          <Card className="bg-primary text-primary-foreground" data-testid="card-total-cars">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-primary-foreground/80 text-sm font-medium">Total Cars</p>
                  <p className="text-3xl font-bold" data-testid="text-total-cars">
                    {statsLoading ? '...' : (stats?.totalCars || 0).toLocaleString()}
                  </p>
                </div>
                <Car className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-accent text-accent-foreground" data-testid="card-active-users">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-accent-foreground/80 text-sm font-medium">Active Users</p>
                  <p className="text-3xl font-bold" data-testid="text-active-users">
                    {statsLoading ? '...' : (stats?.activeUsers || 0).toLocaleString()}
                  </p>
                </div>
                <Users className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary text-secondary-foreground" data-testid="card-pending-requests">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-secondary-foreground/80 text-sm font-medium">Pending Requests</p>
                  <p className="text-3xl font-bold" data-testid="text-pending-requests">
                    {statsLoading ? '...' : (stats?.pendingRequests || 0)}
                  </p>
                </div>
                <Clock className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-orange-500 text-white" data-testid="card-monthly-revenue">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium">This Month</p>
                  <p className="text-3xl font-bold" data-testid="text-monthly-revenue">
                    {statsLoading ? '...' : formatCurrency(stats?.monthlyRevenue || 0)}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Tabs */}
        <AdminTabs />
      </div>
    </div>
  );
}
