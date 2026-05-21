const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

export interface WishlistItem {
    visitorId: string
    bookId: string
    title: string
    authors: string[]
    imageUrl?: string
    description?: string
}

export interface WishlistResponse {
    visitorId: string
    items: WishlistItem[]
}

export const addWishlistItem = async (item: WishlistItem): Promise<boolean> => {
    const response = await fetch(`${API_URL}/wishlist`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(item),
    })

    return response.ok || response.status === 409
}

export const getWishlist = async (visitorId: string): Promise<WishlistItem[]> => {
    const response = await fetch(`${API_URL}/wishlist/${visitorId}`)
    if (!response.ok) {
        throw new Error('Failed to load wishlist')
    }

    const data: WishlistResponse = await response.json()
    return data.items
}

export const removeWishlistItem = async (visitorId: string, bookId: string): Promise<boolean> => {
    const response = await fetch(`${API_URL}/wishlist/${visitorId}/${bookId}`, {
        method: 'DELETE',
    })

    return response.ok
}
