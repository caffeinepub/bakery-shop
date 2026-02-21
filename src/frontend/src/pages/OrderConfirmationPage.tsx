import { useParams, Link } from '@tanstack/react-router';
import { CheckCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useGetOrder } from '../hooks/useQueries';

export default function OrderConfirmationPage() {
  const { orderId } = useParams({ from: '/order-confirmation/$orderId' });
  const { data: order, isLoading } = useGetOrder(orderId);

  if (isLoading) {
    return (
      <div className="container py-16">
        <div className="text-center">
          <p className="text-muted-foreground">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-16">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <Package className="h-16 w-16 mx-auto text-muted-foreground" />
          <h1 className="text-3xl font-bold">Order Not Found</h1>
          <p className="text-muted-foreground text-lg">The order you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/products">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  const total = Number(order.total);
  const date = new Date(Number(order.timestamp) / 1000000);

  return (
    <div className="container py-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8 space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20">
            <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-4xl font-bold">Order Confirmed!</h1>
          <p className="text-muted-foreground text-lg">Thank you for your order. We'll start preparing it right away.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Order Number</p>
                <p className="font-semibold">#{order.id.toString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Order Date</p>
                <p className="font-semibold">
                  {date.toLocaleDateString()} at {date.toLocaleTimeString()}
                </p>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-2">Delivery Address</p>
              <div className="bg-secondary/20 rounded-lg p-4">
                <p className="font-medium">{order.deliveryName}</p>
                <p className="text-sm text-muted-foreground">{order.deliveryAddress}</p>
                <p className="text-sm text-muted-foreground">{order.deliveryPhone}</p>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-2">Items ({order.items.length})</p>
              <div className="space-y-2">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>Product ID: {item.productId.toString()}</span>
                    <span>Quantity: {item.quantity.toString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex justify-between text-xl font-bold">
                <span>Total Paid</span>
                <span className="text-primary">₹{total}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 flex gap-4 justify-center">
          <Button asChild variant="outline">
            <Link to="/my-orders">View All Orders</Link>
          </Button>
          <Button asChild>
            <Link to="/products">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
