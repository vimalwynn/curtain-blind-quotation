
// --- Currency Configuration ---
export const CURRENCIES = {
  BHD: {
    code: 'BHD',
    symbol: 'BHD',
    name: 'Bahraini Dinar',
    locale: 'ar-BH',
  },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

// --- Configuration Data ---
export const PRICING = {
  BASE_LABOR_FEE: 20.000,
  LABOR_TIER_MULTIPLIER: {
    1: 1.0,  // Standard
    2: 1.15, // Premium
    3: 1.3,  // Luxury
  },
  VOLUME_DISCOUNTS: [ // Must be sorted by minQuantity ascending
    { minQuantity: 5, discountPercent: 5 },
    { minQuantity: 10, discountPercent: 10 },
    { minQuantity: 20, discountPercent: 15 },
  ],
  CURTAINS: {
    FABRIC: {
      Sheer: { price: 4.500, tier: 1 }, // price per running meter
      Linen: { price: 4.500, tier: 2 },
      Blackout: { price: 5.000, tier: 3 },
    },
    HEADER: {
      'Pencil Pleat': 3.0, // multiplier
      'Pinch Pleat': 2.0,
      Eyelet: 2.5,
      Wave: 3.0,
    },
    LINING_PER_METER: 0.800, // price per linear meter of width
    ACCESSORIES: {
      WAVE_TRACK_PER_METER: 4.500,
      WAVE_TAPE_PER_METER: 3.000,
      STITCHING_FEE_PER_PANEL: 4.000,
      FIXING_FEE: 20.000,
    }
  },
  BLINDS: {
    TYPE: {
      Roller: 15.000, // price per sq meter
      Venetian: 12.000,
      Roman: 25.000,
    },
    MATERIAL: {
      Polyester: { multiplier: 1.0, tier: 1 },
      Aluminum: { multiplier: 1.3, tier: 2 },
      'Faux Wood': { multiplier: 1.5, tier: 3 },
    },
    OPTIONS: {
      SLAT_SIZE: { // Only for Venetian
        '25mm': 1.0,
        '35mm': 1.1,
        '50mm': 1.25,
      },
      CONTROL_TYPE: {
        'Standard Cord': 0.000, // Base price
        Motorized: 60.000, // Surcharge
      }
    }
  },
};

export type ProductType = 'curtains' | 'blinds';

export type Quote = {
  grossTotal: number;
  volumeDiscountAmount: number;
  subtotal: number;
  manualDiscountAmount: number;
  taxAmount: number;
  total: number;
  breakdown: { item: string; cost: number }[];
  volumeDiscountPercent: number;
};

export type CurtainTemplate = 'custom' | 'wave-curtain' | 'standard-curtain' | 'double-layer' | 'sheer-only' | 'blackout-curtain' | 'luxury-wave' | 'budget-basic';
export type BlindTemplate = 'custom' | 'roller-standard' | 'venetian-standard' | 'vertical-standard' | 'roller-blackout' | 'motorized-roller' | 'premium-venetian';

export type WindowItemConfig = {
  product: ProductType;
  width: number;
  height: number;
  quantity: number;
  fabric: keyof typeof PRICING.CURTAINS.FABRIC;
  header: keyof typeof PRICING.CURTAINS.HEADER;
  hasLining: boolean;
  gathering: number;
  hasSecondLayer: boolean;
  fabric2: keyof typeof PRICING.CURTAINS.FABRIC;
  header2: keyof typeof PRICING.CURTAINS.HEADER;
  gathering2: number;
  hasWaveTrack: boolean;
  hasWaveTape: boolean;
  hasFixing: boolean;
  hasValance: boolean;
  hasTiebacks: boolean;
  hasMotor: boolean;
  hasSheerLayer: boolean;
  hasBlackout: boolean;
  blindType: keyof typeof PRICING.BLINDS.TYPE;
  material: keyof typeof PRICING.BLINDS.MATERIAL;
  slatSize: keyof typeof PRICING.BLINDS.OPTIONS.SLAT_SIZE;
  controlType: keyof typeof PRICING.BLINDS.OPTIONS.CONTROL_TYPE;
};

export type WindowItem = WindowItemConfig & {
    id: string;
    result: {
        subtotal: number;
        breakdown: { item: string; cost: number }[];
    }
};

export type SavedQuoteState = {
    items: WindowItem[];
    discountValue: number;
    discountType: 'percent' | 'fixed';
    taxRate: number;
};

export type SavedQuoteMeta = {
    id: string;
    name: string;
    timestamp: number;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    customerAddress?: string;
}

export type BusinessSettings = {
    companyName: string;
    companyAddress: string;
    companyPhone: string;
    companyEmail: string;
    companyWebsite: string;
    validityDays: number;
    paymentTerms: string;
    termsAndConditions: string;
};

export type PricingSettings = typeof PRICING;

// Get pricing from localStorage or default
export const getCurrentPricing = (): typeof PRICING => {
    const stored = localStorage.getItem('curtainQuoteManager_pricingSettings_v1');
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            // Deep merge for nested objects
            return {
                ...PRICING,
                ...parsed,
                CURTAINS: {
                    ...PRICING.CURTAINS,
                    ...parsed.CURTAINS,
                    FABRIC: { ...PRICING.CURTAINS.FABRIC, ...parsed.CURTAINS?.FABRIC },
                    HEADER: { ...PRICING.CURTAINS.HEADER, ...parsed.CURTAINS?.HEADER },
                    ACCESSORIES: { ...PRICING.CURTAINS.ACCESSORIES, ...parsed.CURTAINS?.ACCESSORIES }
                },
                BLINDS: {
                    ...PRICING.BLINDS,
                    ...parsed.BLINDS,
                    TYPE: { ...PRICING.BLINDS.TYPE, ...parsed.BLINDS?.TYPE },
                    MATERIAL: { ...PRICING.BLINDS.MATERIAL, ...parsed.BLINDS?.MATERIAL },
                    OPTIONS: {
                        ...PRICING.BLINDS.OPTIONS,
                        ...parsed.BLINDS?.OPTIONS,
                        SLAT_SIZE: { ...PRICING.BLINDS.OPTIONS.SLAT_SIZE, ...parsed.BLINDS?.OPTIONS?.SLAT_SIZE },
                        CONTROL_TYPE: { ...PRICING.BLINDS.OPTIONS.CONTROL_TYPE, ...parsed.BLINDS?.OPTIONS?.CONTROL_TYPE }
                    }
                },
                LABOR_TIER_MULTIPLIER: { ...PRICING.LABOR_TIER_MULTIPLIER, ...parsed.LABOR_TIER_MULTIPLIER },
                VOLUME_DISCOUNTS: parsed.VOLUME_DISCOUNTS || PRICING.VOLUME_DISCOUNTS
            };
        } catch (e) {
            console.warn('Failed to parse pricing settings, using defaults', e);
        }
    }
    return PRICING;
};

export const getDefaultConfig = (product: ProductType): WindowItemConfig => ({
  product,
  width: 300,
  height: 300,
  quantity: 1,
  fabric: 'Sheer',
  header: 'Wave',
  hasLining: false,
  gathering: 3,
  hasSecondLayer: false,
  fabric2: 'Sheer',
  header2: 'Pencil Pleat',
  gathering2: 3,
  hasWaveTrack: false,
  hasWaveTape: false,
  hasFixing: false,
  hasValance: false,
  hasTiebacks: false,
  hasMotor: false,
  hasSheerLayer: false,
  hasBlackout: false,
  blindType: 'Roller',
  material: 'Polyester',
  slatSize: '25mm',
  controlType: 'Standard Cord',
});

export const getCurtainTemplate = (template: CurtainTemplate): Partial<WindowItemConfig> => {
  const base = getDefaultConfig('curtains');
  
  switch (template) {
    case 'wave-curtain':
      return {
        ...base,
        header: 'Wave',
        gathering: 3,
        hasWaveTrack: true,
        hasWaveTape: true,
        hasFixing: true,
      };
    case 'standard-curtain':
      return {
        ...base,
        header: 'Pencil Pleat',
        gathering: 3,
        hasLining: true,
        hasFixing: true,
      };
    case 'double-layer':
      return {
        ...base,
        header: 'Wave',
        gathering: 3,
        hasSecondLayer: true,
        fabric2: 'Sheer',
        header2: 'Pencil Pleat',
        gathering2: 3,
        hasLining: true,
        hasFixing: true,
      };
    case 'sheer-only':
      return {
        ...base,
        fabric: 'Sheer',
        header: 'Pencil Pleat',
        gathering: 3,
        hasFixing: true,
      };
    case 'blackout-curtain':
      return {
        ...base,
        fabric: 'Blackout',
        header: 'Pinch Pleat',
        gathering: 3,
        hasLining: true,
        hasFixing: true,
      };
    case 'luxury-wave':
      return {
        ...base,
        fabric: 'Blackout',
        header: 'Wave',
        gathering: 3,
        hasLining: true,
        hasWaveTrack: true,
        hasWaveTape: true,
        hasFixing: true,
      };
    case 'budget-basic':
      return {
        ...base,
        fabric: 'Sheer',
        header: 'Eyelet',
        gathering: 3,
        hasFixing: false,
      };
    default:
      return base;
  }
};

export const getBlindTemplate = (template: BlindTemplate): Partial<WindowItemConfig> => {
  const base = getDefaultConfig('blinds');
  
  switch (template) {
    case 'roller-standard':
      return {
        ...base,
        blindType: 'Roller',
        material: 'Polyester',
        controlType: 'Standard Cord',
      };
    case 'venetian-standard':
      return {
        ...base,
        blindType: 'Venetian',
        material: 'Aluminum',
        slatSize: '25mm',
        controlType: 'Standard Cord',
      };
    case 'vertical-standard':
      return {
        ...base,
        blindType: 'Roman',
        material: 'Polyester',
        controlType: 'Standard Cord',
      };
    case 'roller-blackout':
      return {
        ...base,
        blindType: 'Roller',
        material: 'Polyester',
        controlType: 'Standard Cord',
      };
    case 'motorized-roller':
      return {
        ...base,
        blindType: 'Roller',
        material: 'Polyester',
        controlType: 'Motorized',
      };
    case 'premium-venetian':
      return {
        ...base,
        blindType: 'Venetian',
        material: 'Faux Wood',
        slatSize: '50mm',
        controlType: 'Standard Cord',
      };
    default:
      return base;
  }
};
