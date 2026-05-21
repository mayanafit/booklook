interface RatingStarsProps {
    rating?: number | null
    count?: number | null
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const RatingStars = ({ rating = 0, count }: RatingStarsProps) => {
    const roundedRating = Math.round((rating ?? 0) * 2) / 2

    return (
        <div className="rating-block">
            <div className="rating-stars">
                {[0, 1, 2, 3, 4].map((index) => {
                    const fill = clamp(roundedRating - index, 0, 1)
                    return (
                        <span key={index} className="rating-star">
                            <span className="rating-star-base">★</span>
                            <span className="rating-star-fill" style={{ width: `${fill * 100}%` }}>
                                ★
                            </span>
                        </span>
                    )
                })}
            </div>
            <span className="rating-text">
                {rating ? rating.toFixed(1) : 'No rating'}
                {count ? ` (${count})` : ''}
            </span>
        </div>
    )
}

export default RatingStars
