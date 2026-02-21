import { Shield, Package } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useGetAllOrders, useIsCallerAdmin, useUpdateOrderStatus } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import type { Order } from '../backend';

export default function AdminOrdersPage() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: orders, isLoading: ordersLoading } = useGetAllOrders();
  const updateStatus = useUpdateOrderStatus();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container py-16">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <Shield className="h-16 w-16 mx-auto text-muted-foreground" />
          <h1 className="text-3xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground text-lg">You need to be logged in as an admin to access this page.</p>
        </div>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div className="container py-16">
        <div className="text-center">
          <p className="text-muted-foreground">Checking permissions...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container py-16">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <Shield className="h-16 w-16 mx-auto text-destructive" />
          <h1 className="text-3xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground text-lg">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  if (ordersLoading) {
    return (
      <div className="container py-16">
        <div className="text-center">
          <p className="text-muted-foreground">Loading orders...</p>
        </div>
      </div>
    );
  }

  const handleStatusChange = async (order: Order, newStatus: string) => {
    try {
      await updateStatus.mutateAsync({ orderId: order.id, status: newStatus });
      toast.success('Order status updated');
    } catch (error) {
      console.error('Update status error:', error);
      toast.error('Failed to update order status');
    }
  };

  if (!orders || orders.length === 0) {
    return (
      <div className="container py-16">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <Package className="h-16 w-16 mx-auto text-muted-foreground" />
          <h1 className="text-3xl font-bold">No Orders</h1>
          <p className="text-muted-foreground text-lg">There are no orders to display yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold">Admin Panel</h1>
        </div>
        <p className="text-muted-foreground text-lg">Manage all customer orders</p>
      </div>

      <div className="grid gap-6">
        {orders.map((order) => {
          const total = Number(order.total);
          const date = new Date(Number(order.timestamp) / 1000000);

          return (
            <Card key={order.id.toString()}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">Order #{order.id.toString()}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {date.toLocaleDateString()} at {date.toLocaleTimeString()}
                    </p>
                  </div>
                  <Select
                    value={order.status}
                    onValueChange={(value) => handleStatusChange(order, value)}
                    disabled={updateStatus.isPending}
                  >
                    <SelectTrigger className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium mb-2">Customer Details</p>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{order.deliveryName}</p>
                      <p className="text-sm text-muted-foreground">{order.deliveryAddress}</p>
                      <p className="text-sm text-muted-foreground">{order.deliveryPhone}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        User ID: {order.userId.toString().slice(0, 20)}...
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2">Order Items ({order.items.length})</p>
                    <div className="space-y-1">
                      {order.items.map((item, index) => (
                        <p key={index} className="text-sm text-muted-foreground">
                          Product ID: {item.productId.toString()} × {item.quantity.toString()}
                        </p>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Total</span>
                        <span className="text-xl font-bold text-primary">₹{total}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
