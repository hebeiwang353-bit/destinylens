import { MAPBOX_ACCESS_TOKEN } from '@env';

export interface GeoResult {
  lng: number;
  lat: number;
  name: string;
}

/**
 * Calculate Equation of Time (EoT) in minutes
 * Formula approximation: E = 9.87 sin(2B) - 7.53 cos(B) - 1.5 sin(B)
 * where B = 360(N - 81) / 365
 */
const getEquationOfTime = (date: Date): number => {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const diff = date.getTime() - startOfYear.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay) + 1;

  const B = (360 * (dayOfYear - 81)) / 365;
  const B_rad = (B * Math.PI) / 180;

  return 9.87 * Math.sin(2 * B_rad) - 7.53 * Math.cos(B_rad) - 1.5 * Math.sin(B_rad);
};

export const LocationService = {
  /**
   * Get city coordinates using Mapbox
   * @param country Country name
   * @param province Province/State name
   * @param city City name
   */
  getCityCoordinates: async (
    country: string,
    province: string,
    city: string
  ): Promise<GeoResult | null> => {
    // 1. Construct query
    const query = `${country} ${province} ${city}`.trim();
    
    if (!query) return null;

    // 2. Build URL
    const endpoint = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json`;
    const params = new URLSearchParams({
      access_token: MAPBOX_ACCESS_TOKEN,
      language: 'zh', // Force Chinese results
      types: 'place,district,locality', // Limit to city/district level
      limit: '1'
    });

    try {
      const response = await fetch(`${endpoint}?${params.toString()}`);
      
      if (!response.ok) {
        console.error('Mapbox API Error:', response.statusText);
        return null;
      }

      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const [lng, lat] = feature.center; // Mapbox returns [lng, lat]
        
        console.log(`✅ Location found: ${feature.place_name_zh || feature.text}`);
        
        return {
          lng: lng,
          lat: lat,
          name: feature.text // Return standard name
        };
      } else {
        console.warn('⚠️ Location not found');
        return null;
      }
    } catch (error) {
      console.error('❌ Network error:', error);
      return null;
    }
  },

  /**
   * Calculate True Solar Time
   * @param date Standard local time
   * @param longitude Location longitude (degrees)
   * @param timezoneOffset Timezone offset in hours (e.g., +8 for China). If not provided, inferred from date (but be careful with system timezone).
   *                       For China, typically +8.
   * @returns Date object representing True Solar Time
   */
  getTrueSolarTime: (date: Date, longitude: number, timezoneOffset: number = 8): Date => {
    // 1. Calculate Equation of Time (minutes)
    const eot = getEquationOfTime(date);
    
    // 2. Calculate Longitude Correction (4 minutes per degree difference)
    // Standard meridian for UTC+8 is 120 degrees East.
    // Difference = Local Longitude - Standard Meridian
    const standardMeridian = timezoneOffset * 15;
    const longitudeDiff = longitude - standardMeridian;
    const longitudeCorrection = longitudeDiff * 4; // minutes

    // 3. Total Correction
    const totalCorrectionMinutes = eot + longitudeCorrection;

    // 4. Apply correction
    const trueSolarTime = new Date(date.getTime() + totalCorrectionMinutes * 60 * 1000);
    
    return trueSolarTime;
  }
};
