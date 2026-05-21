import { useEffect, useState } from 'react'
import './App.css'
import { searchBooks, type Book, type BooksApiResponse } from './services/booksApi'
import {
  addWishlistItem,
  getWishlist,
  removeWishlistItem,
  type WishlistItem,
} from './services/wishlistApi'
import RatingStars from './components/RatingStars'
import useVisitorId from './hooks/useVisitorId'

function App() {
  const visitorId = useVisitorId()
  const [view, setView] = useState<'search' | 'wishlist'>('search')
  const [searchQuery, setSearchQuery] = useState('')
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [wishlistSaved, setWishlistSaved] = useState<Record<string, boolean>>({})
  const [notification, setNotification] = useState<string | null>(null)
  const [wishlistLoading, setWishlistLoading] = useState<string | null>(null)
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([])
  const [wishlistError, setWishlistError] = useState('')
  const [wishlistBusyId, setWishlistBusyId] = useState<string | null>(null)
  const [loadingWishlist, setLoadingWishlist] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('Please enter a search query')
      return
    }

    setLoading(true)
    setError('')
    setBooks([])

    const result: BooksApiResponse | null = await searchBooks(searchQuery)

    if (result && result.items) {
      setBooks(result.items)
    } else {
      setError('No books found. Please try another search.')
    }

    setLoading(false)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const fetchWishlist = async () => {
    if (!visitorId) {
      return
    }

    setLoadingWishlist(true)
    setWishlistError('')

    try {
      const items = await getWishlist(visitorId)
      setWishlistItems(items)
      setWishlistSaved(
        items.reduce((acc, item) => {
          acc[item.bookId] = true
          return acc
        }, {} as Record<string, boolean>)
      )
    } catch (err) {
      setWishlistError('Could not load wishlist. Please try again.')
    }

    setLoadingWishlist(false)
  }

  useEffect(() => {
    if (view === 'wishlist' && visitorId) {
      fetchWishlist()
    }
  }, [view, visitorId])

  useEffect(() => {
    if (!visitorId) {
      return
    }

    fetchWishlist()
  }, [visitorId])

  useEffect(() => {
    if (!notification) {
      return
    }

    const timer = window.setTimeout(() => setNotification(null), 2400)
    return () => window.clearTimeout(timer)
  }, [notification])

  const handleAddToWishlist = async (book: Book) => {
    if (!visitorId) {
      setError('Unable to store wishlist for this visitor yet.')
      return
    }

    setWishlistLoading(book.id)
    const item: WishlistItem = {
      visitorId,
      bookId: book.id,
      title: book.volumeInfo.title,
      authors: book.volumeInfo.authors ?? [],
      imageUrl: book.volumeInfo.imageLinks?.thumbnail,
      description: book.volumeInfo.description,
    }

    const saved = await addWishlistItem(item)
    setWishlistLoading(null)

    if (saved) {
      setWishlistSaved((prev) => ({
        ...prev,
        [book.id]: true,
      }))
      setNotification('Saved to wishlist')
    } else {
      setWishlistError('Could not save this book. Please try again.')
    }
  }

  const handleRemoveFromWishlist = async (bookId: string) => {
    if (!visitorId) {
      setWishlistError('Visitor ID is not ready yet.')
      return
    }

    setWishlistBusyId(bookId)
    const removed = await removeWishlistItem(visitorId, bookId)
    setWishlistBusyId(null)

    if (removed) {
      setWishlistItems((current) => current.filter((item) => item.bookId !== bookId))
      setWishlistSaved((current) => {
        const next = { ...current }
        delete next[bookId]
        return next
      })
    } else {
      setWishlistError('Unable to remove that item. Please try again.')
    }
  }

  return (
    <div className='flex-container-column'>
      <div className='flex-container-column'>
        <div>
          <h1 className="title is-1">Book Look!</h1>
          <p className="subtitle">Find your next read</p>
          {!visitorId && <p className="subtitle is-6">Initializing wishlist identity...</p>}
        </div>
        <div className='flex-container-row'>
          <button
            className={`button ${view === 'search' ? 'is-primary' : ''}`}
            onClick={() => setView('search')}
          >
            Search
          </button>
          <button
            className={`button ${view === 'wishlist' ? 'is-primary' : ''}`}
            onClick={() => setView('wishlist')}
          >
            Wishlist
          </button>
        </div>
      </div>
      {notification && <div className="toast">{notification}</div>}

      {view === 'search' ? (
        <div className='flex-container-column'>
          <div className='flex-container-row'>
            <input
              className="input is-hovered"
              type="text"
              placeholder="Search for a book..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button
              className="button is-primary"
              onClick={handleSearch}
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {error && <p className="has-text-danger">{error}</p>}

          {books.length > 0 && (
            <div>
              <p className="subtitle">Found {books.length} books</p>
              <div className="books-list">
                {books.map((book) => (
                  <div key={book.id} className="book-card">
                    {book.volumeInfo.imageLinks?.thumbnail && (
                      <img
                        src={book.volumeInfo.imageLinks.thumbnail}
                        alt={book.volumeInfo.title}
                        className="book-image"
                      />
                    )}
                    <div className="book-details">
                      <button
                        className={`wishlist-icon ${wishlistSaved[book.id] ? 'saved' : ''}`}
                        title="Add to wishlist"
                        aria-label="Add to wishlist"
                        onClick={() => handleAddToWishlist(book)}
                        disabled={!visitorId || wishlistLoading === book.id}
                      >
                        <span aria-hidden="true">♡</span>
                      </button>
                      <h3 className="title is-5">{book.volumeInfo.title}</h3>
                      {book.volumeInfo.authors && (
                        <p className="subtitle is-6">by {book.volumeInfo.authors.join(', ')}</p>
                      )}
                      <RatingStars
                        rating={book.volumeInfo.averageRating}
                        count={book.volumeInfo.ratingsCount}
                      />
                      {book.volumeInfo.description && (
                        <p className="book-description">{book.volumeInfo.description.substring(0, 150)}...</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className='flex-container-row'>
            <p className="subtitle">Your Wishlist</p>
            {loadingWishlist && <span>Loading wishlist…</span>}
          </div>
          {wishlistError && <p className="has-text-danger">{wishlistError}</p>}
          {!loadingWishlist && wishlistItems.length === 0 && (
            <p>No wishlist items yet. Add a book from the Search page.</p>
          )}
          <div className="books-list">
            {wishlistItems.map((item) => (
              <div key={item.bookId} className="book-card">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="book-image"
                  />
                )}
                <div className="book-details">
                  <h3 className="title is-5">{item.title}</h3>
                  {item.authors.length > 0 && (
                    <p className="subtitle is-6">by {item.authors.join(', ')}</p>
                  )}
                  <RatingStars rating={null} />
                  {item.description && (
                    <p className="book-description">{item.description.substring(0, 150)}...</p>
                  )}
                  <button
                    className="button is-secondary"
                    onClick={() => handleRemoveFromWishlist(item.bookId)}
                    disabled={!visitorId || wishlistBusyId === item.bookId}
                  >
                    {wishlistBusyId === item.bookId ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
