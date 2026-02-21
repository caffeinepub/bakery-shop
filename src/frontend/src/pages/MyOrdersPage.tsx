import { Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import OrderCard from '../components/OrderCard';
import { useGetUserOrders } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

export default function MyOrdersPage() {
  const { identity } = useInternetIdentity();
  const { data: orders, isLoading } = useGetUserOrders();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container py-16">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <Package className="h-16 w-16 mx-auto text-muted-foreground" />
          <h1 className="text-3xl font-bold">Please Login</h1>
          <p className="text-muted-foreground text-lg">You need to be logged in to view your orders.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container py-16">
        <div className="text-center">
          <p className="text-muted-foreground">Loading orders...</p>
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="container py-16">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <Package className="h-16 w-16 mx-auto text-muted-foreground" />
          <h1 className="text-3xl font-bold">No Orders Yet</h1>
          <p className="text-muted-foreground text-lg">Start shopping to see your orders here.</p>
          <Button asChild size="lg">
            <Link to="/products">Browse Products</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">My Orders</h1>
        <p className="text-muted-foreground text-lg">Track and manage your orders</p>
      </div>

      <div className="grid gap-6 max-w-4xl">
        {orders.map((order) => (
          <OrderCard key={order.id.toString()} order={order} />
        ))}
      </div>
    </div>
  );
}
