export interface BusinessSearchResult {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phoneNumber?: string;
  websiteUrl?: string;
  latitude?: number;
  longitude?: number;
  // GMB Optimization fields
  rating?: number;
  reviewCount?: number;
  businessType?: string;
  photoCount?: number;
  openingHours?: Array<{
    day: string;
    open: string;
    close: string;
  }>;
  currentlyOpen?: boolean;
}

/**
 * Search for businesses using Google Places API (New) text search
 * Requires GOOGLE_PLACES_API_KEY to be set in environment
 */
export const searchBusinessesViaPlacesAPI = async (
  businessName: string,
  location = "Australia"
): Promise<BusinessSearchResult[]> => {
  try {
    // Get API key from environment
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;

    if (!apiKey) {
      console.warn("GOOGLE_PLACES_API_KEY not configured, returning empty results");
      return [];
    }

    const textQuery = `${businessName} ${location}`;

    // Use Google Places API (New) text search endpoint
    const url = "https://places.googleapis.com/v1/places:searchText";

    console.log(`[GooglePlacesAPI] Searching for: "${textQuery}"`);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.addressComponents,places.location,places.internationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount,places.types,places.photos,places.regularOpeningHours",
      },
      body: JSON.stringify({
        textQuery: textQuery,
        maxResultCount: 10,
      }),
    });

    if (!response.ok) {
      const errorData = (await response.json()) as Record<string, unknown>;
      throw new Error(`Places API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = (await response.json()) as Record<string, unknown>;

    if (!data.places || !Array.isArray(data.places)) {
      console.log(`[GooglePlacesAPI] No results found for: "${textQuery}"`);
      return [];
    }

    console.log(`[GooglePlacesAPI] Found ${data.places.length} results`);

    return data.places.map((place: any) => {
      // Extract city and state from address components
      const addressComponents = place.addressComponents || [];
      const city = addressComponents.find((c: any) => c.types?.includes("locality"))?.longText || "";
      const state = addressComponents.find((c: any) => c.types?.includes("administrative_area_level_1"))?.longText || "";
      const country = addressComponents.find((c: any) => c.types?.includes("country"))?.longText || "";
      const postalCode = addressComponents.find((c: any) => c.types?.includes("postal_code"))?.longText || "";

      // Extract business type from types array
      const businessType = place.types?.[0] || "";

      return {
        id: place.id || place.name || "",
        name: place.displayName?.text || "",
        address: place.formattedAddress || "",
        city,
        state,
        country,
        postalCode,
        phoneNumber: place.internationalPhoneNumber,
        websiteUrl: place.websiteUri,
        latitude: place.location?.latitude,
        longitude: place.location?.longitude,
        // GMB fields
        rating: place.rating,
        reviewCount: place.userRatingCount,
        businessType,
        photoCount: place.photos?.length || 0,
        currentlyOpen: place.regularOpeningHours?.openNow,
      };
    });
  } catch (error) {
    console.error("Error searching via Places API:", error);
    throw error;
  }
};

/**
 * Search for businesses by name - alias for searchBusinessesViaPlacesAPI
 */
export const searchBusinessesByName = async (
  businessName: string,
  location = "Australia"
): Promise<BusinessSearchResult[]> => {
  return searchBusinessesViaPlacesAPI(businessName, location);
};
