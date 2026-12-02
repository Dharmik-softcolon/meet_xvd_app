import axios from 'axios';

// Frankfurter API - Free, no API key needed
const CURRENCY_API_BASE = 'https://api.frankfurter.app';

// Fixed rate: 1 USD = 100 RBX
export const RBX_TO_USD_RATE = 0.01; // 1 RBX = \$0.01

// Fallback rates (used if API fails)
const FALLBACK_RATES: Record<string, number> = {
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.12,
  JPY: 149.5,
  CAD: 1.36,
  AUD: 1.53,
  AED: 3.67,
  SGD: 1.34,
  CHF: 0.88,
  CNY: 7.24,
};

export interface CurrencyRates {
  base: string;
  date: string;
  rates: Record<string, number>;
}

export interface FetchRatesResult {
  success: boolean;
  rates: Record<string, number>;
  lastUpdated: string;
  isLive: boolean;
  error?: string;
}

/**
 * Fetch live currency rates from Frankfurter API
 * Base currency: USD
 */
export const fetchCurrencyRates = async (): Promise<FetchRatesResult> => {
  try {
    const response = await axios.get<CurrencyRates>(
      `${CURRENCY_API_BASE}/latest?from=USD`,
      { timeout: 10000 },
    );

    if (response.data && response.data.rates) {
      return {
        success: true,
        rates: response.data.rates,
        lastUpdated: new Date().toISOString(),
        isLive: true,
      };
    }

    throw new Error('Invalid response format');
  } catch (error: any) {
    console.warn(
      '[CurrencyService] Failed to fetch live rates:',
      error.message,
    );

    // Return fallback rates
    return {
      success: false,
      rates: FALLBACK_RATES,
      lastUpdated: new Date().toISOString(),
      isLive: false,
      error: error.message || 'Failed to fetch rates',
    };
  }
};

/**
 * Convert RBX to USD (fixed rate)
 */
export const rbxToUsd = (rbxAmount: number): number => {
  return rbxAmount * RBX_TO_USD_RATE;
};

/**
 * Convert USD to target currency
 */
export const usdToCurrency = (usdAmount: number, rate: number): number => {
  return usdAmount * rate;
};

/**
 * Convert RBX directly to target currency
 */
export const rbxToCurrency = (
  rbxAmount: number,
  usdToTargetRate: number,
): number => {
  const usdAmount = rbxToUsd(rbxAmount);
  return usdToCurrency(usdAmount, usdToTargetRate);
};

/**
 * Get rate from RBX to target currency
 * Formula: RBX → USD → Target
 */
export const getRbxToTargetRate = (usdToTargetRate: number): number => {
  // 1 RBX = 0.01 USD
  // 1 RBX = 0.01 * usdToTargetRate in target currency
  return RBX_TO_USD_RATE * usdToTargetRate;
};
