// ============================================================================
// Seed data for the demo. Populates the in-memory store with a seller
// (Meena Ben), a buyer (Sarah Williams), an admin, and 5 realistic Indian
// artisan products so the marketplace looks populated out of the box.
// ============================================================================

import { store } from "./store";
import {
  DNKCentre,
  Product,
  SellerProfile,
  User,
} from "../models/types";
import { resetCounters } from "../utils/ids";

export const DEMO_SELLER_USER_ID = "user-seller-meena";
export const DEMO_BUYER_USER_ID = "user-buyer-sarah";
export const DEMO_ADMIN_USER_ID = "user-admin-dnk";

export function seedDatabase() {
  store.reset();
  // Reset demo ID counters too, so a mid-demo reset restarts order/shipment
  // IDs at -001 instead of continuing from wherever the previous session
  // left off.
  resetCounters();

  // ---------------------------------------------------------------------
  // Users
  // ---------------------------------------------------------------------
  const sellerUser: User = {
    id: DEMO_SELLER_USER_ID,
    name: "Meena Ben",
    email: "meena.ben@demo.dnk",
    role: "seller",
    createdAt: "2026-01-15T00:00:00.000Z",
  };

  const buyerUser: User = {
    id: DEMO_BUYER_USER_ID,
    name: "Sarah Williams",
    email: "sarah.williams@demo.dnk",
    role: "buyer",
    createdAt: "2026-02-01T00:00:00.000Z",
  };

  const adminUser: User = {
    id: DEMO_ADMIN_USER_ID,
    name: "DNK Operator",
    email: "operator@demo.dnk",
    role: "admin",
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  store.users.push(sellerUser, buyerUser, adminUser);

  // Extra sellers so the marketplace shows more than one artisan.
  const otherSellerUsers: User[] = [
    {
      id: "user-seller-ravi",
      name: "Ravi Kumar",
      email: "ravi.kumar@demo.dnk",
      role: "seller",
      createdAt: "2026-01-20T00:00:00.000Z",
    },
    {
      id: "user-seller-lakshmi",
      name: "Lakshmi Devi",
      email: "lakshmi.devi@demo.dnk",
      role: "seller",
      createdAt: "2026-01-22T00:00:00.000Z",
    },
  ];
  store.users.push(...otherSellerUsers);

  // ---------------------------------------------------------------------
  // Seller profiles
  // ---------------------------------------------------------------------
  const meenaProfile: SellerProfile = {
    id: "seller-meena-handicrafts",
    userId: DEMO_SELLER_USER_ID,
    businessName: "Meena Handicrafts",
    location: "Kutch, Gujarat, India",
    bio: "Third-generation embroidery artisans preserving traditional Kutch craft.",
    craftFocus: "Traditional Kutch Embroidery",
    verificationStatus: "verified",
    trustStatus: "export_ready",
    successfulShipments: 124,
    totalOrders: 128,
    sellerSince: "2026",
    verification: {
      identityVerified: true,
      businessDetailsVerified: true,
      productOriginDeclared: true,
      exportEligible: true,
    },
  };

  const raviProfile: SellerProfile = {
    id: "seller-ravi-woodcraft",
    userId: "user-seller-ravi",
    businessName: "Kumar Woodcraft Studio",
    location: "Saharanpur, Uttar Pradesh, India",
    bio: "Hand-carved wooden decor and furniture accents.",
    craftFocus: "Traditional Saharanpur Woodcraft",
    verificationStatus: "verified",
    trustStatus: "export_ready",
    successfulShipments: 47,
    totalOrders: 52,
    sellerSince: "2026",
    verification: {
      identityVerified: true,
      businessDetailsVerified: true,
      productOriginDeclared: true,
      exportEligible: true,
    },
  };

  const lakshmiProfile: SellerProfile = {
    id: "seller-lakshmi-textiles",
    userId: "user-seller-lakshmi",
    businessName: "Devi Handloom Textiles",
    location: "Kanchipuram, Tamil Nadu, India",
    bio: "Handwoven silk and cotton textiles from Kanchipuram weavers.",
    craftFocus: "Handloom Weaving & Silversmithing",
    verificationStatus: "verified",
    trustStatus: "export_ready",
    successfulShipments: 89,
    totalOrders: 94,
    sellerSince: "2026",
    verification: {
      identityVerified: true,
      businessDetailsVerified: true,
      productOriginDeclared: true,
      exportEligible: true,
    },
  };

  store.sellerProfiles.push(meenaProfile, raviProfile, lakshmiProfile);

  // ---------------------------------------------------------------------
  // Products
  // ---------------------------------------------------------------------
  const products: Product[] = [
    {
      id: "product-kutch-bag",
      sellerId: meenaProfile.id,
      name: "Handmade Kutch Embroidery Bag",
      category: "Handicrafts",
      description:
        "Traditional hand-embroidered bag made by artisans in Kutch, Gujarat, using mirror work and vibrant thread patterns passed down through generations.",
      material: "Cotton base fabric, mirror work, hand thread embroidery",
      aiListing: {
        title: "Handcrafted Kutch Embroidery Bag",
        description:
          "Handcrafted by artisans in Kutch, Gujarat, this traditional embroidery bag combines Indian craftsmanship with contemporary everyday style. Each piece features intricate mirror work and vibrant thread embroidery, making it a unique statement accessory.",
        shortDescription:
          "Traditional Kutch embroidery bag, handcrafted in Gujarat with vibrant mirror work.",
        keywords: [
          "Kutch embroidery",
          "Indian handicraft",
          "handmade bag",
          "Gujarat artisan",
          "traditional Indian textile",
        ],
        suggestedCategory: "Handicrafts",
        highlights: [
          "100% handmade by Kutch artisans",
          "Traditional mirror-work embroidery",
          "Durable cotton base fabric",
          "Supports rural artisan livelihoods",
        ],
        craftStory:
          "Kutch embroidery is a centuries-old textile art from Gujarat, passed down through generations of artisan families. Each bag is hand-stitched with mirror work and vibrant thread patterns unique to the region. (Demo/seeded craft story.)",
        material: "Cotton base fabric, mirror work, hand thread embroidery",
        generatedAt: "2026-02-10T00:00:00.000Z",
        source: "mock",
      },
      price: 1600,
      weight: 0.6,
      dimensions: { length: 32, width: 12, height: 24 },
      origin: "Kutch, Gujarat, India",
      quantity: 25,
      images: ["/images/products/kutch-embroidery-bag.svg"],
      status: "published",
      createdAt: "2026-02-10T00:00:00.000Z",
    },
    {
      id: "product-wood-elephant",
      sellerId: raviProfile.id,
      name: "Hand-Carved Rosewood Elephant Set",
      category: "Home Decor",
      description:
        "Set of three hand-carved rosewood elephant figurines, traditionally crafted in Saharanpur, symbolizing strength and good luck.",
      material: "Genuine rosewood, natural polish finish",
      aiListing: {
        title: "Hand-Carved Rosewood Elephant Figurine Set (Set of 3)",
        description:
          "A beautifully hand-carved set of three rosewood elephants from Saharanpur, India's centre for fine woodcraft. Each figurine is carved by skilled artisans and finished with a natural polish, making it an elegant addition to any home.",
        shortDescription:
          "Hand-carved rosewood elephant trio from Saharanpur's master woodcraft artisans.",
        keywords: [
          "wooden elephant decor",
          "Indian woodcraft",
          "rosewood carving",
          "Saharanpur handicraft",
          "handmade home decor",
        ],
        suggestedCategory: "Home Decor",
        highlights: [
          "Set of 3 hand-carved figurines",
          "Genuine rosewood",
          "Natural polish finish",
          "Traditional Saharanpur craftsmanship",
        ],
        craftStory:
          "Saharanpur has been a centre for fine woodcraft for generations. Each elephant is carved by hand and finished with a natural polish by artisans trained in this traditional craft. (Demo/seeded craft story.)",
        material: "Genuine rosewood, natural polish finish",
        generatedAt: "2026-02-08T00:00:00.000Z",
        source: "mock",
      },
      price: 2200,
      weight: 1.4,
      dimensions: { length: 28, width: 18, height: 16 },
      origin: "Saharanpur, Uttar Pradesh, India",
      quantity: 15,
      images: ["/images/products/rosewood-elephant-set.svg"],
      status: "published",
      createdAt: "2026-02-08T00:00:00.000Z",
    },
    {
      id: "product-kanchipuram-saree",
      sellerId: lakshmiProfile.id,
      name: "Kanchipuram Handloom Silk Saree",
      category: "Textiles",
      description:
        "Pure silk handloom saree woven in Kanchipuram with traditional gold zari border, a heritage textile of South India.",
      material: "100% pure mulberry silk, gold zari border",
      aiListing: {
        title: "Kanchipuram Handloom Pure Silk Saree with Zari Border",
        description:
          "Woven by master weavers in Kanchipuram, Tamil Nadu, this pure silk saree features a traditional gold zari border and rich temple motifs. A timeless piece of Indian handloom heritage, perfect for special occasions.",
        shortDescription:
          "Heritage Kanchipuram silk saree with handwoven gold zari border.",
        keywords: [
          "Kanchipuram silk saree",
          "Indian handloom",
          "zari border saree",
          "Tamil Nadu textile",
          "traditional silk weave",
        ],
        suggestedCategory: "Textiles",
        highlights: [
          "100% pure mulberry silk",
          "Handwoven gold zari border",
          "Traditional temple motif design",
          "Certified handloom product",
        ],
        craftStory:
          "Kanchipuram has been a centre of silk weaving for centuries. Master weavers hand-weave each saree with a traditional gold zari border and temple motifs unique to this South Indian heritage craft. (Demo/seeded craft story.)",
        material: "100% pure mulberry silk, gold zari border",
        generatedAt: "2026-02-05T00:00:00.000Z",
        source: "mock",
      },
      price: 8500,
      weight: 0.8,
      dimensions: { length: 40, width: 30, height: 5 },
      origin: "Kanchipuram, Tamil Nadu, India",
      quantity: 8,
      images: ["/images/products/kanchipuram-saree.svg"],
      status: "published",
      createdAt: "2026-02-05T00:00:00.000Z",
    },
    {
      id: "product-blue-pottery",
      sellerId: meenaProfile.id,
      name: "Jaipur Blue Pottery Vase",
      category: "Home Decor",
      description:
        "Hand-painted blue pottery vase from Jaipur, made using traditional quartz-based ceramic techniques and cobalt blue dyes.",
      material: "Quartz-based ceramic, cobalt blue dye, hand-painted",
      aiListing: {
        title: "Handcrafted Jaipur Blue Pottery Decorative Vase",
        description:
          "A striking decorative vase made using Jaipur's iconic blue pottery technique. Hand-painted with cobalt blue floral motifs, this quartz-ceramic piece brings a distinctive Rajasthani art form into any interior space.",
        shortDescription:
          "Hand-painted Jaipur blue pottery vase with traditional floral motifs.",
        keywords: [
          "Jaipur blue pottery",
          "Rajasthani ceramic art",
          "hand-painted vase",
          "Indian home decor",
          "quartz ceramic craft",
        ],
        suggestedCategory: "Home Decor",
        highlights: [
          "Traditional Jaipur blue pottery technique",
          "Hand-painted cobalt blue motifs",
          "Lightweight quartz-ceramic body",
          "Unique statement decor piece",
        ],
        craftStory:
          "Blue pottery is a distinctive Rajasthani craft using a quartz-based ceramic body rather than clay. Each vase is hand-painted with cobalt blue motifs by Jaipur artisans trained in this traditional technique. (Demo/seeded craft story.)",
        material: "Quartz-based ceramic, cobalt blue dye, hand-painted",
        generatedAt: "2026-02-03T00:00:00.000Z",
        source: "mock",
      },
      price: 1950,
      weight: 0.9,
      dimensions: { length: 15, width: 15, height: 26 },
      origin: "Jaipur, Rajasthan, India",
      quantity: 20,
      images: ["/images/products/blue-pottery-vase.svg"],
      status: "published",
      createdAt: "2026-02-03T00:00:00.000Z",
    },
    {
      id: "product-silver-jhumka",
      sellerId: lakshmiProfile.id,
      name: "Oxidised Silver Jhumka Earrings",
      category: "Jewellery",
      description:
        "Traditional oxidised silver jhumka earrings with intricate filigree work, handcrafted by South Indian silversmiths.",
      material: "Oxidised silver, hand filigree work",
      aiListing: {
        title: "Handcrafted Oxidised Silver Jhumka Earrings",
        description:
          "These traditional jhumka earrings are handcrafted by South Indian silversmiths using an oxidised silver finish and fine filigree detailing. A versatile ethnic accessory that pairs beautifully with both traditional and modern outfits.",
        shortDescription:
          "Handcrafted oxidised silver jhumka earrings with fine filigree work.",
        keywords: [
          "silver jhumka earrings",
          "oxidised silver jewellery",
          "Indian ethnic jewellery",
          "handmade earrings",
          "South Indian craft",
        ],
        suggestedCategory: "Jewellery",
        highlights: [
          "Handcrafted oxidised silver finish",
          "Fine filigree detailing",
          "Lightweight comfortable fit",
          "Traditional South Indian design",
        ],
        craftStory:
          "South Indian silversmiths have practiced filigree jhumka-making for generations. Each pair is hand-finished with an oxidised silver coating for a traditional antique look. (Demo/seeded craft story.)",
        material: "Oxidised silver, hand filigree work",
        generatedAt: "2026-02-01T00:00:00.000Z",
        source: "mock",
      },
      price: 1200,
      weight: 0.1,
      dimensions: { length: 6, width: 4, height: 2 },
      origin: "Madurai, Tamil Nadu, India",
      quantity: 40,
      images: ["/images/products/silver-jhumka-earrings.svg"],
      status: "published",
      createdAt: "2026-02-01T00:00:00.000Z",
    },
  ];

  store.products.push(...products);

  // ---------------------------------------------------------------------
  // DNK Centres (export centres seller can choose from)
  // ---------------------------------------------------------------------
  const dnkCentres: DNKCentre[] = [
    {
      id: "dnk-nadiad",
      name: "Nadiad Head Post Office",
      state: "Gujarat",
      dnkEnabled: true,
      internationalShipping: true,
      trackingAvailable: true,
    },
    {
      id: "dnk-ahmedabad",
      name: "Ahmedabad DNK",
      state: "Gujarat",
      dnkEnabled: true,
      internationalShipping: true,
      trackingAvailable: true,
    },
    {
      id: "dnk-mumbai",
      name: "Mumbai GPO Niryat Kendra",
      state: "Maharashtra",
      dnkEnabled: true,
      internationalShipping: true,
      trackingAvailable: true,
    },
    {
      id: "dnk-delhi",
      name: "New Delhi DNK",
      state: "Delhi",
      dnkEnabled: true,
      internationalShipping: true,
      trackingAvailable: true,
    },
  ];

  store.dnkCentres.push(...dnkCentres);
}
