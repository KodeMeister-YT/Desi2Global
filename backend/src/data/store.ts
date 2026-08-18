// ============================================================================
// In-memory data store.
//
// This project is designed to work with Supabase/Postgres, but to keep the
// hackathon demo 100% reliable without any database setup, all data lives in
// memory here. Swapping this for a real Postgres/Supabase layer later only
// requires re-implementing the functions in this file - nothing in the
// routes or services needs to change.
// ============================================================================

import {
  DNKCentre,
  DNKShipment,
  ExportDocument,
  ExportReadiness,
  Order,
  Product,
  SellerProfile,
  TrackingEvent,
  User,
} from "../models/types";

class Store {
  users: User[] = [];
  sellerProfiles: SellerProfile[] = [];
  products: Product[] = [];
  orders: Order[] = [];
  exportReadiness: ExportReadiness[] = [];
  documents: ExportDocument[] = [];
  shipments: DNKShipment[] = [];
  trackingEvents: TrackingEvent[] = [];
  dnkCentres: DNKCentre[] = [];

  reset() {
    this.users = [];
    this.sellerProfiles = [];
    this.products = [];
    this.orders = [];
    this.exportReadiness = [];
    this.documents = [];
    this.shipments = [];
    this.trackingEvents = [];
    this.dnkCentres = [];
  }
}

export const store = new Store();
