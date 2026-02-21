import { Package, Clock, CheckCircle, Truck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Order } from '../backend';

interface OrderCardProps {
  order: Order;
}

export default function OrderCard({ order }: OrderCardProps) {
  const total = Number(order.total);
  const date = new Date(Number(order.timestamp) / 1000000);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'confirmed':
        return <CheckCircle className="h-4 w-4" />;
      case 'delivered':
        return <Truck className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'outline' => {
    switch (status) {
      case 'pending':
        return 'secondary';
      case 'confirmed':
        return 'default';
      case 'delivered':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">Order #{order.id.toString()}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {date.toLocaleDateString()} at {date.toLocaleTimeString()}
            </p>
          </div>
          <Badge variant={getStatusVariant(order.status)} className="flex items-center gap-1">
            {getStatusIcon(order.status)}
            {order.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium mb-1">Delivery Details</p>
            <p className="text-sm text-muted-foreground">{order.deliveryName}</p>
            <p className="text-sm text-muted-foreground">{order.deliveryAddress}</p>
            <p className="text-sm text-muted-foreground">{order.deliveryPhone}</p>
          </div>
          <div>
            <p className="text-sm font-medium mb-1">Items ({order.items.length})</p>
            <div className="space-y-1">
              {order.items.map((item, index) => (
                <p key={index} className="text-sm text-muted-foreground">
                  Product ID: {item.productId.toString()} × {item.quantity.toString()}
                </p>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t flex items-center justify-between">
            <span className="font-medium">Total</span>
            <span className="text-xl font-bold text-primary">₹{total}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
