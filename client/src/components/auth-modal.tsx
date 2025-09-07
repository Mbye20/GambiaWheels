import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { authService } from "@/lib/auth";
import { X } from "lucide-react";

interface AuthModalProps {
  type: 'login' | 'signup' | null;
  onClose: () => void;
}

export default function AuthModal({ type, onClose }: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
  });
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const endpoint = type === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const payload = type === 'login' 
        ? { email: formData.email, password: formData.password }
        : formData;

      const response = await apiRequest('POST', endpoint, payload);
      const data = await response.json();

      authService.setAuth({ user: data.user, token: data.token });
      
      toast({
        title: type === 'login' ? 'Welcome back!' : 'Account created!',
        description: type === 'login' 
          ? 'You have successfully logged in.' 
          : 'Your account has been created successfully.',
      });

      onClose();
      
      // Refresh the page to update the navbar
      window.location.reload();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const switchType = () => {
    setFormData({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phone: '',
    });
  };

  if (!type) return null;

  return (
    <Dialog open={!!type} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-auth">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle data-testid="text-auth-title">
              {type === 'login' ? 'Login' : 'Create Account'}
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-modal">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'signup' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                  data-testid="input-firstname"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                  data-testid="input-lastname"
                />
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              data-testid="input-email"
            />
          </div>

          {type === 'signup' && (
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+220 XXX XXXX"
                value={formData.phone}
                onChange={handleInputChange}
                data-testid="input-phone"
              />
            </div>
          )}

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              required
              data-testid="input-password"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading}
            data-testid="button-submit-auth"
          >
            {isLoading ? 'Please wait...' : (type === 'login' ? 'Login' : 'Create Account')}
          </Button>
        </form>

        <div className="text-center text-sm text-muted-foreground">
          {type === 'login' ? "Don't have an account? " : "Already have an account? "}
          <Button 
            variant="link" 
            onClick={() => {
              switchType();
              // Toggle between login and signup
              const newType = type === 'login' ? 'signup' : 'login';
              onClose();
              setTimeout(() => {
                // Reopen with new type
                window.dispatchEvent(new CustomEvent('openAuthModal', { detail: newType }));
              }, 100);
            }}
            className="p-0 h-auto text-primary hover:underline"
            data-testid="button-switch-auth"
          >
            {type === 'login' ? 'Sign up' : 'Login'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
