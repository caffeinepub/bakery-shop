import { Link } from '@tanstack/react-router';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[500px] overflow-hidden">
        <img
          src="/assets/generated/hero-banner.dim_1200x400.png"
          alt="Fresh bakery products"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
        <div className="container relative h-full flex items-center">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold text-balance leading-tight">
              Fresh Baked Goods
              <span className="block text-primary">Delivered Daily</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-xl">
              Discover our selection of artisan breads, pastries, cakes, and cookies. Made fresh every day with love
              and the finest ingredients.
            </p>
            <div className="flex gap-4">
              <Button asChild size="lg" className="text-lg">
                <Link to="/products">
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Shop Now
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-secondary/20">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-3">
              <div className="text-4xl mb-2">🥐</div>
              <h3 className="text-xl font-semibold">Fresh Daily</h3>
              <p className="text-muted-foreground">All our products are baked fresh every morning</p>
            </div>
            <div className="text-center space-y-3">
              <div className="text-4xl mb-2">🚚</div>
              <h3 className="text-xl font-semibold">Fast Delivery</h3>
              <p className="text-muted-foreground">Quick and reliable delivery to your doorstep</p>
            </div>
            <div className="text-center space-y-3">
              <div className="text-4xl mb-2">⭐</div>
              <h3 className="text-xl font-semibold">Quality Guaranteed</h3>
              <p className="text-muted-foreground">Premium ingredients and traditional recipes</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-4xl font-bold">Ready to Order?</h2>
            <p className="text-xl text-muted-foreground">
              Browse our full collection of freshly baked goods and place your order today.
            </p>
            <Button asChild size="lg" className="text-lg">
              <Link to="/products">
                View All Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
