export interface ListingCardProps {
    id: string;
    title: string;
    description?: string;
    price: number;
    currency?: string;
    priceMode: 'FIXED' | 'NEGOTIABLE' | 'AUCTION';
    status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'SUSPENDED' | 'EXPIRED' | 'SOLD';
    viewCount?: number;
    interestCount?: number;
    location?: string;
    imageUrl?: string;
    vertical?: string;
    className?: string;
    onClick?: () => void;
}
export declare function ListingCard({ title, description, price, currency, priceMode, status, viewCount, interestCount, location, imageUrl, vertical, className, onClick, }: ListingCardProps): import("react").JSX.Element;
//# sourceMappingURL=listing-card.d.ts.map