import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Gauge, Palette, Heart } from "lucide-react";
import { Link } from "wouter";
import type { Car } from "@shared/schema";

interface CarCardProps {
  car: Car;
  onSave?: (carId: string) => void;
  isSaved?: boolean;
}

export default function CarCard({ car, onSave, isSaved }: CarCardProps) {
  const formatPrice = (price: string) => {
    const numPrice = parseFloat(price);
    return {
      usd: numPrice.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
      gmd: `≈ ${(numPrice * 50).toLocaleString()} GMD` // Approximate conversion rate
    };
  };

  const { usd, gmd } = formatPrice(car.price);

  const getBadgeVariant = (status: string) => {
    switch (status) {
      case 'featured': return 'default';
      case 'low-miles': return 'secondary';
      case 'popular': return 'outline';
      case 'best-value': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <Card className="overflow-hidden border border-border hover:shadow-xl transition-shadow" data-testid={`card-car-${car.id}`}>
      <div className="relative">
        <img 
          src={car.imageUrl || "https://images.unsplash.com/photo-1550355291-bbee04a92027?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"} 
          alt={`${car.year} ${car.make} ${car.model}`}
          className="w-full h-64 object-cover"
          data-testid={`img-car-${car.id}`}
        />
        {onSave && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 bg-white/80 hover:bg-white"
            onClick={(e) => {
              e.preventDefault();
              onSave(car.id);
            }}
            data-testid={`button-save-${car.id}`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current text-red-500' : ''}`} />
          </Button>
        )}
      </div>
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h4 className="text-xl font-semibold text-foreground" data-testid={`text-car-title-${car.id}`}>
            {car.year} {car.make} {car.model}
          </h4>
          {car.featured && (
            <Badge variant={getBadgeVariant('featured')} data-testid={`badge-featured-${car.id}`}>
              Featured
            </Badge>
          )}
        </div>
        
        <div className="space-y-2 mb-4">
          <p className="text-muted-foreground flex items-center" data-testid={`text-mileage-${car.id}`}>
            <Gauge className="h-4 w-4 mr-2" />
            {car.mileage.toLocaleString()} miles
          </p>
          <p className="text-muted-foreground flex items-center" data-testid={`text-location-${car.id}`}>
            <MapPin className="h-4 w-4 mr-2" />
            {car.auctionHouse} - {car.location}
          </p>
          <p className="text-muted-foreground flex items-center" data-testid={`text-color-${car.id}`}>
            <Palette className="h-4 w-4 mr-2" />
            {car.color}
          </p>
        </div>
        
        <div className="flex justify-between items-center">
          <div>
            <span className="text-2xl font-bold text-foreground" data-testid={`text-price-usd-${car.id}`}>
              {usd}
            </span>
            <p className="text-sm text-muted-foreground" data-testid={`text-price-gmd-${car.id}`}>
              {gmd}
            </p>
          </div>
          <Link href={`/cars/${car.id}`}>
            <Button className="hover:bg-primary/90 transition-colors" data-testid={`button-view-details-${car.id}`}>
              View Details
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
