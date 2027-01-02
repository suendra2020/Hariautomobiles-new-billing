// Auto-extracted and verified from BCS_Labour_Finder_2022A_All_Tabs_Analysis.pdf
// Schedule: Bosch Car Service - Labour Charges 2022 (A) | Group 1.1 removed.
// All rates are labour-only (parts, consumables, and taxes are extra).

export type VehicleGroupCode = '1.2' | '2.1' | '2.2' | '3.1' | '3.2' | '4.1' | '4.2';
export type PaintFinish = 'Solid' | 'Metallic' | 'Pearl';
export type LabourRateValue = number | 'man_hour' | 'not_listed';

export interface VehicleGroupInfo {
  code: VehicleGroupCode;
  category: string;
  modelCount: number;
}

export interface VehicleModelEntry {
  model: string;
  group: VehicleGroupCode;
  category: string;
  variantNote?: string;
}

export interface BoschLabourService {
  id: string;
  module: string;
  name: string;
  isPainting: boolean;
  rates?: Record<VehicleGroupCode, LabourRateValue>;
  paintRates?: Record<VehicleGroupCode, Record<PaintFinish, number | null>>;
  reviewFlag?: string;
}

export const PAINT_FINISH_OPTIONS: PaintFinish[] = ['Solid', 'Metallic', 'Pearl'];

export const VEHICLE_GROUPS: VehicleGroupInfo[] = [
  { code: '1.2', category: 'Hatchback Regular', modelCount: 33 },
  { code: '2.1', category: 'Sedan Entry', modelCount: 21 },
  { code: '2.2', category: 'Sedan Regular', modelCount: 21 },
  { code: '3.1', category: 'MUV/SUV Entry', modelCount: 21 },
  { code: '3.2', category: 'MUV/SUV Regular', modelCount: 22 },
  { code: '4.1', category: 'Luxury Regular', modelCount: 11 },
  { code: '4.2', category: 'Luxury Premium', modelCount: 8 },
];

export const VEHICLE_GROUP_MAP: Record<VehicleGroupCode, VehicleGroupInfo> = VEHICLE_GROUPS.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<VehicleGroupCode, VehicleGroupInfo>
);

export const VEHICLE_MODELS: VehicleModelEntry[] = [
  { model: 'Maruti Swift', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Maruti Ritz', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Maruti Zen (1.2)', group: '1.2', category: 'Hatchback Regular', variantNote: 'Multiple variants in schedule — confirm group.' },
  { model: 'Maruti Baleno (New)', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Maruti Versa', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Hyundai Santro', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Hyundai i10', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Hyundai Grand i10', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Hyundai Grand i10 Neos', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Hyundai i20', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Hyundai Elite i20', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Hyundai Aura (1.2)', group: '1.2', category: 'Hatchback Regular', variantNote: 'Multiple variants in schedule — confirm group.' },
  { model: 'Hyundai Venue', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Chevrolet Sail UVA', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Tata Indica', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Tata Indica Vista', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Tata Tiago', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Tata Bolt', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Tata Xenon', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Honda Brio', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Honda Jazz', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Toyota Etios Liva', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Toyota Etios Cross', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Toyota Glanza (Glance)', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Renault Pulse', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Renault Triber', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Ford Figo', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Ford Fusion', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Fiat Punto', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Nissan Micra', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Mahindra Verito Vibe', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Skoda Fabia', group: '1.2', category: 'Hatchback Regular' },
  { model: 'VW Polo', group: '1.2', category: 'Hatchback Regular' },
  { model: 'Maruti Swift Dzire', group: '2.1', category: 'Sedan Entry' },
  { model: 'Maruti Esteem', group: '2.1', category: 'Sedan Entry' },
  { model: 'Maruti Kizashi', group: '2.1', category: 'Sedan Entry' },
  { model: 'Hyundai Accent', group: '2.1', category: 'Sedan Entry' },
  { model: 'Hyundai Xcent', group: '2.1', category: 'Sedan Entry' },
  { model: 'Hyundai Verna', group: '2.1', category: 'Sedan Entry' },
  { model: 'Hyundai Aura (2.1)', group: '2.1', category: 'Sedan Entry', variantNote: 'Multiple variants in schedule — confirm group.' },
  { model: 'Tata Indigo', group: '2.1', category: 'Sedan Entry' },
  { model: 'Tata Indigo Monza', group: '2.1', category: 'Sedan Entry' },
  { model: 'Tata Tigor', group: '2.1', category: 'Sedan Entry' },
  { model: 'Tata Zest', group: '2.1', category: 'Sedan Entry' },
  { model: 'Mahindra Logan', group: '2.1', category: 'Sedan Entry' },
  { model: 'Mahindra Verito', group: '2.1', category: 'Sedan Entry' },
  { model: 'Honda City (Petrol)', group: '2.1', category: 'Sedan Entry', variantNote: 'Petrol = Group 2.1, Diesel = Group 2.2.' },
  { model: 'Honda Amaze (Petrol)', group: '2.1', category: 'Sedan Entry' },
  { model: 'Honda Amaze (Diesel)', group: '2.1', category: 'Sedan Entry' },
  { model: 'Chevrolet Optra', group: '2.1', category: 'Sedan Entry' },
  { model: 'Chevrolet Optra Magnum', group: '2.1', category: 'Sedan Entry' },
  { model: 'Chevrolet Aveo', group: '2.1', category: 'Sedan Entry' },
  { model: 'Chevrolet Sail', group: '2.1', category: 'Sedan Entry' },
  { model: 'Ford Ikon', group: '2.1', category: 'Sedan Entry' },
  { model: 'Maruti SX4', group: '2.2', category: 'Sedan Regular' },
  { model: 'Maruti Ciaz', group: '2.2', category: 'Sedan Regular' },
  { model: 'Hyundai Elantra', group: '2.2', category: 'Sedan Regular' },
  { model: 'Ford Fiesta', group: '2.2', category: 'Sedan Regular' },
  { model: 'Ford Free Style', group: '2.2', category: 'Sedan Regular' },
  { model: 'Ford Aspire', group: '2.2', category: 'Sedan Regular' },
  { model: 'VW Ameo', group: '2.2', category: 'Sedan Regular' },
  { model: 'VW Vento', group: '2.2', category: 'Sedan Regular' },
  { model: 'Skoda Rapid', group: '2.2', category: 'Sedan Regular' },
  { model: 'Skoda Laura', group: '2.2', category: 'Sedan Regular' },
  { model: 'Renault Scala', group: '2.2', category: 'Sedan Regular' },
  { model: 'Renault Fluence', group: '2.2', category: 'Sedan Regular' },
  { model: 'Honda City (Diesel)', group: '2.2', category: 'Sedan Regular', variantNote: 'Petrol = Group 2.1, Diesel = Group 2.2.' },
  { model: 'Honda Civic', group: '2.2', category: 'Sedan Regular' },
  { model: 'Honda Accord', group: '2.2', category: 'Sedan Regular' },
  { model: 'Toyota Yaris', group: '2.2', category: 'Sedan Regular' },
  { model: 'Toyota Altis', group: '2.2', category: 'Sedan Regular' },
  { model: 'Toyota Camry', group: '2.2', category: 'Sedan Regular' },
  { model: 'Toyota Corolla', group: '2.2', category: 'Sedan Regular' },
  { model: 'Fiat Linea', group: '2.2', category: 'Sedan Regular' },
  { model: 'Chevrolet Cruze', group: '2.2', category: 'Sedan Regular' },
  { model: 'Maruti Brezza', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Maruti Gypsy', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Maruti Ertiga', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Mahindra Xylo', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Mahindra Bolero', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Mahindra TUV300', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Mahindra Quanto (Quanta)', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Mahindra XUV300', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Tata Sumo', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Tata Nexon', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Chevrolet Tavera', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Chevrolet Enjoy', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Toyota Qualis (Quails)', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Toyota Urban Cruiser', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Renault Lodgy', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Renault Kiger', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Honda WR-V', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Honda BR-V', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Honda Mobilio', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Ford EcoSport', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Nissan Magnite', group: '3.1', category: 'MUV/SUV Entry' },
  { model: 'Maruti S Cross', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Maruti Grand Vitara', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Hyundai Creta', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Hyundai Santa Fe', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Hyundai Tucson', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Tata Safari', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Tata Aria', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Tata Hexa', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Mahindra Scorpio', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Renault Duster', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Mahindra Marazzo', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Mahindra XUV500', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Mahindra Thar', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Honda CR-V', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Toyota Innova', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Toyota Innova Crysta', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Toyota Fortuner', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Nissan Terrano', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Fiat Jeep', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Fiat Aventura', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Renault Capture', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Chevrolet Captiva', group: '3.2', category: 'MUV/SUV Regular' },
  { model: 'Skoda Octavia', group: '4.1', category: 'Luxury Regular' },
  { model: 'Skoda Superb', group: '4.1', category: 'Luxury Regular' },
  { model: 'Skoda Yeti', group: '4.1', category: 'Luxury Regular' },
  { model: 'Skoda Kodiak', group: '4.1', category: 'Luxury Regular' },
  { model: 'VW Jetta', group: '4.1', category: 'Luxury Regular' },
  { model: 'VW Passat', group: '4.1', category: 'Luxury Regular' },
  { model: 'VW Tiguan', group: '4.1', category: 'Luxury Regular' },
  { model: 'Ford Endeavor', group: '4.1', category: 'Luxury Regular' },
  { model: 'Ford Mondeo', group: '4.1', category: 'Luxury Regular' },
  { model: 'Mitsubishi Pajero', group: '4.1', category: 'Luxury Regular' },
  { model: 'Renault Koleos', group: '4.1', category: 'Luxury Regular' },
  { model: 'Mercedes-Benz (all)', group: '4.2', category: 'Luxury Premium' },
  { model: 'BMW (all)', group: '4.2', category: 'Luxury Premium' },
  { model: 'Audi (all)', group: '4.2', category: 'Luxury Premium' },
  { model: 'Range Rover (all)', group: '4.2', category: 'Luxury Premium' },
  { model: 'Land Rover (all)', group: '4.2', category: 'Luxury Premium' },
  { model: 'Jaguar (all)', group: '4.2', category: 'Luxury Premium' },
  { model: 'Porsche (all)', group: '4.2', category: 'Luxury Premium' },
  { model: 'Volvo (all)', group: '4.2', category: 'Luxury Premium' },
];

export const BOSCH_LABOUR_SERVICES: BoschLabourService[] = [
  { id: 'standard-services-paid-service-package-as-per-scope-above', module: 'Standard Services', name: 'Paid Service package as per scope above', isPainting: false, rates: { '1.2': 1725, '2.1': 2200, '2.2': 2240, '3.1': 2400, '3.2': 2640, '4.1': 4320, '4.2': 6000 } },
  { id: 'standard-services-diagnostic-scanning', module: 'Standard Services', name: 'Diagnostic Scanning', isPainting: false, rates: { '1.2': 675, '2.1': 675, '2.2': 675, '3.1': 750, '3.2': 750, '4.1': 1500, '4.2': 1500 } },
  { id: 'standard-services-general-checkup-30-points', module: 'Standard Services', name: 'General Checkup (30 points)', isPainting: false, rates: { '1.2': 440, '2.1': 750, '2.2': 750, '3.1': 830, '3.2': 830, '4.1': 1650, '4.2': 1650 } },
  { id: 'standard-services-engine-oil-replace', module: 'Standard Services', name: 'Engine Oil Replace', isPainting: false, rates: { '1.2': 330, '2.1': 450, '2.2': 450, '3.1': 550, '3.2': 550, '4.1': 750, '4.2': 850 } },
  { id: 'standard-services-brake-overhaul-fr', module: 'Standard Services', name: 'Brake Overhaul - FR', isPainting: false, rates: { '1.2': 250, '2.1': 375, '2.2': 375, '3.1': 550, '3.2': 550, '4.1': 1650, '4.2': 2200 } },
  { id: 'standard-services-brake-overhaul-rr', module: 'Standard Services', name: 'Brake Overhaul - RR', isPainting: false, rates: { '1.2': 225, '2.1': 350, '2.2': 350, '3.1': 550, '3.2': 550, '4.1': 1800, '4.2': 2200 } },
  { id: 'standard-services-front-suspension-overhaul', module: 'Standard Services', name: 'Front Suspension Overhaul', isPainting: false, rates: { '1.2': 1760, '2.1': 1980, '2.2': 2450, '3.1': 3300, '3.2': 3300, '4.1': 'man_hour', '4.2': 'man_hour' } },
  { id: 'standard-services-ac-gas-charging', module: 'Standard Services', name: 'AC Gas Charging', isPainting: false, rates: { '1.2': 1750, '2.1': 1999, '2.2': 2450, '3.1': 2750, '3.2': 2750, '4.1': 3250, '4.2': 3500 } },
  { id: 'standard-services-wheel-alignment', module: 'Standard Services', name: 'Wheel Alignment', isPainting: false, rates: { '1.2': 440, '2.1': 550, '2.2': 550, '3.1': 750, '3.2': 750, '4.1': 1650, '4.2': 2200 } },
  { id: 'standard-services-wheel-balancing-alloy-normal', module: 'Standard Services', name: 'Wheel Balancing (Alloy / Normal)', isPainting: false, rates: { '1.2': 100, '2.1': 90, '2.2': 100, '3.1': 100, '3.2': 100, '4.1': 150, '4.2': 150 } },
  { id: 'standard-services-tyre-change-alloy-normal', module: 'Standard Services', name: 'Tyre Change (Alloy / Normal)', isPainting: false, rates: { '1.2': 90, '2.1': 90, '2.2': 90, '3.1': 90, '3.2': 90, '4.1': 250, '4.2': 250 } },
  { id: 'standard-services-washing-and-cleaning', module: 'Standard Services', name: 'Washing and Cleaning', isPainting: false, rates: { '1.2': 500, '2.1': 500, '2.2': 500, '3.1': 750, '3.2': 750, '4.1': 1000, '4.2': 1000 } },
  { id: 'standard-services-other-services-per-hour-rate', module: 'Standard Services', name: 'Other Services/Per Hour Rate', isPainting: false, rates: { '1.2': 660, '2.1': 830, '2.2': 830, '3.1': 1320, '3.2': 1320, '4.1': 2300, '4.2': 2750 } },
  { id: 'filters-fuel-intake-replacement-air-filter', module: 'Filters & Fuel Intake', name: 'Replacement Air Filter', isPainting: false, rates: { '1.2': 125, '2.1': 150, '2.2': 185, '3.1': 225, '3.2': 250, '4.1': 350, '4.2': 'man_hour' } },
  { id: 'filters-fuel-intake-replacement-fuel-filter', module: 'Filters & Fuel Intake', name: 'Replacement Fuel Filter', isPainting: false, rates: { '1.2': 250, '2.1': 450, '2.2': 490, '3.1': 550, '3.2': 650, '4.1': 1200, '4.2': 'man_hour' } },
  { id: 'filters-fuel-intake-replacement-ac-filter', module: 'Filters & Fuel Intake', name: 'Replacement AC filter', isPainting: false, rates: { '1.2': 150, '2.1': 175, '2.2': 250, '3.1': 225, '3.2': 350, '4.1': 550, '4.2': 'man_hour' } },
  { id: 'filters-fuel-intake-replacement-spark-plug-each', module: 'Filters & Fuel Intake', name: 'Replacement Spark Plug Each', isPainting: false, rates: { '1.2': 90, '2.1': 125, '2.2': 150, '3.1': 150, '3.2': 150, '4.1': 220, '4.2': 'man_hour' } },
  { id: 'filters-fuel-intake-replacement-throttle-body', module: 'Filters & Fuel Intake', name: 'Replacement Throttle body', isPainting: false, rates: { '1.2': 550, '2.1': 650, '2.2': 750, '3.1': 950, '3.2': 1050, '4.1': 1750, '4.2': 'man_hour' } },
  { id: 'filters-fuel-intake-overhaul-throttle-body', module: 'Filters & Fuel Intake', name: 'Overhaul Throttle Body', isPainting: false, rates: { '1.2': 450, '2.1': 750, '2.2': 850, '3.1': 1250, '3.2': 1350, '4.1': 2250, '4.2': 'man_hour' } },
  { id: 'filters-fuel-intake-injector-cleaning-petrol-each', module: 'Filters & Fuel Intake', name: 'Injector Cleaning Petrol Each', isPainting: false, rates: { '1.2': 250, '2.1': 350, '2.2': 450, '3.1': 650, '3.2': 650, '4.1': 1500, '4.2': 'man_hour' } },
  { id: 'filters-fuel-intake-replacement-accelerator-cable', module: 'Filters & Fuel Intake', name: 'Replacement Accelerator cable', isPainting: false, rates: { '1.2': 375, '2.1': 400, '2.2': 425, '3.1': 750, '3.2': 750, '4.1': 'man_hour', '4.2': 'man_hour' } },
  { id: 'filters-fuel-intake-replacement-hood-cable', module: 'Filters & Fuel Intake', name: 'Replacement Hood Cable', isPainting: false, rates: { '1.2': 375, '2.1': 625, '2.2': 650, '3.1': 750, '3.2': 750, '4.1': 'man_hour', '4.2': 'man_hour' } },
  { id: 'brakes-brake-pad-replacement-fr', module: 'Brakes', name: 'Brake Pad Replacement - FR', isPainting: false, rates: { '1.2': 425, '2.1': 550, '2.2': 625, '3.1': 770, '3.2': 770, '4.1': 1650, '4.2': 1850 } },
  { id: 'brakes-replacement-brake-disc-brake-pad-r-r-extra-each', module: 'Brakes', name: 'Replacement Brake Disc (Brake Pad R/R Extra) (Each)', isPainting: false, rates: { '1.2': 375, '2.1': 575, '2.2': 575, '3.1': 850, '3.2': 950, '4.1': 1200, '4.2': 1200 } },
  { id: 'brakes-replacement-caliper-pin-each-side', module: 'Brakes', name: 'Replacement Caliper Pin Each Side', isPainting: false, rates: { '1.2': 250, '2.1': 350, '2.2': 375, '3.1': 550, '3.2': 650, '4.1': 950, '4.2': 1250 } },
  { id: 'brakes-replacement-caliper-assy-each', module: 'Brakes', name: 'Replacement Caliper Assy (Each)', isPainting: false, rates: { '1.2': 750, '2.1': 850, '2.2': 925, '3.1': 1050, '3.2': 1050, '4.1': 1150, '4.2': 3100 } },
  { id: 'brakes-replacement-wheel-cylinder-each-system-bleeding-extra', module: 'Brakes', name: 'Replacement Wheel Cylinder (Each) System Bleeding Extra', isPainting: false, rates: { '1.2': 350, '2.1': 450, '2.2': 525, '3.1': 650, '3.2': 650, '4.1': 1200, '4.2': 'man_hour' } },
  { id: 'brakes-overhaul-wheel-cylinder-each-system-bleeding-extra', module: 'Brakes', name: 'Overhaul wheel Cylinder (Each) System Bleeding Extra', isPainting: false, rates: { '1.2': 750, '2.1': 750, '2.2': 750, '3.1': 750, '3.2': 750, '4.1': 950, '4.2': 'man_hour' } },
  { id: 'brakes-replacement-brake-liner-set', module: 'Brakes', name: 'Replacement Brake Liner Set', isPainting: false, rates: { '1.2': 650, '2.1': 730, '2.2': 820, '3.1': 1050, '3.2': 1050, '4.1': 1950, '4.2': 'man_hour' } },
  { id: 'brakes-replacement-hand-brake-cable', module: 'Brakes', name: 'Replacement Hand Brake Cable', isPainting: false, rates: { '1.2': 575, '2.1': 750, '2.2': 900, '3.1': 1250, '3.2': 1250, '4.1': 1500, '4.2': 'man_hour' } },
  { id: 'brakes-replacement-brake-master-cylinder', module: 'Brakes', name: 'Replacement Brake Master Cylinder', isPainting: false, rates: { '1.2': 850, '2.1': 850, '2.2': 970, '3.1': 1250, '3.2': 1250, '4.1': 1350, '4.2': 'man_hour' } },
  { id: 'brakes-replacement-vacuum-booster', module: 'Brakes', name: 'Replacement Vacuum Booster', isPainting: false, rates: { '1.2': 1450, '2.1': 1050, '2.2': 1350, '3.1': 1750, '3.2': 1850, '4.1': 2450, '4.2': 'man_hour' }, reviewFlag: 'Review flag: Group 2.1 (Rs 1,050) is lower than Group 1.2 (Rs 1,450) in the 2022(A) sheet — confirm before quoting.' },
  { id: 'brakes-replacement-brake-pipe-each-system-bleeding-extra', module: 'Brakes', name: 'Replacement Brake Pipe (Each) System Bleeding Extra', isPainting: false, rates: { '1.2': 350, '2.1': 380, '2.2': 475, '3.1': 650, '3.2': 650, '4.1': 850, '4.2': 'man_hour' } },
  { id: 'brakes-system-bleeding-hydraulic-brake', module: 'Brakes', name: 'System Bleeding Hydraulic Brake', isPainting: false, rates: { '1.2': 450, '2.1': 450, '2.2': 450, '3.1': 550, '3.2': 550, '4.1': 850, '4.2': 'man_hour' } },
  { id: 'brakes-replacement-brake-drum-each', module: 'Brakes', name: 'Replacement Brake Drum (Each)', isPainting: false, rates: { '1.2': 450, '2.1': 450, '2.2': 550, '3.1': 550, '3.2': 550, '4.1': 750, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-link-rod-each', module: 'Suspension', name: 'Replacement Link Rod (Each)', isPainting: false, rates: { '1.2': 225, '2.1': 245, '2.2': 300, '3.1': 350, '3.2': 375, '4.1': 450, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-tie-rod-end-each', module: 'Suspension', name: 'Replacement Tie Rod End (Each)', isPainting: false, rates: { '1.2': 350, '2.1': 410, '2.2': 490, '3.1': 675, '3.2': 750, '4.1': 850, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-lower-arm-each', module: 'Suspension', name: 'Replacement Lower Arm (Each)', isPainting: false, rates: { '1.2': 350, '2.1': 425, '2.2': 490, '3.1': 675, '3.2': 750, '4.1': 1200, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-strut-each', module: 'Suspension', name: 'Replacement Strut (Each)', isPainting: false, rates: { '1.2': 475, '2.1': 650, '2.2': 750, '3.1': 950, '3.2': 950, '4.1': 1450, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-strut-mount-each', module: 'Suspension', name: 'Replacement Strut Mount (Each)', isPainting: false, rates: { '1.2': 350, '2.1': 425, '2.2': 560, '3.1': 1100, '3.2': 1100, '4.1': 1750, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-rear-shock-absorber-each', module: 'Suspension', name: 'Replacement Rear Shock Absorber (Each)', isPainting: false, rates: { '1.2': 330, '2.1': 425, '2.2': 550, '3.1': 650, '3.2': 650, '4.1': 775, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-wheel-bearing-front-each-pressing-charges-extra', module: 'Suspension', name: 'Replacement Wheel Bearing Front (Each) Pressing Charges Extra', isPainting: false, rates: { '1.2': 625, '2.1': 650, '2.2': 670, '3.1': 1050, '3.2': 1050, '4.1': 2250, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-knuckle-each', module: 'Suspension', name: 'Replacement Knuckle (Each)', isPainting: false, rates: { '1.2': 625, '2.1': 650, '2.2': 670, '3.1': 1050, '3.2': 1050, '4.1': 2250, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-sub-frame', module: 'Suspension', name: 'Replacement Sub Frame', isPainting: false, rates: { '1.2': 1750, '2.1': 2050, '2.2': 2350, '3.1': 2350, '3.2': 2550, '4.1': 2650, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-stabilizer-bar', module: 'Suspension', name: 'Replacement Stabilizer Bar', isPainting: false, rates: { '1.2': 450, '2.1': 750, '2.2': 900, '3.1': 950, '3.2': 950, '4.1': 2250, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-lower-ball-joint', module: 'Suspension', name: 'Replacement Lower Ball Joint', isPainting: false, rates: { '1.2': 430, '2.1': 375, '2.2': 400, '3.1': 575, '3.2': 575, '4.1': 750, '4.2': 'man_hour' } },
  { id: 'suspension-replacement-of-upper-ball-joint-each', module: 'Suspension', name: 'Replacement of Upper Ball Joint Each', isPainting: false, rates: { '1.2': 'not_listed', '2.1': 'not_listed', '2.2': 'not_listed', '3.1': 'not_listed', '3.2': 'not_listed', '4.1': 'not_listed', '4.2': 'not_listed' }, reviewFlag: 'Not listed in the 2022(A) sheet — enter labour amount manually.' },
  { id: 'steering-replacement-steering-rack', module: 'Steering', name: 'Replacement Steering Rack', isPainting: false, rates: { '1.2': 2250, '2.1': 1800, '2.2': 2400, '3.1': 2650, '3.2': 2800, '4.1': 3250, '4.2': 'man_hour' } },
  { id: 'steering-replacement-steering-column', module: 'Steering', name: 'Replacement Steering Column', isPainting: false, rates: { '1.2': 1100, '2.1': 950, '2.2': 1200, '3.1': 1350, '3.2': 1350, '4.1': 2600, '4.2': 'man_hour' } },
  { id: 'steering-replacement-steering-column-uj-cross', module: 'Steering', name: 'Replacement Steering Column UJ Cross', isPainting: false, rates: { '1.2': 950, '2.1': 550, '2.2': 750, '3.1': 1350, '3.2': 1350, '4.1': 1550, '4.2': 'man_hour' } },
  { id: 'steering-replacement-power-stg-high-pressure-hose', module: 'Steering', name: 'Replacement Power Stg High Pressure Hose', isPainting: false, rates: { '1.2': 750, '2.1': 850, '2.2': 950, '3.1': 1050, '3.2': 1050, '4.1': 1350, '4.2': 'man_hour' } },
  { id: 'steering-replacement-power-stg-low-pressure-hose', module: 'Steering', name: 'Replacement Power Stg Low Pressure Hose', isPainting: false, rates: { '1.2': 750, '2.1': 650, '2.2': 850, '3.1': 1050, '3.2': 1050, '4.1': 1350, '4.2': 'man_hour' } },
  { id: 'steering-replacement-power-stg-pump', module: 'Steering', name: 'Replacement Power Stg Pump', isPainting: false, rates: { '1.2': 875, '2.1': 1050, '2.2': 1350, '3.1': 1450, '3.2': 1500, '4.1': 1650, '4.2': 'man_hour' } },
  { id: 'steering-replacement-power-stg-belt', module: 'Steering', name: 'Replacement Power Stg Belt', isPainting: false, rates: { '1.2': 250, '2.1': 380, '2.2': 430, '3.1': 550, '3.2': 550, '4.1': 550, '4.2': 'man_hour' } },
  { id: 'under-chassis-replacement-silencer-rear', module: 'Under Chassis', name: 'Replacement Silencer Rear', isPainting: false, rates: { '1.2': 350, '2.1': 550, '2.2': 750, '3.1': 750, '3.2': 850, '4.1': 1350, '4.2': 'man_hour' } },
  { id: 'under-chassis-replacement-silencer-rubber-mount-each', module: 'Under Chassis', name: 'Replacement Silencer Rubber mount Each', isPainting: false, rates: { '1.2': 45, '2.1': 45, '2.2': 45, '3.1': 45, '3.2': 45, '4.1': 45, '4.2': 'man_hour' } },
  { id: 'under-chassis-replacement-fuel-main-hose', module: 'Under Chassis', name: 'Replacement Fuel Main Hose', isPainting: false, rates: { '1.2': 950, '2.1': 1200, '2.2': 1350, '3.1': 1450, '3.2': 1450, '4.1': 1850, '4.2': 'man_hour' } },
  { id: 'under-chassis-replacement-fuel-return-hose', module: 'Under Chassis', name: 'Replacement Fuel Return Hose', isPainting: false, rates: { '1.2': 375, '2.1': 650, '2.2': 750, '3.1': 1050, '3.2': 1050, '4.1': 1850, '4.2': 'man_hour' } },
  { id: 'under-chassis-replacement-fuel-tank', module: 'Under Chassis', name: 'Replacement Fuel Tank', isPainting: false, rates: { '1.2': 1200, '2.1': 1550, '2.2': 1850, '3.1': 1950, '3.2': 2100, '4.1': 'man_hour', '4.2': 'man_hour' } },
  { id: 'under-chassis-replacement-leaf-spring-set-cambering-charges-extra', module: 'Under Chassis', name: 'Replacement Leaf Spring Set - Cambering Charges Extra', isPainting: false, rates: { '1.2': 'not_listed', '2.1': 'not_listed', '2.2': 'not_listed', '3.1': 'not_listed', '3.2': 'not_listed', '4.1': 'not_listed', '4.2': 'not_listed' } },
  { id: 'clutch-axle-replacement-clutch-master-cylinder-system-bleeding-extra', module: 'Clutch & Axle', name: 'Replacement Clutch Master Cylinder - System Bleeding Extra', isPainting: false, rates: { '1.2': 575, '2.1': 580, '2.2': 750, '3.1': 1450, '3.2': 1450, '4.1': 2500, '4.2': 'man_hour' } },
  { id: 'clutch-axle-replacement-clutch-slave-cylinder-system-bleeding-extra', module: 'Clutch & Axle', name: 'Replacement Clutch Slave Cylinder - System Bleeding Extra', isPainting: false, rates: { '1.2': 580, '2.1': 525, '2.2': 750, '3.1': 4150, '3.2': 4150, '4.1': 4650, '4.2': 'man_hour' }, reviewFlag: 'Review flag: Groups 3 & 4.1 (Rs 4,150 / 4,650) match Clutch Cover Assy and exceed Group 2.2 (Rs 750) — confirm before quoting.' },
  { id: 'clutch-axle-replacement-clutch-cover-assy', module: 'Clutch & Axle', name: 'Replacement Clutch Cover ASSY', isPainting: false, rates: { '1.2': 2850, '2.1': 3100, '2.2': 3550, '3.1': 4150, '3.2': 4150, '4.1': 4650, '4.2': 'man_hour' } },
  { id: 'clutch-axle-replacement-fly-wheel', module: 'Clutch & Axle', name: 'Replacement Fly Wheel', isPainting: false, rates: { '1.2': 800, '2.1': 800, '2.2': 850, '3.1': 980, '3.2': 1000, '4.1': 1450, '4.2': 'man_hour' } },
  { id: 'clutch-axle-system-bleeding-clutch-hydraulic', module: 'Clutch & Axle', name: 'System Bleeding Clutch Hydraulic', isPainting: false, rates: { '1.2': 350, '2.1': 350, '2.2': 375, '3.1': 550, '3.2': 550, '4.1': 650, '4.2': 'man_hour' } },
  { id: 'clutch-axle-replacement-clutch-cable', module: 'Clutch & Axle', name: 'Replacement Clutch Cable', isPainting: false, rates: { '1.2': 680, '2.1': 'not_listed', '2.2': 'not_listed', '3.1': 'not_listed', '3.2': 'not_listed', '4.1': 'not_listed', '4.2': 'not_listed' } },
  { id: 'clutch-axle-removal-re-fitment-gear-box-transaxle', module: 'Clutch & Axle', name: 'Removal Re-fitment Gear Box / Transaxle', isPainting: false, rates: { '1.2': 1900, '2.1': 2200, '2.2': 2450, '3.1': 2650, '3.2': 2650, '4.1': 2850, '4.2': 'man_hour' } },
  { id: 'clutch-axle-replacement-drive-shaft-each', module: 'Clutch & Axle', name: 'Replacement Drive Shaft Each', isPainting: false, rates: { '1.2': 550, '2.1': 780, '2.2': 930, '3.1': 1050, '3.2': 1050, '4.1': 1550, '4.2': 'man_hour' } },
  { id: 'clutch-axle-replacement-drive-shaft-seal-each', module: 'Clutch & Axle', name: 'Replacement Drive Shaft Seal Each', isPainting: false, rates: { '1.2': 750, '2.1': 875, '2.2': 1150, '3.1': 1200, '3.2': 1350, '4.1': 1950, '4.2': 'man_hour' } },
  { id: 'clutch-axle-replacement-propeller-shaft-cj-bearing', module: 'Clutch & Axle', name: 'Replacement Propeller shaft CJ Bearing', isPainting: false, rates: { '1.2': 'not_listed', '2.1': 'not_listed', '2.2': 'not_listed', '3.1': 1050, '3.2': 1150, '4.1': 'not_listed', '4.2': 'not_listed' } },
  { id: 'clutch-axle-replacement-propeller-shaft-uj-cross', module: 'Clutch & Axle', name: 'Replacement Propeller shaft UJ Cross', isPainting: false, rates: { '1.2': 'not_listed', '2.1': 'not_listed', '2.2': 'not_listed', '3.1': 750, '3.2': 850, '4.1': 'not_listed', '4.2': 'not_listed' } },
  { id: 'clutch-axle-replacement-of-rear-axle-bearing-each', module: 'Clutch & Axle', name: 'Replacement of Rear axle Bearing Each', isPainting: false, rates: { '1.2': 620, '2.1': 1250, '2.2': 1350, '3.1': 1450, '3.2': 1450, '4.1': 2250, '4.2': 'man_hour' } },
  { id: 'clutch-axle-replacement-rear-axle', module: 'Clutch & Axle', name: 'Replacement Rear Axle', isPainting: false, rates: { '1.2': 2100, '2.1': 1750, '2.2': 2200, '3.1': 2450, '3.2': 2500, '4.1': 3250, '4.2': 'man_hour' } },
  { id: 'clutch-axle-replacement-rear-axle-bush', module: 'Clutch & Axle', name: 'Replacement Rear Axle Bush', isPainting: false, rates: { '1.2': 1950, '2.1': 1950, '2.2': 2350, '3.1': 2450, '3.2': 2650, '4.1': 6500, '4.2': 'man_hour' } },
  { id: 'clutch-axle-overhaul-transmission', module: 'Clutch & Axle', name: 'Overhaul Transmission', isPainting: false, rates: { '1.2': 3990, '2.1': 4250, '2.2': 4500, '3.1': 4850, '3.2': 4850, '4.1': 5850, '4.2': 'man_hour' } },
  { id: 'cooling-system-replacement-radiator', module: 'Cooling System', name: 'Replacement Radiator', isPainting: false, rates: { '1.2': 650, '2.1': 875, '2.2': 1050, '3.1': 1050, '3.2': 1050, '4.1': 1850, '4.2': 'man_hour' } },
  { id: 'cooling-system-replacement-radiator-cooling-fan-each', module: 'Cooling System', name: 'Replacement Radiator Cooling Fan Each', isPainting: false, rates: { '1.2': 550, '2.1': 950, '2.2': 1250, '3.1': 1350, '3.2': 1350, '4.1': 1450, '4.2': 'man_hour' } },
  { id: 'cooling-system-replacement-thermostat', module: 'Cooling System', name: 'Replacement Thermostat', isPainting: false, rates: { '1.2': 450, '2.1': 575, '2.2': 725, '3.1': 790, '3.2': 790, '4.1': 950, '4.2': 'man_hour' } },
  { id: 'cooling-system-replacement-coolant-hose-top', module: 'Cooling System', name: 'Replacement Coolant Hose Top', isPainting: false, rates: { '1.2': 230, '2.1': 380, '2.2': 475, '3.1': 475, '3.2': 550, '4.1': 550, '4.2': 'man_hour' } },
  { id: 'cooling-system-replacement-coolant-hose-bottom', module: 'Cooling System', name: 'Replacement Coolant Hose Bottom', isPainting: false, rates: { '1.2': 320, '2.1': 660, '2.2': 780, '3.1': 780, '3.2': 780, '4.1': 775, '4.2': 'man_hour' } },
  { id: 'cooling-system-replacement-coolant', module: 'Cooling System', name: 'Replacement Coolant', isPainting: false, rates: { '1.2': 300, '2.1': 350, '2.2': 550, '3.1': 550, '3.2': 550, '4.1': 750, '4.2': 'man_hour' } },
  { id: 'cooling-system-replacement-rear-elbow', module: 'Cooling System', name: 'Replacement Rear Elbow', isPainting: false, rates: { '1.2': 525, '2.1': 950, '2.2': 1200, '3.1': 1250, '3.2': 1350, '4.1': 1500, '4.2': 'man_hour' } },
  { id: 'cooling-system-system-bleeding-coolant', module: 'Cooling System', name: 'System Bleeding Coolant', isPainting: false, rates: { '1.2': 'not_listed', '2.1': 375, '2.2': 450, '3.1': 450, '3.2': 450, '4.1': 550, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-horn-including-bumper-grill-r-r', module: 'Electrical', name: 'Replacement Horn Including Bumper / Grill R/R', isPainting: false, rates: { '1.2': 580, '2.1': 575, '2.2': 680, '3.1': 750, '3.2': 850, '4.1': 1850, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-head-lamp-bulb-each', module: 'Electrical', name: 'Replacement Head Lamp Bulb Each', isPainting: false, rates: { '1.2': 55, '2.1': 55, '2.2': 55, '3.1': 90, '3.2': 90, '4.1': 225, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-head-lamp-each', module: 'Electrical', name: 'Replacement Head Lamp Each', isPainting: false, rates: { '1.2': 350, '2.1': 425, '2.2': 550, '3.1': 550, '3.2': 550, '4.1': 550, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-fog-lamp-bulb-each', module: 'Electrical', name: 'Replacement Fog lamp Bulb Each', isPainting: false, rates: { '1.2': 225, '2.1': 225, '2.2': 225, '3.1': 380, '3.2': 380, '4.1': 450, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-fog-lamp-each', module: 'Electrical', name: 'Replacement Fog Lamp Each', isPainting: false, rates: { '1.2': 450, '2.1': 450, '2.2': 450, '3.1': 550, '3.2': 550, '4.1': 750, '4.2': 'man_hour' } },
  { id: 'electrical-replace-side-indicator-lamp', module: 'Electrical', name: 'Replace Side Indicator Lamp', isPainting: false, rates: { '1.2': 60, '2.1': 75, '2.2': 90, '3.1': 90, '3.2': 125, '4.1': 175, '4.2': 'man_hour' } },
  { id: 'electrical-head-light-focus', module: 'Electrical', name: 'Head Light Focus', isPainting: false, rates: { '1.2': 200, '2.1': 250, '2.2': 350, '3.1': 350, '3.2': 400, '4.1': 475, '4.2': 'man_hour' } },
  { id: 'electrical-replace-mirror-indicator-lamp-each', module: 'Electrical', name: 'Replace Mirror Indicator Lamp Each', isPainting: false, rates: { '1.2': 125, '2.1': 150, '2.2': 185, '3.1': 225, '3.2': 225, '4.1': 475, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-orvm-switch', module: 'Electrical', name: 'Replacement ORVM Switch', isPainting: false, rates: { '1.2': 350, '2.1': 350, '2.2': 450, '3.1': 550, '3.2': 550, '4.1': 750, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-power-window-switch', module: 'Electrical', name: 'Replacement Power Window Switch', isPainting: false, rates: { '1.2': 350, '2.1': 350, '2.2': 450, '3.1': 550, '3.2': 550, '4.1': 550, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-alternator', module: 'Electrical', name: 'Replacement Alternator', isPainting: false, rates: { '1.2': 550, '2.1': 740, '2.2': 750, '3.1': 850, '3.2': 850, '4.1': 1550, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-starter', module: 'Electrical', name: 'Replacement Starter', isPainting: false, rates: { '1.2': 550, '2.1': 650, '2.2': 775, '3.1': 850, '3.2': 850, '4.1': 1550, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-battery', module: 'Electrical', name: 'Replacement Battery', isPainting: false, rates: { '1.2': 175, '2.1': 175, '2.2': 175, '3.1': 225, '3.2': 225, '4.1': 275, '4.2': 'man_hour' } },
  { id: 'electrical-battery-charge', module: 'Electrical', name: 'Battery Charge', isPainting: false, rates: { '1.2': 250, '2.1': 300, '2.2': 300, '3.1': 300, '3.2': 300, '4.1': 300, '4.2': 'man_hour' } },
  { id: 'electrical-battery-test', module: 'Electrical', name: 'Battery Test', isPainting: false, rates: { '1.2': 75, '2.1': 75, '2.2': 75, '3.1': 75, '3.2': 75, '4.1': 75, '4.2': 'man_hour' } },
  { id: 'electrical-install-pmp-relay', module: 'Electrical', name: 'Install PMP Relay', isPainting: false, rates: { '1.2': 450, '2.1': 450, '2.2': 550, '3.1': 550, '3.2': 550, '4.1': 750, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-alternator-belt', module: 'Electrical', name: 'Replacement Alternator Belt', isPainting: false, rates: { '1.2': 325, '2.1': 325, '2.2': 430, '3.1': 550, '3.2': 550, '4.1': 750, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-air-mass-sensor', module: 'Electrical', name: 'Replacement Air Mass Sensor', isPainting: false, rates: { '1.2': 450, '2.1': 325, '2.2': 480, '3.1': 575, '3.2': 575, '4.1': 650, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-lambda-sensor', module: 'Electrical', name: 'Replacement Lambda Sensor', isPainting: false, rates: { '1.2': 450, '2.1': 480, '2.2': 550, '3.1': 550, '3.2': 550, '4.1': 550, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-combination-switch', module: 'Electrical', name: 'Replacement Combination Switch', isPainting: false, rates: { '1.2': 550, '2.1': 550, '2.2': 650, '3.1': 650, '3.2': 750, '4.1': 1250, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-wiper-blade-each', module: 'Electrical', name: 'Replacement Wiper Blade Each', isPainting: false, rates: { '1.2': 45, '2.1': 50, '2.2': 75, '3.1': 75, '3.2': 75, '4.1': 75, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-wiper-arm-each', module: 'Electrical', name: 'Replacement Wiper Arm Each', isPainting: false, rates: { '1.2': 150, '2.1': 175, '2.2': 225, '3.1': 225, '3.2': 225, '4.1': 350, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-wiper-motor', module: 'Electrical', name: 'Replacement Wiper Motor', isPainting: false, rates: { '1.2': 600, '2.1': 650, '2.2': 750, '3.1': 850, '3.2': 850, '4.1': 1550, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-wiper-link', module: 'Electrical', name: 'Replacement Wiper Link', isPainting: false, rates: { '1.2': 575, '2.1': 650, '2.2': 750, '3.1': 750, '3.2': 750, '4.1': 1350, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-ecu', module: 'Electrical', name: 'Replacement ECU', isPainting: false, rates: { '1.2': 'not_listed', '2.1': 'not_listed', '2.2': 'not_listed', '3.1': 'not_listed', '3.2': 'not_listed', '4.1': 'not_listed', '4.2': 'not_listed' }, reviewFlag: 'Not listed in the 2022(A) sheet — enter labour amount manually.' },
  { id: 'electrical-replacement-abs-sensor-each', module: 'Electrical', name: 'Replacement ABS Sensor Each', isPainting: false, rates: { '1.2': 320, '2.1': 450, '2.2': 525, '3.1': 550, '3.2': 600, '4.1': 650, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-abs-module', module: 'Electrical', name: 'Replacement ABS Module', isPainting: false, rates: { '1.2': 1200, '2.1': 1350, '2.2': 1650, '3.1': 1050, '3.2': 1050, '4.1': 1550, '4.2': 'man_hour' }, reviewFlag: 'Review flag: Group 3 prices are lower than Group 2.2 in the 2022(A) sheet — confirm before quoting.' },
  { id: 'electrical-replacement-air-bag-module', module: 'Electrical', name: 'Replacement Air Bag Module', isPainting: false, rates: { '1.2': 1250, '2.1': 1450, '2.2': 2250, '3.1': 2500, '3.2': 2500, '4.1': 3200, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-steering-module', module: 'Electrical', name: 'Replacement Steering Module', isPainting: false, rates: { '1.2': 750, '2.1': 950, '2.2': 1200, '3.1': 1550, '3.2': 1650, '4.1': 2050, '4.2': 'man_hour' } },
  { id: 'electrical-replacement-clock-spring', module: 'Electrical', name: 'Replacement Clock spring', isPainting: false, rates: { '1.2': 450, '2.1': 550, '2.2': 950, '3.1': 'not_listed', '3.2': 'not_listed', '4.1': 'not_listed', '4.2': 'not_listed' } },
  { id: 'electrical-replacement-eps-motor', module: 'Electrical', name: 'Replacement EPS motor', isPainting: false, rates: { '1.2': 1250, '2.1': 1450, '2.2': 2250, '3.1': 1050, '3.2': 1050, '4.1': 1550, '4.2': 'man_hour' }, reviewFlag: 'Review flag: Group 3 prices are lower than Group 2.2 in the 2022(A) sheet — confirm before quoting.' },
  { id: 'engine-replacement-timing-belt', module: 'Engine', name: 'Replacement Timing Belt', isPainting: false, rates: { '1.2': 1050, '2.1': 1250, '2.2': 1750, '3.1': 1850, '3.2': 1950, '4.1': 2850, '4.2': 'man_hour' } },
  { id: 'engine-replacement-timing-belt-idler-apart-from-timing-belt-labour', module: 'Engine', name: 'Replacement Timing Belt Idler (Apart from Timing Belt Labour)', isPainting: false, rates: { '1.2': 450, '2.1': 575, '2.2': 650, '3.1': 650, '3.2': 650, '4.1': 650, '4.2': 'man_hour' } },
  { id: 'engine-replacement-timing-tensioner-apart-from-timing-belt-labour', module: 'Engine', name: 'Replacement Timing Tensioner (Apart from Timing Belt Labour)', isPainting: false, rates: { '1.2': 450, '2.1': 550, '2.2': 650, '3.1': 650, '3.2': 750, '4.1': 650, '4.2': 'man_hour' } },
  { id: 'engine-replacement-timing-chain-r-r-engine-will-be-extra', module: 'Engine', name: 'Replacement Timing Chain (R/R Engine will be extra)', isPainting: false, rates: { '1.2': 2550, '2.1': 3750, '2.2': 4050, '3.1': 4250, '3.2': 4500, '4.1': 5500, '4.2': 'man_hour' } },
  { id: 'engine-replacement-water-pump-apart-from-timing-belt-labour', module: 'Engine', name: 'Replacement Water Pump (Apart from Timing Belt Labour)', isPainting: false, rates: { '1.2': 575, '2.1': 575, '2.2': 575, '3.1': 650, '3.2': 750, '4.1': 850, '4.2': 'man_hour' } },
  { id: 'engine-replacement-camshaft-front-oil-seal', module: 'Engine', name: 'Replacement Camshaft Front Oil Seal', isPainting: false, rates: { '1.2': 1550, '2.1': 1650, '2.2': 1850, '3.1': 1950, '3.2': 1950, '4.1': 3250, '4.2': 'man_hour' } },
  { id: 'engine-replacement-camshaft-rear-oil-seal', module: 'Engine', name: 'Replacement Camshaft Rear Oil Seal', isPainting: false, rates: { '1.2': 550, '2.1': 650, '2.2': 850, '3.1': 1450, '3.2': 1450, '4.1': 2200, '4.2': 'man_hour' } },
  { id: 'engine-replacement-valve-cover-packing-diesel', module: 'Engine', name: 'Replacement Valve Cover / Packing (Diesel)', isPainting: false, rates: { '1.2': 1250, '2.1': 1350, '2.2': 1750, '3.1': 1850, '3.2': 1850, '4.1': 2650, '4.2': 'man_hour' } },
  { id: 'engine-replacement-valve-cover-packing-petrol', module: 'Engine', name: 'Replacement Valve Cover / Packing (Petrol)', isPainting: false, rates: { '1.2': 450, '2.1': 475, '2.2': 650, '3.1': 750, '3.2': 850, '4.1': 2350, '4.2': 'man_hour' } },
  { id: 'engine-replacement-cam-gear', module: 'Engine', name: 'Replacement Cam Gear', isPainting: false, rates: { '1.2': 1450, '2.1': 1550, '2.2': 1950, '3.1': 2050, '3.2': 2250, '4.1': 2850, '4.2': 'man_hour' } },
  { id: 'engine-replacement-crank-shaft-front-oil-seal', module: 'Engine', name: 'Replacement Crank Shaft Front Oil Seal', isPainting: false, rates: { '1.2': 2500, '2.1': 2500, '2.2': 2650, '3.1': 2750, '3.2': 2850, '4.1': 3550, '4.2': 'man_hour' } },
  { id: 'engine-replacement-crank-shaft-pulley', module: 'Engine', name: 'Replacement Crank Shaft Pulley', isPainting: false, rates: { '1.2': 2350, '2.1': 2450, '2.2': 2550, '3.1': 2750, '3.2': 2850, '4.1': 3300, '4.2': 'man_hour' } },
  { id: 'engine-replacement-crank-shaft-rear-oil-seal-including-clutch-r-r', module: 'Engine', name: 'Replacement Crank Shaft Rear Oil Seal (Including Clutch R/R)', isPainting: false, rates: { '1.2': 3500, '2.1': 3800, '2.2': 4100, '3.1': 4550, '3.2': 4650, '4.1': 5500, '4.2': 'man_hour' } },
  { id: 'engine-replacement-oil-sump-packing', module: 'Engine', name: 'Replacement Oil Sump Packing', isPainting: false, rates: { '1.2': 850, '2.1': 750, '2.2': 1050, '3.1': 1650, '3.2': 650, '4.1': 1550, '4.2': 'man_hour' }, reviewFlag: 'Review flag: Group 3.2 (Rs 650) is lower than Group 3.1 (Rs 1,650) in the 2022(A) sheet — confirm before quoting.' },
  { id: 'engine-engine-a-mounting', module: 'Engine', name: 'Engine A Mounting', isPainting: false, rates: { '1.2': 850, '2.1': 950, '2.2': 1200, '3.1': 1450, '3.2': 1550, '4.1': 2250, '4.2': 'man_hour' } },
  { id: 'engine-engine-b-mounting', module: 'Engine', name: 'Engine B Mounting', isPainting: false, rates: { '1.2': 1100, '2.1': 1150, '2.2': 1450, '3.1': 1450, '3.2': 1550, '4.1': 2250, '4.2': 'man_hour' } },
  { id: 'engine-engine-c-mounting', module: 'Engine', name: 'Engine C Mounting', isPainting: false, rates: { '1.2': 600, '2.1': 650, '2.2': 750, '3.1': 750, '3.2': 850, '4.1': 1250, '4.2': 'man_hour' } },
  { id: 'engine-replacement-turbo-hose-each', module: 'Engine', name: 'Replacement Turbo Hose Each', isPainting: false, rates: { '1.2': 750, '2.1': 1250, '2.2': 1450, '3.1': 1450, '3.2': 1450, '4.1': 1650, '4.2': 'man_hour' } },
  { id: 'engine-replacement-turbo', module: 'Engine', name: 'Replacement Turbo', isPainting: false, rates: { '1.2': 2450, '2.1': 2550, '2.2': 2850, '3.1': 2850, '3.2': 2850, '4.1': 3450, '4.2': 'man_hour' } },
  { id: 'engine-replacement-intercooler-bumper-r-r-extra', module: 'Engine', name: 'Replacement Intercooler (Bumper R/R Extra)', isPainting: false, rates: { '1.2': 750, '2.1': 850, '2.2': 950, '3.1': 1950, '3.2': 1950, '4.1': 2500, '4.2': 'man_hour' } },
  { id: 'engine-replacement-inter-cooler-hose', module: 'Engine', name: 'Replacement Inter Cooler Hose', isPainting: false, rates: { '1.2': 475, '2.1': 480, '2.2': 650, '3.1': 850, '3.2': 950, '4.1': 1850, '4.2': 'man_hour' } },
  { id: 'engine-replacement-fuel-injector-each', module: 'Engine', name: 'Replacement Fuel Injector Each', isPainting: false, rates: { '1.2': 375, '2.1': 325, '2.2': 450, '3.1': 550, '3.2': 650, '4.1': 750, '4.2': 'man_hour' } },
  { id: 'engine-replacement-fuel-rail', module: 'Engine', name: 'Replacement Fuel Rail', isPainting: false, rates: { '1.2': 1475, '2.1': 1750, '2.2': 2750, '3.1': 2850, '3.2': 2950, '4.1': 3500, '4.2': 'man_hour' } },
  { id: 'engine-replace-egr', module: 'Engine', name: 'Replace EGR', isPainting: false, rates: { '1.2': 1100, '2.1': 2200, '2.2': 2550, '3.1': 2650, '3.2': 2750, '4.1': 3200, '4.2': 'man_hour' } },
  { id: 'engine-overhaul-egr', module: 'Engine', name: 'Overhaul EGR', isPainting: false, rates: { '1.2': 1500, '2.1': 2500, '2.2': 2650, '3.1': 2750, '3.2': 2950, '4.1': 3600, '4.2': 'man_hour' } },
  { id: 'engine-replace-inlet-manifold', module: 'Engine', name: 'Replace Inlet Manifold', isPainting: false, rates: { '1.2': 1450, '2.1': 1550, '2.2': 1850, '3.1': 2050, '3.2': 2150, '4.1': 2750, '4.2': 'man_hour' } },
  { id: 'engine-replace-exhaust-manifold', module: 'Engine', name: 'Replace Exhaust Manifold', isPainting: false, rates: { '1.2': 1450, '2.1': 1450, '2.2': 1650, '3.1': 1650, '3.2': 1850, '4.1': 3500, '4.2': 'man_hour' } },
  { id: 'engine-replacement-engine', module: 'Engine', name: 'Replacement Engine', isPainting: false, rates: { '1.2': 3750, '2.1': 3850, '2.2': 4150, '3.1': 4250, '3.2': 5000, '4.1': 6500, '4.2': 'man_hour' } },
  { id: 'engine-overhaul-engine-petrol', module: 'Engine', name: 'Overhaul Engine Petrol', isPainting: false, rates: { '1.2': 8990, '2.1': 9500, '2.2': 10990, '3.1': 12500, '3.2': 13500, '4.1': 16500, '4.2': 'man_hour' } },
  { id: 'engine-overhaul-engine-diesel', module: 'Engine', name: 'Overhaul Engine Diesel', isPainting: false, rates: { '1.2': 9500, '2.1': 10990, '2.2': 13500, '3.1': 15000, '3.2': 16500, '4.1': 18000, '4.2': 'man_hour' } },
  { id: 'ac-service-ac-system-service-level-1-inspection-gas-filling', module: 'AC Service', name: 'AC System service Level 1 (Inspection & Gas Filling)', isPainting: false, rates: { '1.2': 2050, '2.1': 1999, '2.2': 2450, '3.1': 2750, '3.2': 2750, '4.1': 3250, '4.2': 3500 } },
  { id: 'ac-service-ac-system-service-level-2-level-1-compressor-replacement', module: 'AC Service', name: 'AC System service Level 2 (Level 1 + Compressor Replacement)', isPainting: false, rates: { '1.2': 2350, '2.1': 2750, '2.2': 2750, '3.1': 3550, '3.2': 2750, '4.1': 4750, '4.2': 'man_hour' }, reviewFlag: 'Review flag: Group 3.2 (Rs 2,750) is lower than Group 3.1 (Rs 3,550) in the 2022(A) sheet — confirm before quoting.' },
  { id: 'ac-service-ac-system-service-level-3-level-1-condenser-replacement', module: 'AC Service', name: 'AC System service Level 3 (Level 1 + Condenser Replacement)', isPainting: false, rates: { '1.2': 2850, '2.1': 3150, '2.2': 3300, '3.1': 4500, '3.2': 3300, '4.1': 6500, '4.2': 'man_hour' }, reviewFlag: 'Review flag: Group 3.2 (Rs 3,300) is lower than Group 3.1 (Rs 4,500) in the 2022(A) sheet — confirm before quoting.' },
  { id: 'ac-service-ac-system-service-level-4-level-1-evaporator-dash-board-r-r', module: 'AC Service', name: 'AC System service Level 4 (Level 1 & Evaporator, Dash Board R /R)', isPainting: false, rates: { '1.2': 3950, '2.1': 3150, '2.2': 3500, '3.1': 3500, '3.2': 3500, '4.1': 3500, '4.2': 'man_hour' } },
  { id: 'painting-engine-hood-bonnet', module: 'Painting', name: 'Paint - Engine Hood / Bonnet', isPainting: true, paintRates: { '1.2': { Solid: 5018, Metallic: 5712, Pearl: 6033 }, '2.1': { Solid: 5223, Metallic: 6238, Pearl: 6722 }, '2.2': { Solid: 7016, Metallic: 7070, Pearl: 7982 }, '3.1': { Solid: 7164, Metallic: 7731, Pearl: 8259 }, '3.2': { Solid: 7464, Metallic: 8192, Pearl: 9193 }, '4.1': { Solid: 9658, Metallic: 9838, Pearl: 24164 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-engine-bay', module: 'Painting', name: 'Paint - Engine Bay', isPainting: true, paintRates: { '1.2': { Solid: 2329, Metallic: 2588, Pearl: 2846 }, '2.1': { Solid: 3882, Metallic: 3882, Pearl: 4465 }, '2.2': { Solid: 3933, Metallic: 3933, Pearl: 4580 }, '3.1': { Solid: 6015, Metallic: 7076, Pearl: 8138 }, '3.2': { Solid: 7323, Metallic: 8628, Pearl: 9902 }, '4.1': { Solid: 10215, Metallic: 10329, Pearl: 11861 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-cowl-top-panel', module: 'Painting', name: 'Paint - Cowl Top Panel', isPainting: true, paintRates: { '1.2': { Solid: 1996, Metallic: 2381, Pearl: 2547 }, '2.1': { Solid: 2080, Metallic: 2394, Pearl: 2888 }, '2.2': { Solid: 2478, Metallic: 2712, Pearl: 3209 }, '3.1': { Solid: 2621, Metallic: 3172, Pearl: 3478 }, '3.2': { Solid: 2877, Metallic: 3181, Pearl: 3581 }, '4.1': { Solid: 4232, Metallic: 4233, Pearl: 5755 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-fender-lh-rh', module: 'Painting', name: 'Paint - Fender LH / RH', isPainting: true, paintRates: { '1.2': { Solid: 3301, Metallic: 3811, Pearl: 4151 }, '2.1': { Solid: 3492, Metallic: 4131, Pearl: 4498 }, '2.2': { Solid: 4511, Metallic: 4900, Pearl: 5705 }, '3.1': { Solid: 5329, Metallic: 5618, Pearl: 6065 }, '3.2': { Solid: 5330, Metallic: 5731, Pearl: 6136 }, '4.1': { Solid: 6435, Metallic: 7315, Pearl: 15883 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-front-door-lh-rh', module: 'Painting', name: 'Paint - Front Door LH / RH', isPainting: true, paintRates: { '1.2': { Solid: 4713, Metallic: 5420, Pearl: 5752 }, '2.1': { Solid: 4794, Metallic: 5661, Pearl: 6090 }, '2.2': { Solid: 5927, Metallic: 6340, Pearl: 7547 }, '3.1': { Solid: 6044, Metallic: 6818, Pearl: 7918 }, '3.2': { Solid: 6314, Metallic: 7373, Pearl: 7297 }, '4.1': { Solid: 8332, Metallic: 8854, Pearl: 19220 }, '4.2': { Solid: null, Metallic: null, Pearl: null } }, reviewFlag: 'Review flag: Group 3.2 Pearl (Rs 7,297) is lower than Metallic (Rs 7,373) in the 2022(A) sheet — confirm before quoting.' },
  { id: 'painting-front-door-body-frame-lh-rh', module: 'Painting', name: 'Paint - Front Door Body Frame LH / RH', isPainting: true, paintRates: { '1.2': { Solid: 2605, Metallic: 3065, Pearl: 3524 }, '2.1': { Solid: 3722, Metallic: 3991, Pearl: 4437 }, '2.2': { Solid: 4005, Metallic: 4337, Pearl: 4720 }, '3.1': { Solid: 4395, Metallic: 5032, Pearl: 5439 }, '3.2': { Solid: 5040, Metallic: 5900, Pearl: 7973 }, '4.1': { Solid: 6072, Metallic: 7117, Pearl: 9870 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-rear-door-lh-rh', module: 'Painting', name: 'Paint - Rear Door LH / RH', isPainting: true, paintRates: { '1.2': { Solid: 4626, Metallic: 5315, Pearl: 5560 }, '2.1': { Solid: 4681, Metallic: 5530, Pearl: 5907 }, '2.2': { Solid: 5948, Metallic: 6321, Pearl: 7512 }, '3.1': { Solid: 6044, Metallic: 6828, Pearl: 7918 }, '3.2': { Solid: 6046, Metallic: 7373, Pearl: 8228 }, '4.1': { Solid: 8208, Metallic: 8854, Pearl: 19142 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-rear-door-body-frame-lh-rh', module: 'Painting', name: 'Paint - Rear Door Body Frame LH / RH', isPainting: true, paintRates: { '1.2': { Solid: 3583, Metallic: 4587, Pearl: 5078 }, '2.1': { Solid: 3722, Metallic: 4808, Pearl: 5583 }, '2.2': { Solid: 4295, Metallic: 4907, Pearl: 5703 }, '3.1': { Solid: 7638, Metallic: 7856, Pearl: 7959 }, '3.2': { Solid: 7235, Metallic: 7763, Pearl: 7959 }, '4.1': { Solid: 7795, Metallic: 9351, Pearl: 10182 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-quarter-panel-lh-rh', module: 'Painting', name: 'Paint - Quarter Panel LH / RH', isPainting: true, paintRates: { '1.2': { Solid: 4409, Metallic: 5434, Pearl: 5868 }, '2.1': { Solid: 4571, Metallic: 5451, Pearl: 6012 }, '2.2': { Solid: 4880, Metallic: 5633, Pearl: 6303 }, '3.1': { Solid: 6728, Metallic: 6947, Pearl: 7074 }, '3.2': { Solid: 7157, Metallic: 7257, Pearl: 7968 }, '4.1': { Solid: 8409, Metallic: 10197, Pearl: 16898 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-tail-gate', module: 'Painting', name: 'Paint - Tail Gate', isPainting: true, paintRates: { '1.2': { Solid: 4761, Metallic: 5589, Pearl: 5900 }, '2.1': { Solid: 4655, Metallic: 5793, Pearl: 6092 }, '2.2': { Solid: 6825, Metallic: 6171, Pearl: 7616 }, '3.1': { Solid: 6062, Metallic: 6852, Pearl: 7208 }, '3.2': { Solid: 6441, Metallic: 7897, Pearl: 8721 }, '4.1': { Solid: 8526, Metallic: 9538, Pearl: 12502 }, '4.2': { Solid: null, Metallic: null, Pearl: null } }, reviewFlag: 'Review flag: Tail Gate Solid vs Metallic order looks swapped in the 2022(A) sheet — confirm before quoting.' },
  { id: 'painting-tail-gate-frame', module: 'Painting', name: 'Paint - Tail Gate Frame', isPainting: true, paintRates: { '1.2': { Solid: 1501, Metallic: 1604, Pearl: 1760 }, '2.1': { Solid: 2070, Metallic: 2329, Pearl: 2484 }, '2.2': { Solid: 2846, Metallic: 3053, Pearl: 3623 }, '3.1': { Solid: 5365, Metallic: 6381, Pearl: 7303 }, '3.2': { Solid: 6701, Metallic: 7887, Pearl: 9072 }, '4.1': { Solid: 8142, Metallic: 9201, Pearl: 10212 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-roof', module: 'Painting', name: 'Paint - Roof', isPainting: true, paintRates: { '1.2': { Solid: 6260, Metallic: 7783, Pearl: 8255 }, '2.1': { Solid: 6880, Metallic: 8066, Pearl: 8096 }, '2.2': { Solid: 8210, Metallic: 8377, Pearl: 9144 }, '3.1': { Solid: 11423, Metallic: 12530, Pearl: 12861 }, '3.2': { Solid: 11608, Metallic: 12009, Pearl: 13201 }, '4.1': { Solid: 14170, Metallic: 13798, Pearl: 21569 }, '4.2': { Solid: null, Metallic: null, Pearl: null } }, reviewFlag: 'Review flag: Group 4.1 Pearl (Rs 13,798) is lower than Metallic (Rs 14,170) in the 2022(A) sheet — confirm before quoting.' },
  { id: 'painting-front-bumper', module: 'Painting', name: 'Paint - Front Bumper', isPainting: true, paintRates: { '1.2': { Solid: 4552, Metallic: 5149, Pearl: 5574 }, '2.1': { Solid: 4776, Metallic: 5303, Pearl: 5993 }, '2.2': { Solid: 5040, Metallic: 5577, Pearl: 6135 }, '3.1': { Solid: 5787, Metallic: 6695, Pearl: 7801 }, '3.2': { Solid: 6152, Metallic: 6872, Pearl: 8080 }, '4.1': { Solid: 8596, Metallic: 9313, Pearl: 18806 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-front-beam-and-apron-panel', module: 'Painting', name: 'Paint - Front Beam and Apron Panel', isPainting: true, paintRates: { '1.2': { Solid: 2018, Metallic: 2070, Pearl: 2329 }, '2.1': { Solid: 2263, Metallic: 2349, Pearl: 2438 }, '2.2': { Solid: 2588, Metallic: 2743, Pearl: 3105 }, '3.1': { Solid: 3815, Metallic: 4299, Pearl: 4329 }, '3.2': { Solid: 4026, Metallic: 4202, Pearl: 4451 }, '4.1': { Solid: 4936, Metallic: 5806, Pearl: 6678 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-rear-bumper', module: 'Painting', name: 'Paint - Rear Bumper', isPainting: true, paintRates: { '1.2': { Solid: 4289, Metallic: 4854, Pearl: 5169 }, '2.1': { Solid: 4396, Metallic: 5018, Pearl: 5591 }, '2.2': { Solid: 4708, Metallic: 5412, Pearl: 6126 }, '3.1': { Solid: 5596, Metallic: 6664, Pearl: 7711 }, '3.2': { Solid: 6589, Metallic: 6867, Pearl: 8183 }, '4.1': { Solid: 8455, Metallic: 8952, Pearl: 19800 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-back-panel', module: 'Painting', name: 'Paint - Back Panel', isPainting: true, paintRates: { '1.2': { Solid: 2013, Metallic: 2293, Pearl: 2293 }, '2.1': { Solid: 3176, Metallic: 3276, Pearl: 3507 }, '2.2': { Solid: 3198, Metallic: 3374, Pearl: 3623 }, '3.1': { Solid: 3306, Metallic: 3770, Pearl: 4138 }, '3.2': { Solid: 3393, Metallic: 3992, Pearl: 4590 }, '4.1': { Solid: 4856, Metallic: 5040, Pearl: 6197 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-floor', module: 'Painting', name: 'Paint - Floor', isPainting: true, paintRates: { '1.2': { Solid: 2914, Metallic: 3692, Pearl: 4606 }, '2.1': { Solid: 3260, Metallic: 3576, Pearl: 4740 }, '2.2': { Solid: 4502, Metallic: 4658, Pearl: 5060 }, '3.1': { Solid: 6084, Metallic: 7235, Pearl: 8328 }, '3.2': { Solid: 10231, Metallic: 10382, Pearl: 11946 }, '4.1': { Solid: 11250, Metallic: 13031, Pearl: 17046 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-dicky-floor-panel', module: 'Painting', name: 'Paint - Dicky Floor Panel', isPainting: true, paintRates: { '1.2': { Solid: 1967, Metallic: 2795, Pearl: 3105 }, '2.1': { Solid: 2943, Metallic: 3185, Pearl: 3405 }, '2.2': { Solid: 3287, Metallic: 3444, Pearl: 3976 }, '3.1': { Solid: 3441, Metallic: 4099, Pearl: 4347 }, '3.2': { Solid: 6500, Metallic: 7131, Pearl: 8280 }, '4.1': { Solid: 8490, Metallic: 9989, Pearl: 11487 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-fuel-filler-lid', module: 'Painting', name: 'Paint - Fuel Filler Lid', isPainting: true, paintRates: { '1.2': { Solid: 693, Metallic: 714, Pearl: 735 }, '2.1': { Solid: 745, Metallic: 818, Pearl: 828 }, '2.2': { Solid: 811, Metallic: 854, Pearl: 1023 }, '3.1': { Solid: 811, Metallic: 854, Pearl: 1023 }, '3.2': { Solid: 806, Metallic: 927, Pearl: 1026 }, '4.1': { Solid: 1083, Metallic: 1107, Pearl: 1938 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-orvm-side-mirror-lh-rh', module: 'Painting', name: 'Paint - ORVM (Side Mirror) LH / RH', isPainting: true, paintRates: { '1.2': { Solid: 673, Metallic: 776, Pearl: 880 }, '2.1': { Solid: 785, Metallic: 903, Pearl: 914 }, '2.2': { Solid: 1005, Metallic: 1015, Pearl: 1226 }, '3.1': { Solid: 1190, Metallic: 1263, Pearl: 1325 }, '3.2': { Solid: 1261, Metallic: 1304, Pearl: 1444 }, '4.1': { Solid: 1372, Metallic: 1418, Pearl: 5874 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-door-handle', module: 'Painting', name: 'Paint - Door Handle', isPainting: true, paintRates: { '1.2': { Solid: 621, Metallic: 642, Pearl: 704 }, '2.1': { Solid: 638, Metallic: 659, Pearl: 725 }, '2.2': { Solid: 752, Metallic: 750, Pearl: 828 }, '3.1': { Solid: 807, Metallic: 766, Pearl: 927 }, '3.2': { Solid: 895, Metallic: 1012, Pearl: 1098 }, '4.1': { Solid: 1283, Metallic: 1635, Pearl: 2539 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-running-board', module: 'Painting', name: 'Paint - Running Board', isPainting: true, paintRates: { '1.2': { Solid: 1604, Metallic: 2122, Pearl: 2639 }, '2.1': { Solid: 1708, Metallic: 2256, Pearl: 2857 }, '2.2': { Solid: 2742, Metallic: 3226, Pearl: 3571 }, '3.1': { Solid: 3095, Metallic: 3298, Pearl: 3709 }, '3.2': { Solid: 5818, Metallic: 6000, Pearl: 6093 }, '4.1': { Solid: 7913, Metallic: 9201, Pearl: 12659 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-roof-rail', module: 'Painting', name: 'Paint - Roof Rail', isPainting: true, paintRates: { '1.2': { Solid: 2184, Metallic: 2432, Pearl: 2650 }, '2.1': { Solid: 2349, Metallic: 2629, Pearl: 2877 }, '2.2': { Solid: 3136, Metallic: 3364, Pearl: 3664 }, '3.1': { Solid: 3778, Metallic: 4150, Pearl: 4150 }, '3.2': { Solid: 3620, Metallic: 5851, Pearl: 6959 }, '4.1': { Solid: 7804, Metallic: 9988, Pearl: 10391 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-roof-spoiler', module: 'Painting', name: 'Paint - Roof Spoiler', isPainting: true, paintRates: { '1.2': { Solid: 2588, Metallic: 2960, Pearl: 2650 }, '2.1': { Solid: 2592, Metallic: 3023, Pearl: 3105 }, '2.2': { Solid: 3460, Metallic: 3713, Pearl: 4078 }, '3.1': { Solid: 3701, Metallic: 4355, Pearl: 5008 }, '3.2': { Solid: 3947, Metallic: 4617, Pearl: 5011 }, '4.1': { Solid: 5384, Metallic: 6821, Pearl: 9253 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-full-body-same-colour', module: 'Painting', name: 'Paint - Full Body - Same Colour', isPainting: true, paintRates: { '1.2': { Solid: 46148, Metallic: 51341, Pearl: 55137 }, '2.1': { Solid: 49667, Metallic: 57023, Pearl: 60220 }, '2.2': { Solid: 60548, Metallic: 64676, Pearl: 79169 }, '3.1': { Solid: 63939, Metallic: 66952, Pearl: 70391 }, '3.2': { Solid: 69746, Metallic: 83192, Pearl: 91899 }, '4.1': { Solid: 102556, Metallic: 103478, Pearl: 283914 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
  { id: 'painting-full-body-multi-colour', module: 'Painting', name: 'Paint - Full Body - Multi Colour', isPainting: true, paintRates: { '1.2': { Solid: 51580, Metallic: 57945, Pearl: 60855 }, '2.1': { Solid: 55233, Metallic: 61815, Pearl: 63454 }, '2.2': { Solid: 65412, Metallic: 71105, Pearl: 82881 }, '3.1': { Solid: 68104, Metallic: 71156, Pearl: 77416 }, '3.2': { Solid: 95983, Metallic: 105019, Pearl: 113005 }, '4.1': { Solid: 105548, Metallic: 113940, Pearl: 302541 }, '4.2': { Solid: null, Metallic: null, Pearl: null } } },
];

export const BOSCH_SERVICE_BY_ID: Record<string, BoschLabourService> = BOSCH_LABOUR_SERVICES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, BoschLabourService>
);

export const BOSCH_SERVICE_BY_NAME: Record<string, BoschLabourService> = BOSCH_LABOUR_SERVICES.reduce(
  (acc, item) => {
    acc[item.name.trim().toLowerCase()] = item;
    return acc;
  },
  {} as Record<string, BoschLabourService>
);

export interface ResolvedLabourRate {
  amount: number | null;
  status: 'fixed' | 'man_hour' | 'not_listed' | 'no_group';
  label: string;
  reviewFlag?: string;
}

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .replace(/\(all\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/**
 * Matches a typed vehicle model (optionally including make, year, or variant)
 * against the 137 models in the Bosch Car Service 2022(A) schedule.
 */
export function findVehicleModelMatch(modelInput: string): VehicleModelEntry | null {
  const query = normalize(modelInput);
  if (!query || query.length < 2) return null;

  // 1. Exact normalized match
  const exact = VEHICLE_MODELS.find((entry) => normalize(entry.model) === query);
  if (exact) return exact;

  // 2. Match luxury brands listed as "(all)" e.g. "BMW X5", "Audi Q3", "Mercedes C200"
  const luxuryAll = VEHICLE_MODELS.find((entry) => {
    if (!entry.model.includes('(all)')) return false;
    const brand = normalize(entry.model);
    return brand.length >= 3 && query.startsWith(brand + ' ');
  });
  if (luxuryAll) return luxuryAll;

  // 3. Longest model name contained cleanly inside the typed string (e.g. "Maruti Swift Dzire VXi" -> "Maruti Swift Dzire")
  const contained = [...VEHICLE_MODELS]
    .sort((a, b) => normalize(b.model).length - normalize(a.model).length)
    .find((entry) => {
      const m = normalize(entry.model);
      if (m.length < 3) return false;
      const paddedQuery = ` ${query} `;
      return paddedQuery.includes(` ${m} `);
    });
  if (contained) return contained;

  // 4. Match without brand prefix (e.g. "Swift", "Creta", "i20", "Innova Crysta", "City")
  const stripBrand = (model: string): string => {
    const parts = normalize(model).split(' ');
    return parts.length > 1 ? parts.slice(1).join(' ') : parts[0];
  };

  const withoutBrandExact = VEHICLE_MODELS.find((entry) => {
    const shortName = stripBrand(entry.model);
    return shortName.length >= 2 && shortName === query;
  });
  if (withoutBrandExact) return withoutBrandExact;

  const withoutBrandContained = [...VEHICLE_MODELS]
    .sort((a, b) => stripBrand(b.model).length - stripBrand(a.model).length)
    .find((entry) => {
      const shortName = stripBrand(entry.model);
      if (shortName.length < 3) return false;
      const paddedQuery = ` ${query} `;
      return paddedQuery.includes(` ${shortName} `);
    });
  if (withoutBrandContained) return withoutBrandContained;

  return null;
}

/**
 * Returns up to `limit` vehicle model suggestions matching the typed text.
 */
export function searchVehicleModels(query: string, limit = 8): VehicleModelEntry[] {
  const q = normalize(query);
  if (!q) return VEHICLE_MODELS.slice(0, limit);
  const tokens = q.split(' ').filter(Boolean);
  return VEHICLE_MODELS.filter((entry) => {
    const hay = `${normalize(entry.model)} ${entry.group} ${normalize(entry.category)}`;
    return tokens.every((tok) => hay.includes(tok));
  })
    .sort((a, b) => {
      const am = normalize(a.model);
      const bm = normalize(b.model);
      const aStarts = am.startsWith(q) ? 0 : 1;
      const bStarts = bm.startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.model.localeCompare(b.model);
    })
    .slice(0, limit);
}

/**
 * Resolves the labour charge for a Bosch service or painting job.
 */
export function getLabourChargeForService(
  service: BoschLabourService,
  group: VehicleGroupCode | '' | undefined,
  paintFinish: PaintFinish = 'Metallic'
): ResolvedLabourRate {
  if (!group) {
    return {
      amount: null,
      status: 'no_group',
      label: 'Select vehicle',
      reviewFlag: service.reviewFlag,
    };
  }

  if (service.isPainting && service.paintRates) {
    const groupRates = service.paintRates[group];
    const value = groupRates ? groupRates[paintFinish] : null;
    if (value === null || value === undefined) {
      return {
        amount: null,
        status: 'not_listed',
        label: 'Not listed',
        reviewFlag:
          group === '4.2'
            ? 'Group 4.2 painting rates are blank in the 2022(A) PDF — enter labour amount manually.'
            : service.reviewFlag,
      };
    }
    return {
      amount: value,
      status: 'fixed',
      label: `Rs ${value.toLocaleString('en-IN')}`,
      reviewFlag: service.reviewFlag,
    };
  }

  const raw = service.rates?.[group];
  if (raw === 'man_hour') {
    return {
      amount: null,
      status: 'man_hour',
      label: 'As per man-hour',
      reviewFlag: service.reviewFlag,
    };
  }
  if (raw === 'not_listed' || raw === undefined) {
    return {
      amount: null,
      status: 'not_listed',
      label: 'Not listed',
      reviewFlag: service.reviewFlag,
    };
  }

  return {
    amount: raw,
    status: 'fixed',
    label: `Rs ${raw.toLocaleString('en-IN')}`,
    reviewFlag: service.reviewFlag,
  };
}

/**
 * Searches Bosch labour and painting services by multi-word keyword match.
 */
export function searchBoschServices(query: string, limit = 10): BoschLabourService[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  const tokens = q.split(' ').filter(Boolean);

  return BOSCH_LABOUR_SERVICES.map((service) => {
    const normName = normalize(service.name);
    const normModule = normalize(service.module);
    const hay = `${normName} ${normModule}`;
    if (!tokens.every((tok) => hay.includes(tok))) return null;

    let score = 0;
    if (normName === q) score += 100;
    else if (normName.startsWith(q)) score += 60;
    else if (normName.includes(q)) score += 40;
    else score += 20;

    // Slight boost for common service modules
    if (normModule === 'standard services' || normModule === 'brakes' || normModule === 'ac service') {
      score += 2;
    }
    return { service, score };
  })
    .filter((item): item is { service: BoschLabourService; score: number } => item !== null)
    .sort((a, b) => b.score - a.score || a.service.name.localeCompare(b.service.name))
    .slice(0, limit)
    .map((entry) => entry.service);
}
