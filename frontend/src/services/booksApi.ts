const API_KEY = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;
const BASE_URL = 'https://www.googleapis.com/books/v1';

export interface Book {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    description?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    publishedDate?: string;
    publisher?: string;
    pageCount?: number;
    categories?: string[];
    averageRating?: number;
    ratingsCount?: number;
  };
}

export interface BooksApiResponse {
  items: Book[];
  totalItems: number;
}

export const searchBooks = async (query: string, maxResults: number = 10): Promise<BooksApiResponse | null> => {
  try {
    const params = new URLSearchParams({
      q: query,
      key: API_KEY,
      maxResults: maxResults.toString(),
    });

    const response = await fetch(`${BASE_URL}/volumes?${params}`);

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data: BooksApiResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching books:', error);
    return null;
  }
};

export const getBookById = async (bookId: string): Promise<Book | null> => {
  try {
    const response = await fetch(`${BASE_URL}/volumes/${bookId}?key=${API_KEY}`);

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data: Book = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching book details:', error);
    return null;
  }
};
