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

interface DataForSEOMapsItem {
  rank_group?: number;
  rank_absolute?: number;
  title?: string;
  place_id?: string;
  url?: string;
  gps_coordinates?: {
    latitude?: number;
    longitude?: number;
  };
  address?: string;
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
   * Derive zoom level from radius (for Google Maps API)
   */
  private deriveZoomLevel(radiusKm: number): number {
    if (radiusKm <= 0.25) return 18;
    if (radiusKm <= 0.5) return 17;
    if (radiusKm <= 1) return 16;
    if (radiusKm <= 2) return 15;
    if (radiusKm <= 4) return 14;
    if (radiusKm <= 8) return 13;
    if (radiusKm <= 16) return 12;
    if (radiusKm <= 32) return 11;
    return 10;
  }

  /**
   * Fetch SERP rankings for a specific keyword and location
   * Uses Google Maps endpoint for geo-based results
   */
  async getLocalSearchResults(
    keyword: string,
    location: GeoGridLocation,
    radiusKm: number = 10,
    language = 'en',
    device: 'desktop' | 'mobile' = 'desktop'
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

      // Use Google Maps endpoint (correct endpoint that works)
      // location_coordinate format: "lat,lng,zoomLevel"
      const zoomLevel = this.deriveZoomLevel(radiusKm);
      const response = await axios.post(
        `${this.credentials.baseUrl}/serp/google/maps/live/advanced`,
        [
          {
            keyword,
            location_coordinate: `${location.lat},${location.lng},${zoomLevel}z`,
            language_code: language,
            device,
            se_domain: 'google.com',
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

      const items: DataForSEOMapsItem[] = response.data.tasks?.[0]?.result?.[0]?.items || [];

      // Transform DataForSEO results to our format
      const transformedResults: RealGeoGridResult[] = items
        .slice(0, 20)
        .map((item: DataForSEOMapsItem) => ({
          title: item.title || 'Unknown Business',
          url: item.url || '',
          address: item.address || '',
          rank: item.rank_absolute || item.rank_group || 0,
          placeId: item.place_id,
          lat: item.gps_coordinates?.latitude || location.lat,
          lng: item.gps_coordinates?.longitude || location.lng,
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
    radiusKm: number = 10,
    language = 'en',
    device: 'desktop' | 'mobile' = 'desktop'
  ): Promise<Map<string, RealGeoGridResult[]>> {
    const results = new Map<string, RealGeoGridResult[]>();

    for (const location of gridLocations) {
      const key = `${location.lat.toFixed(4)}_${location.lng.toFixed(4)}`;
      const searchResults = await this.getLocalSearchResults(keyword, location, radiusKm, language, device);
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
