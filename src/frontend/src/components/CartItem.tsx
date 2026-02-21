import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { CartItem as CartItemType, Product } from '../backend';
import { useAddToCart, useRemoveFromCart } from '../hooks/useQueries';
import { toast } from 'sonner';

interface CartItemProps {
  item: CartItemType;
  product: Product | undefined;
}

export default function CartItem({ item, product }: CartItemProps) {
  const addToCart = useAddToCart();
  const removeFromCart = useRemoveFromCart();

  if (!product) return null;

  const quantity = Number(item.quantity);
  const price = Number(product.price);
  const total = price * quantity;

  const handleIncrease = async () => {
    try {
      await addToCart.mutateAsync({ productId: item.productId, quantity: BigInt(1) });
    } catch (error) {
      console.error('Increase quantity error:', error);
      toast.error('Failed to update quantity');
    }
  };

  const handleDecrease = async () => {
    if (quantity === 1) {
      handleRemove();
      return;
    }
    try {
      await addToCart.mutateAsync({ productId: item.productId, quantity: BigInt(-1) });
    } catch (error) {
      console.error('Decrease quantity error:', error);
      toast.error('Failed to update quantity');
    }
  };

  const handleRemove = async () => {
    try {
      await removeFromCart.mutateAsync(item.productId);
      toast.success('Item removed from cart');
    } catch (error) {
      console.error('Remove from cart error:', error);
      toast.error('Failed to remove item');
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="w-24 h-24 rounded-lg overflow-hidden bg-secondary/20 shrink-0">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
            <p className="text-sm text-muted-foreground mb-3">₹{price} each</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleDecrease}
                  disabled={addToCart.isPending || removeFromCart.isPending}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleIncrease}
                  disabled={addToCart.isPending}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-lg text-primary">₹{total}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={handleRemove}
                  disabled={removeFromCart.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
