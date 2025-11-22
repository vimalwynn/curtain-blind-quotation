import { getCurrentPricing } from '../types';

export interface CurtainCalculation {
    totalWidth: number; // cm
    totalHeight: number; // cm
    panelsCount: number;
    widthPerPanel: number; // cm
    gatheringMultiplier: number;
    fabricWidthInMeters: number; // meters (with gathering - per panel)
    fabricLengthPerPanel: number; // running meters per panel (height in meters)
    linearMetersRequired: number; // total linear/running meters
    gatheredWidthPerPanel: number; // cm (width × gathering)
    fabricWidthsNeeded: number; // number of fabric rolls needed per panel
    liningWidthsNeeded: number; // number of lining rolls needed per panel
    standardFabricWidth: number; // cm
    foldingExtra: number; // cm
    meterBreakdown: {
        fabricPerPanel: number; // running meters per panel
        totalFabric: number; // total running meters
        liningPerPanel: number; // running meters per panel
        totalLining: number; // total running meters
    };
}

export const calculateCurtainMeasurements = (
    width: number, // in cm
    height: number, // in cm
    gathering: number, // gathering multiplier
    fabricType: string, // fabric type (Sheer, Linen, Blackout)
    hasLining: boolean
): CurtainCalculation => {
    // Constants
    const GATHERING_MULTIPLIER = gathering; // User-defined curtain gathering ratio
    const STANDARD_FABRIC_WIDTH = fabricType === 'Sheer' ? 280 : 140; // cm - Sheer: 280cm, Others: 140cm
    const FOLDING_EXTRA = 35; // cm - extra fabric for folding/hem
    const LINING_MULTIPLIER = 1; // Lining is 1:1 ratio

    // Convert dimensions from cm to meters
    const widthInMeters = width / 100;
    const heightInMeters = height / 100;
    const foldingExtraInMeters = FOLDING_EXTRA / 100;

    // Calculate for full window width (single piece)
    const widthPerPanel = width; // cm - full width
    const widthPerPanelInMeters = widthPerPanel / 100; // meters

    // Calculation method:
    // 1. Total gathered width needed = window width × gathering multiplier
    // 2. Number of fabric rolls = gathered width / standard fabric width, rounded up
    // 3. Running meters = (height + folding extra) × number of fabric rolls
    const gatheredWidthNeeded = width * GATHERING_MULTIPLIER; // cm
    const fabricWidthsNeeded = Math.ceil(gatheredWidthNeeded / STANDARD_FABRIC_WIDTH);
    const fabricLengthPerPanel = (heightInMeters + foldingExtraInMeters) * fabricWidthsNeeded;
    const totalFabricLength = fabricLengthPerPanel; // Single curtain

    // Fabric width with gathering (for reference)
    const fabricWidthWithGathering = widthInMeters * GATHERING_MULTIPLIER;

    // Lining calculation (same logic but no gathering multiplier)
    const liningWidthsNeeded = Math.ceil(width / STANDARD_FABRIC_WIDTH);
    const liningLengthPerPanel = (heightInMeters + foldingExtraInMeters) * liningWidthsNeeded;
    const totalLiningLength = liningLengthPerPanel; // Single curtain

    return {
        totalWidth: width,
        totalHeight: height,
        panelsCount: 1, // Single curtain
        widthPerPanel: widthPerPanel,
        gatheringMultiplier: GATHERING_MULTIPLIER,
        fabricWidthInMeters: fabricWidthWithGathering,
        fabricLengthPerPanel: fabricLengthPerPanel,
        linearMetersRequired: totalFabricLength,
        gatheredWidthPerPanel: gatheredWidthNeeded,
        fabricWidthsNeeded: fabricWidthsNeeded,
        liningWidthsNeeded: liningWidthsNeeded,
        standardFabricWidth: STANDARD_FABRIC_WIDTH,
        foldingExtra: FOLDING_EXTRA,
        meterBreakdown: {
            fabricPerPanel: fabricLengthPerPanel,
            totalFabric: totalFabricLength,
            liningPerPanel: liningLengthPerPanel,
            totalLining: totalLiningLength,
        },
    };
};

export const getReadableCurtainSummary = (calc: CurtainCalculation): string => {
    return `Window: ${calc.totalWidth}cm × ${calc.totalHeight}cm | ${calc.gatheringMultiplier}:1 Gathering | Fabric: ${calc.meterBreakdown.totalFabric.toFixed(2)}m running meters | ${calc.fabricWidthsNeeded} rolls`;
};
