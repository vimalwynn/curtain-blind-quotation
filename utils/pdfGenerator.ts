import { jsPDF } from 'jspdf';
import { Quote, WindowItem, CurrencyCode, CURRENCIES, SavedQuoteMeta, BusinessSettings } from '../types';

export const generateQuotationPDF = (
  quote: Quote | null,
  items: WindowItem[],
  discountValue: number,
  discountType: 'percent' | 'fixed',
  taxRate: number,
  currency: CurrencyCode,
  formatCurrency: (amount: number, currency: CurrencyCode) => string,
  customerMeta?: SavedQuoteMeta
) => {
  if (!quote) return;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper function to add text with word wrap
  const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize: number = 10, isBold: boolean = false) => {
    doc.setFontSize(fontSize);
    if (isBold) {
      doc.setFont(undefined, 'bold');
    } else {
      doc.setFont(undefined, 'normal');
    }
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, x, y);
    return y + (lines.length * 5);
  };

  // Helper function to generate detailed item description
  const getItemDescription = (item: WindowItem): string => {
    console.log('Getting description for item:', JSON.stringify(item, null, 2));
    const parts: string[] = [];
    
    // Product type
    const productName = item.product.charAt(0).toUpperCase() + item.product.slice(1);
    parts.push(productName);
    
    if (item.product === 'curtains') {
      // Header style
      if (item.header) {
        parts.push(`${String(item.header)} Header`);
      }
      
      // Fabric details with type
      if (item.fabric) {
        const fabricType = String(item.fabric);
        parts.push(`${fabricType} Fabric`);
      }
      
      // Lining with type
      if (item.hasLining === true) {
        parts.push('with Standard Lining');
      }
      
      // Wave system details
      if (item.hasWaveTrack === true) {
        parts.push('Wave Track System');
      }
      
      if (item.hasWaveTape === true) {
        parts.push('Wave Tape');
      }
      
      // Second layer details
      if (item.hasSecondLayer === true && item.fabric2) {
        const secondFabric = String(item.fabric2);
        const secondHeader = item.header2 ? ` (${item.header2})` : '';
        parts.push(`+ ${secondFabric} Second Layer${secondHeader}`);
      }
      
      // Gathering info
      if (item.gathering && item.gathering > 1) {
        parts.push(`${item.gathering}x Fullness`);
      }
      
      // Additional features
      const features = [];
      if (item.hasValance === true) {
        features.push('Valance');
      }
      if (item.hasTiebacks === true) {
        features.push('Tiebacks');
      }
      if (item.hasMotor === true) {
        features.push('Motorized');
      }
      if (item.hasSheerLayer === true) {
        features.push('Sheer Layer');
      }
      if (item.hasBlackout === true) {
        features.push('Blackout');
      }
      if (item.hasFixing === true) {
        features.push('Professional Fixing');
      }
      
      if (features.length > 0) {
        parts.push(`Features: ${features.join(', ')}`);
      }
      
    } else if (item.product === 'blinds') {
      // Blind type
      if (item.blindType) {
        const blindName = String(item.blindType);
        parts.push(`${blindName.charAt(0).toUpperCase() + blindName.slice(1)} Blind`);
      }
      
      // Material
      if (item.material) {
        parts.push(`${String(item.material)} Material`);
      }
      
      // Slat size for Venetian
      if (item.blindType === 'Venetian' && item.slatSize) {
        parts.push(`${String(item.slatSize)} Slats`);
      }
      
      // Control type
      if (item.controlType && item.controlType !== 'Standard Cord') {
        parts.push(`${String(item.controlType)} Control`);
      }
      
      // Motorization
      if (item.hasMotor === true) {
        parts.push('Motorized Operation');
      }
    }
    
    // Create more compact format
    if (parts.length > 0) {
      const mainFeatures = parts.slice(0, 3); // Product type, header, fabric
      const secondaryFeatures = parts.slice(3); // Lining, fullness, features
      
      let result = mainFeatures.join(' • ');
      if (secondaryFeatures.length > 0) {
        result += '\n' + secondaryFeatures.map(f => `  ${f}`).join(' • ');
      }
      
      console.log('Generated description:', result);
      return result;
    }
    
    return '';
  };

  // Get business settings from localStorage
  const businessSettingsStr = localStorage.getItem('curtainQuoteManager_businessSettings_v1');
  const businessSettings = businessSettingsStr ? JSON.parse(businessSettingsStr) : null;

  // Professional B&W Colors
  const black = { r: 0, g: 0, b: 0 };
  const darkGray = { r: 60, g: 60, b: 60 };
  const mediumGray = { r: 128, g: 128, b: 128 };
  const lightGray = { r: 240, g: 240, b: 240 };
  const white = { r: 255, g: 255, b: 255 };

  // Company Header Section
  if (businessSettings?.companyName) {
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(black.r, black.g, black.b);
    doc.text(businessSettings.companyName.toUpperCase(), margin, yPosition);
    yPosition += 6;
    
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(darkGray.r, darkGray.g, darkGray.b);
    
    const contactParts = [];
    if (businessSettings.companyPhone) contactParts.push(businessSettings.companyPhone);
    if (businessSettings.companyEmail) contactParts.push(businessSettings.companyEmail);
    if (contactParts.length > 0) {
      doc.text(contactParts.join(' | '), margin, yPosition);
      yPosition += 4;
    }
    if (businessSettings.companyAddress) {
      doc.text(businessSettings.companyAddress, margin, yPosition);
      yPosition += 4;
    }
    if (businessSettings.companyWebsite) {
      doc.text(businessSettings.companyWebsite, margin, yPosition);
      yPosition += 4;
    }
    
    // Horizontal line separator
    doc.setDrawColor(black.r, black.g, black.b);
    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 6;
  } else {
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(black.r, black.g, black.b);
    doc.text('CURTAIN & BLIND QUOTATION', margin, yPosition);
    yPosition += 6;
    
    doc.setDrawColor(black.r, black.g, black.b);
    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 6;
  }

  doc.setTextColor(black.r, black.g, black.b);

  // Quotation Title
  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.text('QUOTATION', margin, yPosition);
  
  // Quotation Number (right aligned)
  if (customerMeta?.name) {
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text(customerMeta.name, pageWidth - margin, yPosition, { align: 'right' });
  }
  
  yPosition += 8;

  // Date and Validity Info
  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  const quoteDate = new Date().toLocaleDateString('en-GB');
  doc.text(`Date: ${quoteDate}`, margin, yPosition);
  
  if (businessSettings?.validityDays) {
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + businessSettings.validityDays);
    doc.text(`Valid Until: ${validUntil.toLocaleDateString('en-GB')}`, margin + 50, yPosition);
  }
  
  doc.text(`Currency: ${CURRENCIES[currency].name}`, pageWidth - margin, yPosition, { align: 'right' });
  yPosition += 10;

  // Customer details section
  if (customerMeta && (customerMeta.customerName || customerMeta.customerPhone || customerMeta.customerEmail || customerMeta.customerAddress)) {
    // Customer section header
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(black.r, black.g, black.b);
    doc.text('CUSTOMER DETAILS', margin, yPosition);
    
    doc.setDrawColor(black.r, black.g, black.b);
    doc.setLineWidth(0.3);
    doc.line(margin, yPosition + 1, margin + 50, yPosition + 1);
    yPosition += 6;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    
    if (customerMeta.customerName) {
      doc.setFont(undefined, 'bold');
      doc.text('Name:', margin + 3, yPosition);
      doc.setFont(undefined, 'normal');
      doc.text(customerMeta.customerName, margin + 20, yPosition);
      yPosition += 5;
    }

    if (customerMeta.customerPhone) {
      doc.setFont(undefined, 'bold');
      doc.text('Phone:', margin + 3, yPosition);
      doc.setFont(undefined, 'normal');
      doc.text(customerMeta.customerPhone, margin + 20, yPosition);
      yPosition += 5;
    }

    if (customerMeta.customerEmail) {
      doc.setFont(undefined, 'bold');
      doc.text('Email:', margin + 3, yPosition);
      doc.setFont(undefined, 'normal');
      doc.text(customerMeta.customerEmail, margin + 20, yPosition);
      yPosition += 5;
    }

    if (customerMeta.customerAddress) {
      doc.setFont(undefined, 'bold');
      doc.text('Address:', margin + 3, yPosition);
      doc.setFont(undefined, 'normal');
      const addressLines = doc.splitTextToSize(customerMeta.customerAddress, contentWidth - 25);
      doc.text(addressLines, margin + 20, yPosition);
      yPosition += addressLines.length * 5;
    }

    yPosition += 3;
  }

  // Quote items section
  doc.setFont(undefined, 'bold');
  doc.setFontSize(11);
  doc.setTextColor(black.r, black.g, black.b);
  doc.text('QUOTED ITEMS', margin, yPosition);
  
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.3);
  doc.line(margin, yPosition + 1, margin + 38, yPosition + 1);
  yPosition += 7;

  // Table header
  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(black.r, black.g, black.b);
  doc.text('#', margin, yPosition);
  doc.text('ITEM DESCRIPTION', margin + 8, yPosition);
  doc.text('DIMENSIONS', margin + 70, yPosition);
  doc.text('QTY', margin + 110, yPosition);
  doc.text('AMOUNT', pageWidth - margin, yPosition, { align: 'right' });
  
  yPosition += 1;
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 5;

  // Items with clean rows
  doc.setFont(undefined, 'normal');
  doc.setFontSize(12);
  doc.setDrawColor(lightGray.r, lightGray.g, lightGray.b);
  doc.setLineWidth(0.1);
  
  items.forEach((item, index) => {
    console.log('PDF Item:', item); // Debug log
    const itemDesc = getItemDescription(item);
    console.log('Description:', itemDesc); // Debug log
    const descLines = doc.splitTextToSize(itemDesc, 80);
    const lineHeight = 6;
    const itemHeight = Math.max(descLines.length * lineHeight, 7);
    
    // Serial number
    doc.setFont(undefined, 'bold');
    doc.text((index + 1).toString(), margin + 2, yPosition + 3);
    doc.setFont(undefined, 'normal');
    
    // Item description (multi-line if needed)
    doc.text(descLines, margin + 8, yPosition + 3);
    
    // Dimensions
    doc.text(`${item.width} × ${item.height} cm`, margin + 70, yPosition + 3);
    
    // Quantity
    doc.text(item.quantity.toString(), margin + 113, yPosition + 3, { align: 'center' });
    
    // Amount
    doc.setFont(undefined, 'bold');
    doc.text(formatCurrency(item.result.subtotal, currency), pageWidth - margin, yPosition + 3, { align: 'right' });
    doc.setFont(undefined, 'normal');
    
    yPosition += itemHeight + 2;
    
    // Light separator line
    if (index < items.length - 1) {
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 1;
    }
  });

  yPosition += 3;
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 6;

  // Summary section
  const summaryBoxWidth = 85;
  const summaryBoxX = pageWidth - margin - summaryBoxWidth;
  
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(black.r, black.g, black.b);

  const summaryData = [
    { label: 'Gross Total', value: formatCurrency(quote.grossTotal, currency) },
  ];

  if (quote.volumeDiscountAmount > 0) {
    summaryData.push({
      label: `Volume Discount (${quote.volumeDiscountPercent}%)`,
      value: `-${formatCurrency(quote.volumeDiscountAmount, currency)}`,
    });
  }

  summaryData.push({ label: 'Subtotal', value: formatCurrency(quote.subtotal, currency) });

  if (discountValue > 0) {
    const discountLabel = discountType === 'percent'
      ? `Manual Discount (${discountValue}%)`
      : `Manual Discount (${CURRENCIES[currency].symbol})`;
    summaryData.push({
      label: discountLabel,
      value: `-${formatCurrency(quote.manualDiscountAmount, currency)}`,
    });
  }

  if (taxRate > 0) {
    summaryData.push({
      label: `VAT / Tax (${taxRate}%)`,
      value: formatCurrency(quote.taxAmount, currency),
    });
  }

  summaryData.forEach((item) => {
    doc.text(item.label, summaryBoxX, yPosition);
    doc.text(item.value, pageWidth - margin, yPosition, { align: 'right' });
    yPosition += 5;
  });

  yPosition += 2;
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.5);
  doc.line(summaryBoxX, yPosition, pageWidth - margin, yPosition);
  yPosition += 6;

  // Total section
  doc.setFont(undefined, 'bold');
  doc.setFontSize(13);
  doc.text('TOTAL:', summaryBoxX, yPosition);
  doc.setFontSize(14);
  doc.text(formatCurrency(quote.total, currency), pageWidth - margin, yPosition, { align: 'right' });
  
  yPosition += 2;
  doc.setLineWidth(1);
  doc.line(summaryBoxX, yPosition, pageWidth - margin, yPosition);
  doc.line(summaryBoxX, yPosition + 0.5, pageWidth - margin, yPosition + 0.5);
  yPosition += 10;

  // Payment Terms
  if (businessSettings?.paymentTerms && yPosition < pageHeight - 50) {
    doc.setFont(undefined, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(black.r, black.g, black.b);
    doc.text('PAYMENT TERMS', margin, yPosition);
    yPosition += 5;
    
    doc.setFont(undefined, 'normal');
    doc.setFontSize(11);
    yPosition = addWrappedText(businessSettings.paymentTerms, margin, yPosition, contentWidth, 11);
    yPosition += 5;
  }

  // Terms and Conditions
  if (businessSettings?.termsAndConditions && yPosition < pageHeight - 35) {
    doc.setFont(undefined, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(black.r, black.g, black.b);
    doc.text('TERMS & CONDITIONS', margin, yPosition);
    yPosition += 5;
    
    doc.setFont(undefined, 'normal');
    doc.setFontSize(11);
    yPosition = addWrappedText(businessSettings.termsAndConditions, margin, yPosition, contentWidth, 11);
  }

  // Footer
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.5);
  doc.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20);
  
  doc.setFont(undefined, 'normal');
  doc.setFontSize(7);
  doc.setTextColor(darkGray.r, darkGray.g, darkGray.b);
  const footerText = `Generated on ${new Date().toLocaleDateString('en-GB')} at ${new Date().toLocaleTimeString()}`;
  doc.text(footerText, margin, pageHeight - 12);
  doc.text('Thank you for your business', pageWidth - margin, pageHeight - 12, { align: 'right' });

  // Return doc for print functionality or download
  let fileName: string;
  
  if (customerMeta?.name) {
    // Use quotation number from saved quote
    fileName = `${customerMeta.name}.pdf`;
  } else {
    // Generate a temporary quotation number for unsaved quotes
    const currentYear = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-4);
    fileName = `QT-${currentYear}-TEMP${timestamp}.pdf`;
  }

  doc.save(fileName);
  return doc;
};

export const printQuotationPDF = (
  quote: Quote | null,
  items: WindowItem[],
  discountValue: number,
  discountType: 'percent' | 'fixed',
  taxRate: number,
  currency: CurrencyCode,
  formatCurrency: (amount: number, currency: CurrencyCode) => string,
  customerMeta?: SavedQuoteMeta
) => {
  if (!quote) return;

  // Generate the PDF document
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper function to add text with word wrap
  const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize: number = 10, isBold: boolean = false) => {
    doc.setFontSize(fontSize);
    if (isBold) {
      doc.setFont(undefined, 'bold');
    } else {
      doc.setFont(undefined, 'normal');
    }
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, x, y);
    return y + (lines.length * 5);
  };

  // Get business settings from localStorage
  const businessSettingsStr = localStorage.getItem('curtainQuoteManager_businessSettings_v1');
  const businessSettings = businessSettingsStr ? JSON.parse(businessSettingsStr) : null;

  // Professional B&W Colors
  const black = { r: 0, g: 0, b: 0 };
  const darkGray = { r: 60, g: 60, b: 60 };
  const lightGray = { r: 240, g: 240, b: 240 };

  // Company Header Section
  if (businessSettings?.companyName) {
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(black.r, black.g, black.b);
    doc.text(businessSettings.companyName.toUpperCase(), margin, yPosition);
    yPosition += 6;
    
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(darkGray.r, darkGray.g, darkGray.b);
    
    const contactParts = [];
    if (businessSettings.companyPhone) contactParts.push(businessSettings.companyPhone);
    if (businessSettings.companyEmail) contactParts.push(businessSettings.companyEmail);
    if (contactParts.length > 0) {
      doc.text(contactParts.join(' | '), margin, yPosition);
      yPosition += 4;
    }
    if (businessSettings.companyAddress) {
      doc.text(businessSettings.companyAddress, margin, yPosition);
      yPosition += 4;
    }
    if (businessSettings.companyWebsite) {
      doc.text(businessSettings.companyWebsite, margin, yPosition);
      yPosition += 4;
    }
    
    doc.setDrawColor(black.r, black.g, black.b);
    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 6;
  } else {
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(black.r, black.g, black.b);
    doc.text('CURTAIN & BLIND QUOTATION', margin, yPosition);
    yPosition += 6;
    
    doc.setDrawColor(black.r, black.g, black.b);
    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 6;
  }

  doc.setTextColor(black.r, black.g, black.b);

  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.text('QUOTATION', margin, yPosition);
  
  if (customerMeta?.name) {
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text(customerMeta.name, pageWidth - margin, yPosition, { align: 'right' });
  }
  
  yPosition += 8;

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  const quoteDate = new Date().toLocaleDateString('en-GB');
  doc.text(`Date: ${quoteDate}`, margin, yPosition);
  
  if (businessSettings?.validityDays) {
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + businessSettings.validityDays);
    doc.text(`Valid Until: ${validUntil.toLocaleDateString('en-GB')}`, margin + 50, yPosition);
  }
  
  doc.text(`Currency: ${CURRENCIES[currency].name}`, pageWidth - margin, yPosition, { align: 'right' });
  yPosition += 10;

  // Customer details
  if (customerMeta && (customerMeta.customerName || customerMeta.customerPhone || customerMeta.customerEmail || customerMeta.customerAddress)) {
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(black.r, black.g, black.b);
    doc.text('CUSTOMER DETAILS', margin, yPosition);
    
    doc.setDrawColor(black.r, black.g, black.b);
    doc.setLineWidth(0.3);
    doc.line(margin, yPosition + 1, margin + 50, yPosition + 1);
    yPosition += 6;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    
    if (customerMeta.customerName) {
      doc.setFont(undefined, 'bold');
      doc.text('Name:', margin + 3, yPosition);
      doc.setFont(undefined, 'normal');
      doc.text(customerMeta.customerName, margin + 20, yPosition);
      yPosition += 5;
    }

    if (customerMeta.customerPhone) {
      doc.setFont(undefined, 'bold');
      doc.text('Phone:', margin + 3, yPosition);
      doc.setFont(undefined, 'normal');
      doc.text(customerMeta.customerPhone, margin + 20, yPosition);
      yPosition += 5;
    }

    if (customerMeta.customerEmail) {
      doc.setFont(undefined, 'bold');
      doc.text('Email:', margin + 3, yPosition);
      doc.setFont(undefined, 'normal');
      doc.text(customerMeta.customerEmail, margin + 20, yPosition);
      yPosition += 5;
    }

    if (customerMeta.customerAddress) {
      doc.setFont(undefined, 'bold');
      doc.text('Address:', margin + 3, yPosition);
      doc.setFont(undefined, 'normal');
      const addressLines = doc.splitTextToSize(customerMeta.customerAddress, contentWidth - 25);
      doc.text(addressLines, margin + 20, yPosition);
      yPosition += addressLines.length * 5;
    }

    yPosition += 3;
  }

  // Items section
  doc.setFont(undefined, 'bold');
  doc.setFontSize(11);
  doc.setTextColor(black.r, black.g, black.b);
  doc.text('QUOTED ITEMS', margin, yPosition);
  
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.3);
  doc.line(margin, yPosition + 1, margin + 38, yPosition + 1);
  yPosition += 7;

  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(black.r, black.g, black.b);
  doc.text('#', margin, yPosition);
  doc.text('ITEM DESCRIPTION', margin + 8, yPosition);
  doc.text('DIMENSIONS', margin + 70, yPosition);
  doc.text('QTY', margin + 110, yPosition);
  doc.text('AMOUNT', pageWidth - margin, yPosition, { align: 'right' });
  
  yPosition += 1;
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 5;

  // Helper function for print to generate detailed item description
  const getPrintItemDescription = (item: WindowItem): string => {
    const parts: string[] = [];
    const productName = item.product.charAt(0).toUpperCase() + item.product.slice(1);
    parts.push(productName);
    
    if (item.product === 'curtains') {
      if (item.header) {
        parts.push(`${item.header} Header`);
      }
      if (item.fabric) {
        parts.push(`${item.fabric} Fabric`);
      }
      if (item.hasLining) {
        parts.push('Standard Lining');
      }
      if (item.hasWaveTrack) {
        parts.push('Wave Track System');
      }
      if (item.hasWaveTape) {
        parts.push('Wave Tape');
      }
      if (item.hasSecondLayer && item.fabric2) {
        const secondHeader = item.header2 ? ` (${item.header2})` : '';
        parts.push(`${item.fabric2} Second Layer${secondHeader}`);
      }
      if (item.gathering && item.gathering > 1) {
        parts.push(`${item.gathering}x Fullness`);
      }
      
      // Additional features
      const features = [];
      if (item.hasValance) {
        features.push('Valance');
      }
      if (item.hasTiebacks) {
        features.push('Tiebacks');
      }
      if (item.hasMotor) {
        features.push('Motorized');
      }
      if (item.hasSheerLayer) {
        features.push('Sheer Layer');
      }
      if (item.hasBlackout) {
        features.push('Blackout');
      }
      if (item.hasFixing) {
        features.push('Professional Fixing');
      }
      
      if (features.length > 0) {
        parts.push(`Features: ${features.join(', ')}`);
      }
      
    } else if (item.product === 'blinds') {
      if (item.blindType) {
        parts.push(`${item.blindType.charAt(0).toUpperCase() + item.blindType.slice(1)} Blind`);
      }
      if (item.material) {
        parts.push(`${item.material} Material`);
      }
      if (item.blindType === 'Venetian' && item.slatSize) {
        parts.push(`${item.slatSize} Slats`);
      }
      if (item.controlType && item.controlType !== 'Standard Cord') {
        parts.push(`${item.controlType} Control`);
      }
      if (item.hasMotor) {
        parts.push('Motorized Operation');
      }
    }
    
    // Create more compact format
    if (parts.length > 0) {
      const mainFeatures = parts.slice(0, 3); // Product type, header, fabric
      const secondaryFeatures = parts.slice(3); // Lining, fullness, features
      
      let result = mainFeatures.join(' • ');
      if (secondaryFeatures.length > 0) {
        result += '\n' + secondaryFeatures.map(f => `  ${f}`).join(' • ');
      }
      
      return result;
    }
    
    return '';
  };

  doc.setFont(undefined, 'normal');
  doc.setFontSize(12);
  doc.setDrawColor(lightGray.r, lightGray.g, lightGray.b);
  doc.setLineWidth(0.1);
  
  items.forEach((item, index) => {
    const itemDesc = getPrintItemDescription(item);
    const descLines = doc.splitTextToSize(itemDesc, 80);
    const lineHeight = 6;
    const itemHeight = Math.max(descLines.length * lineHeight, 7);
    
    // Serial number
    doc.setFont(undefined, 'bold');
    doc.text((index + 1).toString(), margin + 2, yPosition + 3);
    doc.setFont(undefined, 'normal');
    
    doc.text(descLines, margin + 8, yPosition + 3);
    doc.text(`${item.width} × ${item.height} cm`, margin + 70, yPosition + 3);
    doc.text(item.quantity.toString(), margin + 113, yPosition + 3, { align: 'center' });
    doc.setFont(undefined, 'bold');
    doc.text(formatCurrency(item.result.subtotal, currency), pageWidth - margin, yPosition + 3, { align: 'right' });
    doc.setFont(undefined, 'normal');
    
    yPosition += itemHeight + 2;
    
    if (index < items.length - 1) {
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 1;
    }
  });

  yPosition += 3;
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 6;

  // Summary
  const summaryBoxWidth = 85;
  const summaryBoxX = pageWidth - margin - summaryBoxWidth;
  
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(black.r, black.g, black.b);

  const summaryData = [
    { label: 'Gross Total', value: formatCurrency(quote.grossTotal, currency) },
  ];

  if (quote.volumeDiscountAmount > 0) {
    summaryData.push({
      label: `Volume Discount (${quote.volumeDiscountPercent}%)`,
      value: `-${formatCurrency(quote.volumeDiscountAmount, currency)}`,
    });
  }

  summaryData.push({ label: 'Subtotal', value: formatCurrency(quote.subtotal, currency) });

  if (discountValue > 0) {
    const discountLabel = discountType === 'percent'
      ? `Manual Discount (${discountValue}%)`
      : `Manual Discount (${CURRENCIES[currency].symbol})`;
    summaryData.push({
      label: discountLabel,
      value: `-${formatCurrency(quote.manualDiscountAmount, currency)}`,
    });
  }

  if (taxRate > 0) {
    summaryData.push({
      label: `VAT / Tax (${taxRate}%)`,
      value: formatCurrency(quote.taxAmount, currency),
    });
  }

  summaryData.forEach((item) => {
    doc.text(item.label, summaryBoxX, yPosition);
    doc.text(item.value, pageWidth - margin, yPosition, { align: 'right' });
    yPosition += 5;
  });

  yPosition += 2;
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.5);
  doc.line(summaryBoxX, yPosition, pageWidth - margin, yPosition);
  yPosition += 6;

  doc.setFont(undefined, 'bold');
  doc.setFontSize(13);
  doc.text('TOTAL:', summaryBoxX, yPosition);
  doc.setFontSize(14);
  doc.text(formatCurrency(quote.total, currency), pageWidth - margin, yPosition, { align: 'right' });
  
  yPosition += 2;
  doc.setLineWidth(1);
  doc.line(summaryBoxX, yPosition, pageWidth - margin, yPosition);
  doc.line(summaryBoxX, yPosition + 0.5, pageWidth - margin, yPosition + 0.5);
  yPosition += 10;

  // Payment Terms
  if (businessSettings?.paymentTerms && yPosition < pageHeight - 50) {
    doc.setFont(undefined, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(black.r, black.g, black.b);
    doc.text('PAYMENT TERMS', margin, yPosition);
    yPosition += 5;
    
    doc.setFont(undefined, 'normal');
    doc.setFontSize(11);
    yPosition = addWrappedText(businessSettings.paymentTerms, margin, yPosition, contentWidth, 11);
    yPosition += 5;
  }

  // Terms and Conditions
  if (businessSettings?.termsAndConditions && yPosition < pageHeight - 35) {
    doc.setFont(undefined, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(black.r, black.g, black.b);
    doc.text('TERMS & CONDITIONS', margin, yPosition);
    yPosition += 5;
    
    doc.setFont(undefined, 'normal');
    doc.setFontSize(11);
    yPosition = addWrappedText(businessSettings.termsAndConditions, margin, yPosition, contentWidth, 11);
  }

  // Footer
  doc.setDrawColor(black.r, black.g, black.b);
  doc.setLineWidth(0.5);
  doc.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20);
  
  doc.setFont(undefined, 'normal');
  doc.setFontSize(7);
  doc.setTextColor(darkGray.r, darkGray.g, darkGray.b);
  const footerText = `Generated on ${new Date().toLocaleDateString('en-GB')} at ${new Date().toLocaleTimeString()}`;
  doc.text(footerText, margin, pageHeight - 12);
  doc.text('Thank you for your business', pageWidth - margin, pageHeight - 12, { align: 'right' });

  // Open print dialog
  doc.autoPrint();
  window.open(doc.output('bloburl'), '_blank');
};
