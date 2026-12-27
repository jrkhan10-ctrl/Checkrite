export type TabId = 'home' | 'shop' | 'specials' | 'stores' | 'list';

export type CheckriteRegion =
  | 'Free State'
  | 'KwaZulu-Natal'
  | 'Gauteng'
  | 'Eastern Cape'
  | 'Limpopo'
  | 'Mpumalanga'
  | 'North West'
  | 'Northern Cape'
  | 'Western Cape';

export const CHECKRITE_REGIONS: CheckriteRegion[] = [
  'Free State',
  'KwaZulu-Natal',
  'Gauteng',
  'Eastern Cape',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
  'Western Cape',
];

export type DepartmentId =
  | 'all'
  | 'bulk'
  | 'produce'
  | 'dairy'
  | 'meat'
  | 'beverages'
  | 'household';

export interface StoreBranch {
  id: string;
  name: string;
  shortName: string;
  region: CheckriteRegion;
  leafletName: string;
  validUntil: string;
  address: string;
  phone: string;
  hours: string;
  distanceKm: number;
  services: string[];
}

export interface ProductItem {
  id: string;
  name: string;
  brand: string;
  size: string;
  department: Exclude<DepartmentId, 'all'>;
  price: number;
  wasPrice?: number;
  featured?: boolean;
  onSpecial?: boolean;
  image?: string;
  accentColor: string;
  shortCode: string;
  note?: string;
}

export interface LeafletPage {
  pageNumber: number;
  title: string;
  subtitle: string;
  productIds: string[];
}

export interface LeafletIssue {
  id: string;
  title: string;
  kicker: string;
  validLabel: string;
  pages: LeafletPage[];
}

export interface ShoppingListItem {
  id: string;
  productId?: string;
  name: string;
  size?: string;
  price: number;
  wasPrice?: number;
  quantity: number;
  checked: boolean;
  custom: boolean;
}

export interface CompetitionEntry {
  id: string;
  fullName: string;
  phone: string;
  receiptNumber: string;
  branchName: string;
  region: CheckriteRegion;
  status: 'submitted';
  submittedAt: string;
}

export const DEPARTMENTS: { id: DepartmentId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'bulk', label: 'Bulk Staples' },
  { id: 'produce', label: 'Fresh Produce' },
  { id: 'dairy', label: 'Dairy & Chilled' },
  { id: 'meat', label: 'Meat & Poultry' },
  { id: 'beverages', label: 'Beverages' },
  { id: 'household', label: 'Household' },
];

export const STORE_BRANCHES: StoreBranch[] = [
  {
    id: 'harrismith',
    name: 'Checkrite Harrismith',
    shortName: 'Harrismith',
    region: 'Free State',
    leafletName: 'Real Festive Savings Catalogue',
    validUntil: '22 Dec 2026',
    address: '12 Southey Street, Harrismith, 9880',
    phone: '078 620 7954',
    hours: 'Mon–Sun · 07:30 – 19:00',
    distanceKm: 1.2,
    services: ['Butchery', 'Bakery', 'Fresh Market', 'Bulk Combos'],
  },
  {
    id: 'bloemfontein-central',
    name: 'Checkrite Bloemfontein',
    shortName: 'Bloemfontein',
    region: 'Free State',
    leafletName: 'Free State Festive Savings',
    validUntil: '22 Dec 2026',
    address: '42 Maitland Street, Bloemfontein Central, 9301',
    phone: '051 430 2210',
    hours: 'Mon–Sun · 07:30 – 19:00',
    distanceKm: 1.8,
    services: ['Butchery', 'Bakery', 'Bulk Despatch', 'Bill Pay'],
  },
  {
    id: 'welkom-goldfields',
    name: 'Checkrite Welkom',
    shortName: 'Welkom',
    region: 'Free State',
    leafletName: 'Free State Festive Savings',
    validUntil: '22 Dec 2026',
    address: '15 Stateway, Welkom Central, 9459',
    phone: '057 352 4480',
    hours: 'Mon–Sun · 07:30 – 18:30',
    distanceKm: 5.4,
    services: ['Butchery', 'Bakery', 'Money Transfer'],
  },
  {
    id: 'sasolburg-plaza',
    name: 'Checkrite Sasolburg',
    shortName: 'Sasolburg',
    region: 'Free State',
    leafletName: 'Free State Festive Savings',
    validUntil: '22 Dec 2026',
    address: '28 Fichardt Street, Sasolburg, 1947',
    phone: '016 976 1190',
    hours: 'Mon–Sun · 07:30 – 19:00',
    distanceKm: 12.1,
    services: ['Fresh Market', 'Butchery', 'Deli'],
  },
  {
    id: 'bethlehem-mall',
    name: 'Checkrite Bethlehem',
    shortName: 'Bethlehem',
    region: 'Free State',
    leafletName: 'Free State Festive Savings',
    validUntil: '22 Dec 2026',
    address: '112 Kerk Street, Bethlehem, 9701',
    phone: '058 303 5520',
    hours: 'Mon–Sat · 07:30 – 18:30',
    distanceKm: 19.6,
    services: ['Bakery', 'Butchery', 'Bill Pay'],
  },
  {
    id: 'verulam',
    name: 'Checkrite Verulam',
    shortName: 'Verulam',
    region: 'KwaZulu-Natal',
    leafletName: 'KZN Festive Savings',
    validUntil: '31 Dec',
    address: '84 Wick Street, Verulam Central, 4340',
    phone: '032 533 1420',
    hours: 'Mon–Sun · 07:30 – 19:00',
    distanceKm: 2.1,
    services: ['Butchery', 'Bakery', 'Bulk Despatch', 'Bill Pay'],
  },
  {
    id: 'phoenix',
    name: 'Checkrite Phoenix',
    shortName: 'Phoenix',
    region: 'KwaZulu-Natal',
    leafletName: 'KZN Festive Savings',
    validUntil: '31 Dec',
    address: '19 Parthenon Street, Phoenix Plaza, 4068',
    phone: '031 500 8840',
    hours: 'Mon–Sun · 07:00 – 19:30',
    distanceKm: 6.4,
    services: ['Butchery', 'Bakery', 'Deli', 'Money Transfer'],
  },
  {
    id: 'tongaat',
    name: 'Checkrite Tongaat',
    shortName: 'Tongaat',
    region: 'KwaZulu-Natal',
    leafletName: 'KZN Festive Savings',
    validUntil: '31 Dec',
    address: '322 Main Road, Tongaat, 4400',
    phone: '032 945 2190',
    hours: 'Mon–Sun · 07:30 – 18:30',
    distanceKm: 11.8,
    services: ['Butchery', 'Fresh Market', 'Bulk Despatch'],
  },
  {
    id: 'durban-central',
    name: 'Checkrite Durban Central',
    shortName: 'Durban',
    region: 'KwaZulu-Natal',
    leafletName: 'KZN Festive Savings',
    validUntil: '31 Dec',
    address: '112 Denis Hurley Street, Durban, 4001',
    phone: '031 304 6610',
    hours: 'Mon–Sat · 07:00 – 18:30',
    distanceKm: 18.2,
    services: ['Bakery', 'Deli', 'Money Transfer', 'Bill Pay'],
  },
  {
    id: 'jhb-cbd',
    name: 'Checkrite Johannesburg',
    shortName: 'Johannesburg',
    region: 'Gauteng',
    leafletName: 'Gauteng Festive Savings',
    validUntil: '31 Dec',
    address: '65 Jeppe Street, Johannesburg, 2001',
    phone: '011 334 9020',
    hours: 'Mon–Sun · 07:00 – 19:00',
    distanceKm: 3.4,
    services: ['Butchery', 'Bakery', 'Money Transfer', 'Bulk Despatch'],
  },
  {
    id: 'gqeberha',
    name: 'Checkrite Gqeberha',
    shortName: 'Gqeberha',
    region: 'Eastern Cape',
    leafletName: 'Eastern Cape Value Flyer',
    validUntil: '31 Dec',
    address: '18 Govan Mbeki Avenue, Gqeberha, 6001',
    phone: '041 582 3310',
    hours: 'Mon–Sun · 07:30 – 18:30',
    distanceKm: 4.9,
    services: ['Butchery', 'Bakery', 'Fresh Market'],
  },
  {
    id: 'polokwane',
    name: 'Checkrite Polokwane',
    shortName: 'Polokwane',
    region: 'Limpopo',
    leafletName: 'Limpopo Festive Saver',
    validUntil: '31 Dec',
    address: '54 Market Street, Polokwane, 0699',
    phone: '015 297 8840',
    hours: 'Mon–Sun · 07:30 – 18:30',
    distanceKm: 3.2,
    services: ['Butchery', 'Bulk Despatch', 'Bill Pay'],
  },
  {
    id: 'mbombela',
    name: 'Checkrite Mbombela',
    shortName: 'Mbombela',
    region: 'Mpumalanga',
    leafletName: 'Mpumalanga Mega Deals',
    validUntil: '31 Dec',
    address: '21 Brown Street, Mbombela, 1200',
    phone: '013 752 6120',
    hours: 'Mon–Sun · 07:30 – 19:00',
    distanceKm: 4.1,
    services: ['Butchery', 'Bakery', 'Deli'],
  },
  {
    id: 'mahikeng',
    name: 'Checkrite Mahikeng',
    shortName: 'Mahikeng',
    region: 'North West',
    leafletName: 'North West Value Flyer',
    validUntil: '31 Dec',
    address: '14 Martin Street, Mahikeng, 2745',
    phone: '018 381 4400',
    hours: 'Mon–Sat · 07:30 – 18:30',
    distanceKm: 2.7,
    services: ['Butchery', 'Bulk Despatch', 'Bill Pay'],
  },
  {
    id: 'kimberley',
    name: 'Checkrite Kimberley',
    shortName: 'Kimberley',
    region: 'Northern Cape',
    leafletName: 'Northern Cape Saver',
    validUntil: '31 Dec',
    address: '30 Jones Street, Kimberley, 8301',
    phone: '053 831 2090',
    hours: 'Mon–Sun · 07:30 – 18:30',
    distanceKm: 2.4,
    services: ['Butchery', 'Bakery', 'Fresh Market'],
  },
  {
    id: 'cape-town',
    name: 'Checkrite Cape Town',
    shortName: 'Cape Town',
    region: 'Western Cape',
    leafletName: 'Western Cape Specials',
    validUntil: '31 Dec',
    address: '91 Voortrekker Road, Parow, 7500',
    phone: '021 930 7720',
    hours: 'Mon–Sun · 07:30 – 19:30',
    distanceKm: 6.2,
    services: ['Butchery', 'Bakery', 'Deli', 'Money Transfer'],
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: 'allsome-rice-10kg',
    name: 'Parboiled White Rice',
    brand: 'Allsome',
    size: '10 kg',
    department: 'bulk',
    price: 64.99,
    wasPrice: 89.99,
    featured: true,
    onSpecial: true,
    image: '/images/pantry-staples.jpg',
    accentColor: '#0B3878',
    shortCode: 'RC',
    note: 'Limit 4 per customer',
  },
  {
    id: 'clover-yoghurt-15kg',
    name: 'Smooth Fruit Yoghurt',
    brand: 'Clover',
    size: '1.5 kg',
    department: 'dairy',
    price: 28.99,
    wasPrice: 39.99,
    featured: true,
    onSpecial: true,
    image: '/images/dairy-chilled.jpg',
    accentColor: '#134D9E',
    shortCode: 'YG',
    note: 'Assorted flavours',
  },
  {
    id: 'tastic-rice-10kg',
    name: 'Long Grain Parboiled Rice',
    brand: 'Tastic',
    size: '10 kg',
    department: 'bulk',
    price: 164.99,
    wasPrice: 189.99,
    featured: true,
    onSpecial: true,
    image: '/images/pantry-staples.jpg',
    accentColor: '#B81419',
    shortCode: 'TR',
  },
  {
    id: 'huletts-sugar-10kg',
    name: 'White Cane Sugar',
    brand: 'Huletts',
    size: '10 kg',
    department: 'bulk',
    price: 199.99,
    wasPrice: 229.99,
    featured: true,
    onSpecial: true,
    image: '/images/pantry-staples.jpg',
    accentColor: '#0B3878',
    shortCode: 'SG',
  },
  {
    id: 'sunlight-washing-2kg',
    name: 'Handwash Powder',
    brand: 'Sunlight',
    size: '2 kg',
    department: 'household',
    price: 44.0,
    wasPrice: 59.99,
    featured: true,
    onSpecial: true,
    accentColor: '#0F766E',
    shortCode: 'SL',
    note: 'Original Lemon Fresh',
  },
  {
    id: 'excella-oil-2l',
    name: 'Pure Sunflower Oil',
    brand: 'Excella',
    size: '2 L',
    department: 'bulk',
    price: 69.99,
    wasPrice: 84.99,
    featured: true,
    onSpecial: true,
    image: '/images/pantry-staples.jpg',
    accentColor: '#B45309',
    shortCode: 'OL',
  },
  {
    id: 'iwisa-maize-10kg',
    name: 'No. 1 Super Maize Meal',
    brand: 'Iwisa',
    size: '10 kg',
    department: 'bulk',
    price: 114.99,
    wasPrice: 134.99,
    onSpecial: true,
    image: '/images/pantry-staples.jpg',
    accentColor: '#0B3878',
    shortCode: 'MM',
  },
  {
    id: 'snowflake-flour-10kg',
    name: 'Cake Wheat Flour',
    brand: 'Snowflake',
    size: '10 kg',
    department: 'bulk',
    price: 139.99,
    wasPrice: 159.99,
    onSpecial: true,
    image: '/images/pantry-staples.jpg',
    accentColor: '#1E3A8A',
    shortCode: 'FL',
  },
  {
    id: 'knorrox-cubes-24s',
    name: 'Beef & Chicken Stock Cubes',
    brand: 'Knorrox',
    size: '24 pack',
    department: 'bulk',
    price: 22.99,
    wasPrice: 29.99,
    onSpecial: true,
    image: '/images/bakkie-competition.jpg',
    accentColor: '#B81419',
    shortCode: 'KX',
    note: 'Qualifies for Win a Bakkie',
  },
  {
    id: 'fresh-tomatoes-1kg',
    name: 'Vine Ripened Tomatoes',
    brand: 'Farm Fresh',
    size: '1 kg prepack',
    department: 'produce',
    price: 19.99,
    wasPrice: 26.99,
    onSpecial: true,
    image: '/images/trolley-produce.jpg',
    accentColor: '#B81419',
    shortCode: 'TM',
  },
  {
    id: 'potatoes-7kg',
    name: 'Washed Table Potatoes',
    brand: 'Market Direct',
    size: '7 kg pocket',
    department: 'produce',
    price: 54.99,
    wasPrice: 69.99,
    onSpecial: true,
    image: '/images/trolley-produce.jpg',
    accentColor: '#92400E',
    shortCode: 'PT',
  },
  {
    id: 'onions-3kg',
    name: 'Brown Onions Bag',
    brand: 'Market Direct',
    size: '3 kg bag',
    department: 'produce',
    price: 29.99,
    image: '/images/fresh-produce.jpg',
    accentColor: '#7C2D12',
    shortCode: 'ON',
  },
  {
    id: 'apples-15kg',
    name: 'Crisp Gala Apples',
    brand: 'Orchard Select',
    size: '1.5 kg bag',
    department: 'produce',
    price: 24.99,
    wasPrice: 31.99,
    onSpecial: true,
    image: '/images/fresh-produce.jpg',
    accentColor: '#15803D',
    shortCode: 'AP',
  },
  {
    id: 'milk-6pack',
    name: 'Long Life Full Cream Milk',
    brand: 'Clover',
    size: '6 x 1 L',
    department: 'dairy',
    price: 94.99,
    wasPrice: 112.99,
    onSpecial: true,
    image: '/images/dairy-chilled.jpg',
    accentColor: '#0B3878',
    shortCode: 'MK',
  },
  {
    id: 'eggs-30s',
    name: 'Large Farm Eggs Tray',
    brand: 'Nulaid',
    size: '30 pack',
    department: 'dairy',
    price: 69.99,
    wasPrice: 79.99,
    onSpecial: true,
    image: '/images/dairy-chilled.jpg',
    accentColor: '#A16207',
    shortCode: 'EG',
  },
  {
    id: 'rama-500g',
    name: 'Original Spread Brick',
    brand: 'Rama',
    size: '500 g',
    department: 'dairy',
    price: 24.99,
    image: '/images/dairy-chilled.jpg',
    accentColor: '#CA8A04',
    shortCode: 'RM',
  },
  {
    id: 'chicken-5kg',
    name: 'IQF Mixed Chicken Portions',
    brand: 'Goldi',
    size: '5 kg bag',
    department: 'meat',
    price: 169.99,
    wasPrice: 199.99,
    featured: true,
    onSpecial: true,
    accentColor: '#9A3412',
    shortCode: 'CH',
    note: 'Frozen value pack',
  },
  {
    id: 'boerewors-1kg',
    name: 'Traditional Beef Boerewors',
    brand: 'Checkrite Butchery',
    size: '1 kg',
    department: 'meat',
    price: 99.99,
    wasPrice: 119.99,
    onSpecial: true,
    accentColor: '#7F1D1D',
    shortCode: 'BW',
  },
  {
    id: 'coca-cola-2l',
    name: 'Carbonated Soft Drink',
    brand: 'Coca-Cola',
    size: '2 x 2 L combo',
    department: 'beverages',
    price: 39.99,
    wasPrice: 49.99,
    onSpecial: true,
    accentColor: '#B81419',
    shortCode: 'CC',
  },
  {
    id: 'oros-2l',
    name: 'Original Orange Squash',
    brand: 'Oros',
    size: '2 L',
    department: 'beverages',
    price: 34.99,
    wasPrice: 42.99,
    onSpecial: true,
    accentColor: '#C2410C',
    shortCode: 'OR',
  },
  {
    id: 'five-roses-102s',
    name: 'Ceylon Tagless Teabags',
    brand: 'Five Roses',
    size: '102 pack',
    department: 'beverages',
    price: 49.99,
    accentColor: '#0B3878',
    shortCode: 'FR',
  },
  {
    id: 'baby-soft-18s',
    name: '2-Ply Toilet Tissue',
    brand: 'Twinsaver',
    size: '18 pack',
    department: 'household',
    price: 119.99,
    wasPrice: 144.99,
    onSpecial: true,
    accentColor: '#0369A1',
    shortCode: 'TS',
  },
  {
    id: 'sunlight-liquid-750ml',
    name: 'Dishwashing Liquid',
    brand: 'Sunlight',
    size: '750 ml',
    department: 'household',
    price: 27.99,
    wasPrice: 34.99,
    onSpecial: true,
    accentColor: '#15803D',
    shortCode: 'DW',
  },
];

export const LEAFLET_ISSUES: LeafletIssue[] = [
  {
    id: 'festive-2026',
    title: 'Real Festive Savings',
    kicker: 'Front Page Flyer',
    validLabel: 'Valid while stocks last',
    pages: [
      {
        pageNumber: 1,
        title: 'Festive Front-Page Knockouts',
        subtitle: 'Unbeatable everyday staples for your family table',
        productIds: [
          'allsome-rice-10kg',
          'clover-yoghurt-15kg',
          'tastic-rice-10kg',
          'huletts-sugar-10kg',
        ],
      },
      {
        pageNumber: 2,
        title: 'Pantry Bulk & Baking Essentials',
        subtitle: 'Stock up once and save across every aisle',
        productIds: [
          'excella-oil-2l',
          'iwisa-maize-10kg',
          'snowflake-flour-10kg',
          'knorrox-cubes-24s',
        ],
      },
      {
        pageNumber: 3,
        title: 'Fresh Market & Butchery Cuts',
        subtitle: 'Hand-picked produce and festive braai packs',
        productIds: [
          'chicken-5kg',
          'boerewors-1kg',
          'potatoes-7kg',
          'fresh-tomatoes-1kg',
        ],
      },
    ],
  },
  {
    id: 'household-2026',
    title: 'Home & Dairy Value',
    kicker: 'In-Store Deals',
    validLabel: 'Selected branches',
    pages: [
      {
        pageNumber: 1,
        title: 'Breakfast & Dairy Savings',
        subtitle: 'Fresh chilled favourites at low everyday prices',
        productIds: [
          'clover-yoghurt-15kg',
          'milk-6pack',
          'eggs-30s',
          'apples-15kg',
        ],
      },
      {
        pageNumber: 2,
        title: 'Cleaning & Cold Drinks',
        subtitle: 'Big packs designed for real household budgets',
        productIds: [
          'sunlight-washing-2kg',
          'baby-soft-18s',
          'coca-cola-2l',
          'oros-2l',
        ],
      },
    ],
  },
];

export const DEFAULT_SHOPPING_LIST: ShoppingListItem[] = [
  {
    id: 'item-allsome',
    productId: 'allsome-rice-10kg',
    name: 'Allsome Parboiled White Rice',
    size: '10 kg',
    price: 64.99,
    wasPrice: 89.99,
    quantity: 1,
    checked: false,
    custom: false,
  },
];

export function formatZAR(amount: number): string {
  return `R${amount.toFixed(2)}`;
}

export function getSavings(price: number, wasPrice?: number): number {
  if (!wasPrice || wasPrice <= price) return 0;
  return wasPrice - price;
}
