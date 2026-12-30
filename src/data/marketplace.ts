/** The drawing of 6amMart: the parts of a multi-vendor marketplace, the way of an order through them, and what is tested where. */
export type PartId = 'admin' | 'vendors' | 'products' | 'customers' | 'orders' | 'payment' | 'delivery' | 'reporting' | 'marketing';

/** In the order of the flow. `route` is the way that lights up when the part is chosen, up to three parts long. */
export const marketParts: { id: PartId; name: string; text: string; route: PartId[] }[] = [
  { id: 'admin', name: 'Super Admin', text: 'Sets the rules of the marketplace: which stores may sell, what each role may do and how the platform is set up.', route: ['reporting', 'admin', 'vendors'] },
  { id: 'vendors', name: 'Vendors and stores', text: 'Every vendor runs a store of its own, with its own panel, products and orders.', route: ['products', 'vendors', 'orders'] },
  { id: 'products', name: 'Product management', text: 'Keeps the products of every store: details, prices, variations and how many are left.', route: ['vendors', 'products', 'customers'] },
  { id: 'customers', name: 'Customers', text: 'Browse the stores, fill a cart, place an order in the app and wait for it at the door.', route: ['products', 'customers', 'orders'] },
  { id: 'orders', name: 'Order management', text: 'Takes each new order, passes it to the right store and keeps its status up to date for everyone.', route: ['customers', 'orders', 'payment'] },
  { id: 'payment', name: 'Payment management', text: 'Charges the right total for an order and records whether the payment went through.', route: ['orders', 'payment', 'delivery'] },
  { id: 'delivery', name: 'Delivery management', text: 'Hands the order to a delivery person and follows it until it reaches the customer.', route: ['payment', 'delivery', 'customers'] },
  { id: 'reporting', name: 'Reporting and analytics', text: 'Turns orders and payments into reports, so the admin can see how the marketplace is doing.', route: ['orders', 'reporting', 'admin'] },
  { id: 'marketing', name: 'Marketing and promotions', text: 'Runs coupons, banners and campaigns, which change what customers see and what they pay.', route: ['reporting', 'marketing', 'payment'] },
];

export const marketLinks: [PartId, PartId][] = [
  ['admin', 'vendors'], ['vendors', 'products'], ['products', 'customers'], ['customers', 'orders'], ['orders', 'payment'], ['payment', 'delivery'],
  ['delivery', 'customers'], ['vendors', 'orders'], ['orders', 'reporting'], ['reporting', 'admin'], ['marketing', 'reporting'], ['marketing', 'payment'],
];

/** The way of an order. `route` starts where the step before it ended, or stays on one part. */
export const marketSteps: { part: PartId; text: string; route: PartId[] }[] = [
  { part: 'admin', text: 'Super Admin manages the marketplace.', route: ['admin'] },
  { part: 'vendors', text: 'Vendors manage their stores.', route: ['admin', 'vendors'] },
  { part: 'products', text: 'Vendors manage products and inventory.', route: ['vendors', 'products'] },
  { part: 'customers', text: 'Customers browse products and place orders.', route: ['products', 'customers'] },
  { part: 'orders', text: 'Order management handles the order.', route: ['customers', 'orders'] },
  { part: 'payment', text: 'The payment is processed.', route: ['orders', 'payment'] },
  { part: 'delivery', text: 'Delivery brings the order to the customer.', route: ['payment', 'delivery', 'customers'] },
  { part: 'admin', text: 'Admin monitors the operations.', route: ['orders', 'reporting', 'admin'] },
];

export type AreaId =
  | 'admin-panel' | 'vendor-panel' | 'customer-app' | 'inventory' | 'lifecycle' | 'gateway'
  | 'delivery' | 'api' | 'roles' | 'platforms' | 'regression' | 'functional';

const everything = marketParts.map((p) => p.id);

/** What is tested on such a marketplace, and which parts each area covers. */
export const testingAreas: { id: AreaId; name: string; text: string; covers: PartId[] }[] = [
  { id: 'admin-panel', name: 'Admin Panel Testing', text: 'Checks that a setting can be saved, and that it then takes effect in the stores and in the app.', covers: ['admin', 'vendors', 'reporting', 'marketing'] },
  { id: 'vendor-panel', name: 'Vendor Panel Testing', text: 'Checks that a store can do its daily work in the store panel, and sees only its own products and orders.', covers: ['vendors', 'products', 'orders'] },
  { id: 'customer-app', name: 'Customer Application Testing', text: 'Checks the way of a customer through the app, from browsing and the cart to following the order.', covers: ['customers', 'products', 'orders', 'payment'] },
  { id: 'inventory', name: 'Product and Inventory Testing', text: 'Checks that prices and variations are right, and that the stock follows every sale and every cancellation.', covers: ['products', 'vendors', 'customers'] },
  { id: 'lifecycle', name: 'Order Lifecycle Testing', text: 'Checks every status from placed to delivered or cancelled, and that all sides see the same one.', covers: ['customers', 'vendors', 'orders', 'payment', 'delivery'] },
  { id: 'gateway', name: 'Payment Gateway Testing', text: 'Checks paid, failed and cancelled payments, and that each one leaves the order in the right state.', covers: ['payment', 'orders'] },
  { id: 'delivery', name: 'Delivery Management Testing', text: 'Checks that an order is assigned, picked up and delivered, and that the customer can follow it.', covers: ['delivery', 'orders', 'customers'] },
  { id: 'api', name: 'API Testing', text: 'Checks the requests between app, panels and server: status codes, returned data and clear errors for wrong input.', covers: ['customers', 'vendors', 'products', 'orders', 'payment', 'delivery'] },
  { id: 'roles', name: 'Role-Based Access Control Testing', text: 'Checks that admin, store, delivery person and customer each reach only what their role allows.', covers: ['admin', 'vendors', 'customers', 'delivery'] },
  { id: 'platforms', name: 'Cross-Platform Testing', text: 'Checks that the same action gives the same result in the browser panels and in the mobile apps.', covers: ['admin', 'vendors', 'customers', 'delivery'] },
  { id: 'regression', name: 'Regression Testing', text: 'Checks that what worked before a change still works after it, along the whole way of an order.', covers: everything },
  { id: 'functional', name: 'Functional Testing', text: 'Checks that each feature does what its requirement says, with valid and with invalid input.', covers: everything },
];
