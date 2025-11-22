import { CURRENCIES, CurrencyCode } from '../types';

export const formatCurrency = (amount: number, currencyCode: CurrencyCode): string => {
  const currency = CURRENCIES[currencyCode];
  
  if (currencyCode === 'BHD') {
    // BHD format: amount BHD
    return `${amount.toFixed(3)} ${currency.symbol}`;
  } else {
    // USD format: $amount
    return `${currency.symbol}${amount.toFixed(2)}`;
  }
};

export const getCurrencyLabel = (currencyCode: CurrencyCode): string => {
  return CURRENCIES[currencyCode].name;
};
