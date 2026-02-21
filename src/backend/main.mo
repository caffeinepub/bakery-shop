import Map "mo:core/Map";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import List "mo:core/List";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Mixin authorization using prefabricated component.
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type ProductId = Nat;
  type OrderId = Nat;

  public type Product = {
    id : ProductId;
    name : Text;
    category : Text;
    price : Nat;
    description : Text;
    imageUrl : Text;
    stock : Nat;
  };

  module Product {
    public func compare(p1 : Product, p2 : Product) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  public type CartItem = {
    productId : ProductId;
    quantity : Nat;
  };

  public type Order = {
    id : OrderId;
    userId : Principal;
    items : [CartItem];
    total : Nat;
    deliveryName : Text;
    deliveryAddress : Text;
    deliveryPhone : Text;
    status : Text;
    timestamp : Int;
  };

  module Comparison {
    public func compare(o1 : Order, o2 : Order) : Order.Order {
      Int.compare(o1.timestamp, o2.timestamp);
    };
  };

  type InternalCart = {
    items : List.List<CartItem>;
    total : Nat;
  };

  public type CartView = {
    items : [CartItem];
    total : Nat;
  };

  public type UserProfile = {
    name : Text;
    address : Text;
    phone : Text;
  };

  public type NewOrder = {
    items : [CartItem];
    total : Nat;
    deliveryName : Text;
    deliveryAddress : Text;
    deliveryPhone : Text;
  };

  // Persistent storage for products
  let products = Map.empty<ProductId, Product>();
  var nextProductId = 1;

  // Persistent storage for orders
  let orders = Map.empty<OrderId, Order>();
  var nextOrderId = 1;

  // Persistent storage for user profiles
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Persistent storage for carts
  let carts = Map.empty<Principal, InternalCart>();

  // Product management
  public shared ({ caller }) func addProduct(name : Text, category : Text, price : Nat, description : Text, imageUrl : Text, stock : Nat) : async ProductId {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let productId = nextProductId;
    nextProductId += 1;

    let product : Product = {
      id = productId;
      name;
      category;
      price;
      description;
      imageUrl;
      stock;
    };

    products.add(productId, product);
    productId;
  };

  public query ({ caller }) func getProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func getProduct(productId : ProductId) : async ?Product {
    products.get(productId);
  };

  public query ({ caller }) func filterProductsByCategory(category : Text) : async [Product] {
    products.values().toArray().filter(
      func(p) {
        Text.equal(p.category, category);
      }
    ).sort();
  };

  public query ({ caller }) func searchProducts(searchTerm : Text) : async [Product] {
    products.values().toArray().filter(
      func(p) {
        p.name.contains(#text searchTerm) or p.description.contains(#text searchTerm);
      }
    ).sort();
  };

  // Cart management
  public shared ({ caller }) func addToCart(productId : ProductId, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add items to cart");
    };

    let product = switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };

    if (quantity > product.stock) {
      Runtime.trap("Not enough stock available");
    };

    var currentCart : InternalCart = switch (carts.get(caller)) {
      case (null) {
        {
          items = List.empty();
          total = 0;
        };
      };
      case (?cart) { cart };
    };

    // Check if item already exists in cart
    let existingItem = currentCart.items.find(
      func(item) { item.productId == productId }
    );

    switch (existingItem) {
      case (?item) {
        currentCart.items.add({
          productId;
          quantity = item.quantity + quantity;
        });
      };
      case (null) {
        currentCart.items.add({
          productId;
          quantity;
        });
      };
    };

    let updatedTotal = currentCart.total + (product.price * quantity);
    currentCart := {
      items = currentCart.items;
      total = updatedTotal;
    };

    carts.add(caller, currentCart);
  };

  public shared ({ caller }) func removeFromCart(productId : ProductId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove items from cart");
    };

    let currentCart = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart not found") };
      case (?cart) { cart };
    };

    if (currentCart.items.find(func(i) { i.productId == productId }) == null) {
      Runtime.trap("Item not found in cart");
    };

    let product = switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?p) { p };
    };

    let newItems = currentCart.items.filter(
      func(item) { item.productId != productId }
    );

    let totalAdjustment = switch (currentCart.items.find(func(i) { i.productId == productId })) {
      case (?cartItem) { product.price * cartItem.quantity };
      case (null) { 0 };
    };

    let newTotal = currentCart.total - totalAdjustment;
    let updatedCart = {
      items = newItems;
      total = newTotal;
    };

    carts.add(caller, updatedCart);
  };

  func toCartView(cart : InternalCart) : CartView {
    {
      items = cart.items.toArray();
      total = cart.total;
    };
  };

  public shared ({ caller }) func getCart() : async ?CartView {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };

    switch (carts.get(caller)) {
      case (?cart) { ?toCartView(cart) };
      case (null) { null };
    };
  };

  // Order management
  public shared ({ caller }) func placeOrder(newOrder : NewOrder) : async OrderId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    // Check product availability
    for (cartItem in newOrder.items.values()) {
      let product = switch (products.get(cartItem.productId)) {
        case (null) { Runtime.trap("Product not found") };
        case (?product) { product };
      };

      if (cartItem.quantity > product.stock) {
        Runtime.trap("Not enough stock for " # product.name);
      };
    };

    // Deduct stock for each item
    for (cartItem in newOrder.items.values()) {
      let product = switch (products.get(cartItem.productId)) {
        case (null) { Runtime.trap("Product not found") };
        case (?product) { product };
      };

      let updatedProduct = {
        product with stock = product.stock - cartItem.quantity;
      };

      products.add(cartItem.productId, updatedProduct);
    };

    // Create order
    let orderId = nextOrderId;
    nextOrderId += 1;

    let order : Order = {
      id = orderId;
      userId = caller;
      items = newOrder.items;
      total = newOrder.total;
      deliveryName = newOrder.deliveryName;
      deliveryAddress = newOrder.deliveryAddress;
      deliveryPhone = newOrder.deliveryPhone;
      status = "pending";
      timestamp = Time.now();
    };

    orders.add(orderId, order);

    orderId;
  };

  public query ({ caller }) func getOrder(orderId : OrderId) : async ?Order {
    let order = switch (orders.get(orderId)) {
      case (null) { return null };
      case (?order) { order };
    };

    // Users can only view their own orders, admins can view all
    if (order.userId != caller and not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };

    ?order;
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray().sort();
  };

  public query ({ caller }) func getUserOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their orders");
    };
    let userOrders = orders.values().toArray().filter(
      func(order) { order.userId == caller }
    );
    userOrders.sort();
  };

  public shared ({ caller }) func updateOrderStatus(orderId : OrderId, status : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    let order = switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) { order };
    };

    let updatedOrder = {
      order with status;
    };

    orders.add(orderId, updatedOrder);
  };

  // User profile management
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };
};
