import type { CatalogItem } from '../types/billing';

export const SEED_PARTS_LIST: Omit<CatalogItem, 'id'>[] = [
  // Parts with last rate (₹)
  { name: 'Engine Oil Shell 5W40 (per litre)', category: 'Part', last_rate: 1094 },
  { name: 'Oil Filter', category: 'Part', last_rate: 247 },
  { name: 'Air Filter', category: 'Part', last_rate: 480 },
  { name: 'AC Filter', category: 'Part', last_rate: 400 },
  { name: 'Consumables', category: 'Part', last_rate: 350 },
  { name: 'Brake Pads Valeo', category: 'Part', last_rate: 1956 },
  { name: 'Brake Disc Bosch (each)', category: 'Part', last_rate: 1563 },
  { name: 'Wiper Blade', category: 'Part', last_rate: 820 },
  { name: 'Brake Light Bulb', category: 'Part', last_rate: 80 },
  { name: 'Brake Oil', category: 'Part', last_rate: 350 },
  { name: 'Wiper Spray Motor', category: 'Part', last_rate: 650 },

  // Work, no fixed rate
  { name: 'Battery Checkup', category: 'Work', last_rate: null },
  { name: 'Suspension Checkup', category: 'Work', last_rate: null },
  { name: 'Brakes Inspection', category: 'Work', last_rate: null },
  { name: 'Suspension Bushes Rubber Spray', category: 'Work', last_rate: null },
  { name: 'Engine Mounts Rubber Spray', category: 'Work', last_rate: null },
  { name: 'Engine Room Cleaning', category: 'Work', last_rate: null },
  { name: 'All Lights Checkup', category: 'Work', last_rate: null },
  { name: 'Black Smoke Checkup', category: 'Work', last_rate: null },
  { name: 'AC Performance Checkup', category: 'Work', last_rate: null },
  { name: 'All Doors Checkup', category: 'Work', last_rate: null },
  { name: 'Power Window Lubrication', category: 'Work', last_rate: null },
  { name: 'Washing', category: 'Work', last_rate: null },

  // Replacement items, no rate yet
  { name: 'Front Shock Absorber', category: 'Replacement', last_rate: null },
  { name: 'Rear Shock Absorber', category: 'Replacement', last_rate: null },
  { name: 'Mounting Pad', category: 'Replacement', last_rate: null },
  { name: 'Fuel Lid Opener', category: 'Replacement', last_rate: null },
  { name: 'Rear Wiper Blade', category: 'Replacement', last_rate: null },
  { name: 'Door Weather Strip', category: 'Replacement', last_rate: null },
  { name: 'Lower Arm', category: 'Replacement', last_rate: null },
  { name: 'Link Rod', category: 'Replacement', last_rate: null },
  { name: 'Rear Shock Buffer', category: 'Replacement', last_rate: null },
  { name: 'Silencer Bush', category: 'Replacement', last_rate: null },
  { name: 'Engine Mounting', category: 'Replacement', last_rate: null },
  { name: 'Tyre', category: 'Replacement', last_rate: null },
];
