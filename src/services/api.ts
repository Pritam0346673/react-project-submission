import axios from 'axios';

export interface Artwork {
    id: number;
    title: string;
    place_of_origin: string;
    artist_display: string;
    inscriptions: string | null;
    date_start: number;
    date_end: number;
}

export interface PaginationData {
    total: number;
    limit: number;
    offset: number;
    total_pages: number;
    current_page: number;
}

export interface ArtworkResponse {
    pagination: PaginationData;
    data: Artwork[];
}

const BASE_URL = 'https://api.artic.edu/api/v1/artworks';

export const fetchArtworks = async (page: number, limit: number = 12): Promise<ArtworkResponse> => {
    try {
        const response = await axios.get(BASE_URL, {
            params: {
                page,
                limit,
                fields: 'id,title,place_of_origin,artist_display,inscriptions,date_start,date_end' // selective fields
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching artworks:", error);
        throw error;
    }
};
