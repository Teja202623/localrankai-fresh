import axios from 'axios';

interface DataForSEOCredentials {
  login: string;
  password: string;
  baseUrl: string;
}

interface SerpResult {
  title: string;
  url: string;
  position: number;
  type: string;
}

interface GeoGridLocation {
  lat: number;
  lng: number;
}

export interface RealGeoGridResult {
  title: string;
  url: string;
  address?: string;
  rank: number;
  placeId?: string;
  lat: number;
  lng: number;
}

/**
 * DataForSEO Service
 * Handles all DataForSEO API interactions for SERP rankings
 */
export class DataForSEOService {
  private credentials: DataForSEOCredentials;
  private cache: Map<string, { data: RealGeoGridResult[]; timestamp: number }> = new Map();
  private cacheExpiry = 3600000; // 1 hour in milliseconds

  constructor(
    login: string,
    password: string,
    baseUrl: string = 'https://api.dataforseo.com/v3'
  ) {
    this.credentials = { login, password, baseUrl };
  }

  /**
   * Get basic auth header for DataForSEO API
   */
  private getAuthHeader(): string {
    const credentials = `${this.credentials.login}:${this.credentials.password}`;
    return `Basic ${Buffer.from(credentials).toString('base64')}`;
  }

  /**
   * Get cache key for a specific search
   */
  private getCacheKey(keyword: string, location: GeoGridLocation): string {
    return `${keyword}_${location.lat.toFixed(4)}_${location.lng.toFixed(4)}`;
  }

  /**
   * Check if cached data is still valid
   */
  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.cacheExpiry;
  }

  /**
   * Fetch SERP rankings for a specific keyword and location
   * Uses Google Local Pack data if available
   */
  async getLocalSearchResults(
    keyword: string,
    location: GeoGridLocation,
    language = 'en',
    country = 'AU'
  ): Promise<RealGeoGridResult[]> {
    const cacheKey = this.getCacheKey(keyword, location);

    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && this.isCacheValid(cached.timestamp)) {
      console.log(`[DataForSEO] Returning cached results for ${keyword} at ${location.lat}, ${location.lng}`);
      return cached.data;
    }

    try {
      console.log(`[DataForSEO] Fetching real results for "${keyword}" at ${location.lat}, ${location.lng}`);

      // Use Google Local Pack endpoint
      // DataForSEO API v3 requires an array of tasks
      const response = await axios.post(
        `${this.credentials.baseUrl}/serp/google/local_pack`,
        [
          {
            keyword,
            location_coordinate: `${location.lat},${location.lng}`,
            language_name: language,
            country_code: country,
            depth: 20, // Get top 20 results
          }
        ],
        {
          auth: {
            username: this.credentials.login,
            password: this.credentials.password,
          },
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.data || response.data.status_code !== 20000) {
        console.warn(`[DataForSEO] API returned status: ${response.data?.status_code}`, response.data?.status_message);
        return this.getFallbackResults(keyword);
      }

      const results = response.data.tasks?.[0]?.result?.[0] || {};
      const localPackData = results.local_pack || [];

      // Transform DataForSEO results to our format
      const transformedResults: RealGeoGridResult[] = localPackData
        .slice(0, 20)
        .map((item: any, index: number) => ({
          title: item.title || 'Unknown Business',
          url: item.url || '',
          address: item.address || '',
          rank: index + 1,
          placeId: item.review_count ? `local_${item.review_count}` : undefined,
          lat: parseFloat(item.latitude) || location.lat,
          lng: parseFloat(item.longitude) || location.lng,
        }));

      // Cache the results
      this.cache.set(cacheKey, {
        data: transformedResults,
        timestamp: Date.now(),
      });

      return transformedResults;
    } catch (error) {
      console.error(`[DataForSEO] Error fetching results:`, error);
      // Return fallback mock data on error
      return this.getFallbackResults(keyword);
    }
  }

  /**
   * Fallback mock data when API fails
   */
  private getFallbackResults(keyword: string): RealGeoGridResult[] {
    console.log(`[DataForSEO] Using fallback mock data for "${keyword}"`);
    return [
      {
        title: 'Local Business 1',
        url: 'https://example1.com',
        address: '123 Main St',
        rank: 1,
        lat: -37.905,
        lng: 144.661,
      },
      {
        title: 'Local Business 2',
        url: 'https://example2.com',
        address: '456 High St',
        rank: 2,
        lat: -37.906,
        lng: 144.662,
      },
      {
        title: 'Local Business 3',
        url: 'https://example3.com',
        address: '789 Market St',
        rank: 3,
        lat: -37.904,
        lng: 144.660,
      },
    ];
  }

  /**
   * Fetch SERP rankings for multiple locations (grid cells)
   * Returns aggregated results for a grid
   */
  async getGridSearchResults(
    keyword: string,
    gridLocations: GeoGridLocation[],
    language = 'en',
    country = 'AU'
  ): Promise<Map<string, RealGeoGridResult[]>> {
    const results = new Map<string, RealGeoGridResult[]>();

    for (const location of gridLocations) {
      const key = `${location.lat.toFixed(4)}_${location.lng.toFixed(4)}`;
      const searchResults = await this.getLocalSearchResults(keyword, location, language, country);
      results.set(key, searchResults);

      // Add small delay to avoid rate limiting
      await this.delay(100);
    }

    return results;
  }

  /**
   * Utility function to add delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
    console.log('[DataForSEO] Cache cleared');
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys()),
    };
  }
}

// Initialize and export singleton instance
let dataseoInstance: DataForSEOService | null = null;

export function initDataForSEOService(): DataForSEOService {
  if (!dataseoInstance) {
    const login = process.env.DATAFORSEO_LOGIN || '';
    const password = process.env.DATAFORSEO_PASSWORD || '';
    const baseUrl = process.env.DATAFORSEO_BASE_URL || 'https://api.dataforseo.com/v3';

    if (!login || !password) {
      throw new Error('DataForSEO credentials not configured in environment variables');
    }

    dataseoInstance = new DataForSEOService(login, password, baseUrl);
  }
  return dataseoInstance;
}

export function getDataForSEOService(): DataForSEOService {
  if (!dataseoInstance) {
    throw new Error('DataForSEO service not initialized. Call initDataForSEOService() first.');
  }
  return dataseoInstance;
}
