import React from 'react';
import { CurtainCalculation } from '../utils/curtainCalculator';

interface CurtainCalculationDisplayProps {
    calculation: CurtainCalculation;
}

export const CurtainCalculationDisplay: React.FC<CurtainCalculationDisplayProps> = ({ calculation }) => {
    return (
        <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-4 space-y-4">
            <h4 className="text-sm font-semibold text-brand-secondary mb-3">Fabric Calculation Details</h4>
            
            {/* Basic Dimensions */}
            <div className="space-y-2">
                <h5 className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Window Dimensions</h5>
                <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Window Width</p>
                        <p className="text-white font-semibold">{calculation.totalWidth}cm</p>
                    </div>
                    
                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Window Height</p>
                        <p className="text-white font-semibold">{calculation.totalHeight}cm</p>
                    </div>
                    
                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Width Per Panel</p>
                        <p className="text-white font-semibold">{calculation.widthPerPanel.toFixed(1)}cm</p>
                    </div>
                    
                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Number of Panels</p>
                        <p className="text-white font-semibold">{calculation.panelsCount}</p>
                    </div>
                </div>
            </div>

            {/* Fabric Calculation Breakdown */}
            <div className="space-y-2">
                <h5 className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Fabric Calculation</h5>
                <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Gathering Ratio</p>
                        <p className="text-white font-semibold">{calculation.gatheringMultiplier}:1</p>
                    </div>

                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Gathered Width/Panel</p>
                        <p className="text-white font-semibold">{calculation.gatheredWidthPerPanel.toFixed(1)}cm</p>
                    </div>

                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Standard Fabric Width</p>
                        <p className="text-white font-semibold">{calculation.standardFabricWidth}cm</p>
                    </div>

                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Fabric Rolls/Panel</p>
                        <p className="text-white font-semibold">{calculation.fabricWidthsNeeded} rolls</p>
                    </div>

                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Folding Extra</p>
                        <p className="text-white font-semibold">{calculation.foldingExtra}cm</p>
                    </div>

                    <div className="bg-gray-800 p-2 rounded">
                        <p className="text-gray-400">Cut Length/Roll</p>
                        <p className="text-white font-semibold">{((calculation.totalHeight + calculation.foldingExtra) / 100).toFixed(3)}m</p>
                    </div>
                </div>
            </div>

            {/* Fabric Totals */}
            <div className="space-y-2">
                <h5 className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Fabric Requirements</h5>
                <div className="grid grid-cols-1 gap-3 text-xs">
                    <div className="bg-blue-900/30 border border-blue-700 p-3 rounded">
                        <div className="flex justify-between items-center mb-1">
                            <p className="text-gray-300">Per Panel</p>
                            <p className="text-blue-300 font-semibold">{calculation.meterBreakdown.fabricPerPanel.toFixed(3)}m</p>
                        </div>
                        <p className="text-xs text-gray-400">
                            {calculation.fabricWidthsNeeded} rolls × {((calculation.totalHeight + calculation.foldingExtra) / 100).toFixed(3)}m
                        </p>
                    </div>

                    <div className="bg-brand-secondary/20 border border-brand-secondary p-3 rounded">
                        <div className="flex justify-between items-center mb-1">
                            <p className="text-gray-200 font-medium">Total Fabric Required</p>
                            <p className="text-brand-secondary font-bold text-base">{calculation.meterBreakdown.totalFabric.toFixed(3)}m</p>
                        </div>
                        <p className="text-xs text-gray-400">
                            {calculation.panelsCount} panels × {calculation.meterBreakdown.fabricPerPanel.toFixed(3)}m
                        </p>
                    </div>
                </div>
            </div>

            {/* Lining Breakdown */}
            {calculation.meterBreakdown.totalLining > 0 && (
                <div className="space-y-2">
                    <h5 className="text-xs font-semibold text-gray-300 uppercase tracking-wide">Lining Requirements</h5>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="bg-gray-800 p-2 rounded">
                            <p className="text-gray-400">Lining Rolls/Panel</p>
                            <p className="text-white font-semibold">{calculation.liningWidthsNeeded} rolls</p>
                        </div>

                        <div className="bg-gray-800 p-2 rounded">
                            <p className="text-gray-400">Per Panel</p>
                            <p className="text-white font-semibold">{calculation.meterBreakdown.liningPerPanel.toFixed(3)}m</p>
                        </div>

                        <div className="bg-purple-900/30 border border-purple-700 p-3 rounded col-span-2">
                            <div className="flex justify-between items-center mb-1">
                                <p className="text-gray-200 font-medium">Total Lining Required</p>
                                <p className="text-purple-300 font-bold">{calculation.meterBreakdown.totalLining.toFixed(3)}m</p>
                            </div>
                            <p className="text-xs text-gray-400">
                                {calculation.panelsCount} panels × {calculation.meterBreakdown.liningPerPanel.toFixed(3)}m
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Formula Explanation */}
            <div className="pt-3 border-t border-gray-700">
                <p className="text-xs text-gray-400 leading-relaxed">
                    <span className="text-brand-secondary">ℹ️ Formula:</span> 
                    <br/>
                    <span className="font-mono text-gray-300">({calculation.widthPerPanel.toFixed(1)}cm × {calculation.gatheringMultiplier}) ÷ {calculation.standardFabricWidth}cm = {calculation.fabricWidthsNeeded} rolls (rounded up)</span>
                    <br/>
                    <span className="font-mono text-gray-300">{calculation.fabricWidthsNeeded} rolls × ({calculation.totalHeight}cm + {calculation.foldingExtra}cm) = {calculation.meterBreakdown.fabricPerPanel.toFixed(3)}m per panel</span>
                    <br/>
                    <span className="font-mono text-gray-300">{calculation.meterBreakdown.fabricPerPanel.toFixed(3)}m × {calculation.panelsCount} panels = {calculation.meterBreakdown.totalFabric.toFixed(3)}m total</span>
                </p>
            </div>
        </div>
    );
};
