import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useGetCart, useGetProducts, usePlaceOrder, useGetCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import type { NewOrder } from '../backend';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: cart } = useGetCart();
  const { data: products } = useGetProducts();
  const { data: userProfile } = useGetCallerUserProfile();
  const placeOrder = usePlaceOrder();

  const [name, setName] = useState(userProfile?.name || '');
  const [address, setAddress] = useState(userProfile?.address || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    navigate({ to: '/cart' });
    return null;
  }

  const cartItems = cart?.items || [];
  const total = Number(cart?.total || 0);

  if (cartItems.length === 0) {
    navigate({ to: '/cart' });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !address.trim() || !phone.trim()) {
      toast.error('Please fill in all delivery details');
      return;
    }

    try {
      const newOrder: NewOrder = {
        items: cartItems,
        total: BigInt(total),
        deliveryName: name,
        deliveryAddress: address,
        deliveryPhone: phone,
      };

      const orderId = await placeOrder.mutateAsync(newOrder);
      toast.success('Order placed successfully!');
      navigate({ to: '/order-confirmation/$orderId', params: { orderId: orderId.toString() } });
    } catch (error) {
      console.error('Place order error:', error);
      toast.error('Failed to place order. Please try again.');
    }
  };

  return (
    <div className="container py-8">
      <h1 className="text-4xl font-bold mb-8">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Delivery Address</Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter delivery address"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                    required
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {cartItems.map((item) => {
                    const product = products?.find((p) => p.id === item.productId);
                    if (!product) return null;
                    const quantity = Number(item.quantity);
                    const price = Number(product.price);
                    return (
                      <div key={item.productId.toString()} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          {product.name} × {quantity}
                        </span>
                        <span>₹{price * quantity}</span>
                      </div>
                    );
                  })}
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="text-green-600">Free</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">₹{total}</span>
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={placeOrder.isPending}>
                  {placeOrder.isPending ? 'Placing Order...' : 'Place Order'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
