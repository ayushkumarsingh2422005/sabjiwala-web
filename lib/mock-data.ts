export type ProductType = "vegetable" | "seed";

export type Product = {
  id: string;
  slug: string;
  name: string;
  type: ProductType;
  unit: string;
  price: number;
  stock: number;
  organic: boolean;
  description: string;
  image: string;
};

export type OrderStatus =
  | "Placed"
  | "Paid"
  | "Confirmed"
  | "Assigned"
  | "Picked"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type Order = {
  id: string;
  customer: string;
  phone: string;
  total: number;
  status: OrderStatus;
  items: { name: string; qty: number; unit: string }[];
  address: string;
  partner?: string;
  placedAt: string;
};

export type Partner = {
  id: string;
  name: string;
  phone: string;
  zone: string;
  active: boolean;
  ordersToday: number;
};

export const products: Product[] = [
  {
    id: "p1",
    slug: "organic-tomato",
    name: "Organic Tomato",
    type: "vegetable",
    unit: "kg",
    price: 48,
    stock: 120,
    organic: true,
    description:
      "Vine-ripened tomatoes grown without synthetic pesticides. Firm, juicy, and ready for everyday cooking.",
    image: "/products/tomato.jpg",
  },
  {
    id: "p2",
    slug: "farm-spinach",
    name: "Farm Spinach",
    type: "vegetable",
    unit: "bunch",
    price: 28,
    stock: 80,
    organic: true,
    description:
      "Fresh leafy spinach harvested same morning. Cleaned lightly — rinse before use.",
    image: "/products/spinach.jpg",
  },
  {
    id: "p3",
    slug: "carrot-bunch",
    name: "Sweet Carrots",
    type: "vegetable",
    unit: "kg",
    price: 42,
    stock: 95,
    organic: true,
    description:
      "Crisp orange carrots with natural sweetness. Ideal for salads, juices, and sabzi.",
    image: "/products/carrot.jpg",
  },
  {
    id: "p4",
    slug: "cauliflower",
    name: "Cauliflower",
    type: "vegetable",
    unit: "pc",
    price: 55,
    stock: 40,
    organic: true,
    description:
      "Compact white heads with tight florets. Minimal pesticides, full flavour.",
    image: "/products/cauli2.jpg",
  },
  {
    id: "p5",
    slug: "green-chilli",
    name: "Green Chilli",
    type: "vegetable",
    unit: "250g",
    price: 22,
    stock: 60,
    organic: true,
    description: "Medium-heat green chillies for daily kitchen use.",
    image: "/products/pepper.jpg",
  },
  {
    id: "p6",
    slug: "okra",
    name: "Bhindi / Okra",
    type: "vegetable",
    unit: "kg",
    price: 58,
    stock: 70,
    organic: true,
    description: "Tender okra pods, hand-picked for firm texture and low seeds.",
    image: "/products/lettuce.jpg",
  },
  {
    id: "p7",
    slug: "tomato-seeds",
    name: "Tomato Seeds — Heirloom",
    type: "seed",
    unit: "packet",
    price: 75,
    stock: 200,
    organic: true,
    description:
      "Open-pollinated heirloom tomato seeds. Approx. 50 seeds per packet. Germination guide included.",
    image: "/products/tomato-vine.jpg",
  },
  {
    id: "p8",
    slug: "coriander-seeds",
    name: "Coriander Seeds",
    type: "seed",
    unit: "packet",
    price: 45,
    stock: 180,
    organic: true,
    description:
      "Fast-germinating coriander for kitchen gardens and balcony pots.",
    image: "/products/seeds-soil.jpg",
  },
  {
    id: "p9",
    slug: "spinach-seeds",
    name: "Spinach Seeds",
    type: "seed",
    unit: "packet",
    price: 40,
    stock: 150,
    organic: true,
    description: "Cool-season spinach variety suited for Indian winters.",
    image: "/products/seeds-garden.jpg",
  },
  {
    id: "p10",
    slug: "cucumber",
    name: "Cucumber",
    type: "vegetable",
    unit: "kg",
    price: 36,
    stock: 55,
    organic: true,
    description: "Cool, crisp cucumbers — thin skin, mild flavour.",
    image: "/products/cucumber.jpg",
  },
]

export const cartItems = [
  { product: products[0], qty: 2 },
  { product: products[1], qty: 1 },
  { product: products[6], qty: 1 },
];

export const orders: Order[] = [
  {
    id: "ORD-1042",
    customer: "Ananya Sharma",
    phone: "+91 98765 43210",
    total: 246,
    status: "Paid",
    items: [
      { name: "Organic Tomato", qty: 2, unit: "kg" },
      { name: "Farm Spinach", qty: 1, unit: "bunch" },
    ],
    address: "12, Green Park, Indore",
    placedAt: "Today, 9:14 AM",
  },
  {
    id: "ORD-1041",
    customer: "Rahul Mehta",
    phone: "+91 91234 56780",
    total: 188,
    status: "Assigned",
    items: [
      { name: "Sweet Carrots", qty: 1, unit: "kg" },
      { name: "Cucumber", qty: 2, unit: "kg" },
    ],
    address: "44, Vijay Nagar, Indore",
    partner: "Vikram Singh",
    placedAt: "Today, 8:02 AM",
  },
  {
    id: "ORD-1038",
    customer: "Priya Nair",
    phone: "+91 99887 66554",
    total: 320,
    status: "Out for Delivery",
    items: [
      { name: "Cauliflower", qty: 2, unit: "pc" },
      { name: "Tomato Seeds — Heirloom", qty: 1, unit: "packet" },
    ],
    address: "8, Palasia Square, Indore",
    partner: "Asha Verma",
    placedAt: "Yesterday, 6:40 PM",
  },
  {
    id: "ORD-1032",
    customer: "Dev Patel",
    phone: "+91 90011 22334",
    total: 142,
    status: "Delivered",
    items: [{ name: "Bhindi / Okra", qty: 1, unit: "kg" }],
    address: "21, Rajendra Nagar, Indore",
    partner: "Vikram Singh",
    placedAt: "Yesterday, 11:20 AM",
  },
];

export const partners: Partner[] = [
  {
    id: "dp1",
    name: "Vikram Singh",
    phone: "+91 98111 22233",
    zone: "North Indore",
    active: true,
    ordersToday: 4,
  },
  {
    id: "dp2",
    name: "Asha Verma",
    phone: "+91 98222 33445",
    zone: "Central",
    active: true,
    ordersToday: 3,
  },
  {
    id: "dp3",
    name: "Imran Khan",
    phone: "+91 98333 44556",
    zone: "South Indore",
    active: false,
    ordersToday: 0,
  },
];

export const heroImage =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=2000&q=80";

export function formatInr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}
