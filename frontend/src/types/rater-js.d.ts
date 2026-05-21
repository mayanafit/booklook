declare module 'rater-js' {
    export interface RaterOptions {
        element: HTMLElement
        max?: number
        rating?: number
        readOnly?: boolean
        starSize?: number
        step?: number
        showToolTip?: boolean
        rateCallback?: (event: { rating: number; target: HTMLInputElement }) => void
    }

    export default class Rater {
        constructor(options: RaterOptions)
        setRating(value: number): void
    }
}
