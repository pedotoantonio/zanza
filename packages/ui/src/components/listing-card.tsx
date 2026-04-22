import { MapPin, Eye, Users } from 'lucide-react';
import { cn } from '../utils/cn';
import { Card, CardContent, CardFooter, CardHeader } from './card';
import { Badge } from './badge';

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

const statusLabels: Record<ListingCardProps['status'], string> = {
  DRAFT: 'Bozza',
  PENDING_REVIEW: 'In revisione',
  PUBLISHED: 'Pubblicato',
  SUSPENDED: 'Sospeso',
  EXPIRED: 'Scaduto',
  SOLD: 'Venduto',
};

const statusVariants: Record<ListingCardProps['status'], 'draft' | 'pending' | 'active' | 'rejected' | 'completed'> = {
  DRAFT: 'draft',
  PENDING_REVIEW: 'pending',
  PUBLISHED: 'active',
  SUSPENDED: 'rejected',
  EXPIRED: 'rejected',
  SOLD: 'completed',
};

const priceModeLabels: Record<ListingCardProps['priceMode'], string> = {
  FIXED: 'Prezzo fisso',
  NEGOTIABLE: 'Trattabile',
  AUCTION: 'Asta',
};

function formatPrice(price: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

export function ListingCard({
  title,
  description,
  price,
  currency = 'EUR',
  priceMode,
  status,
  viewCount = 0,
  interestCount = 0,
  location,
  imageUrl,
  vertical,
  className,
  onClick,
}: ListingCardProps) {
  return (
    <Card
      className={cn(
        'group cursor-pointer overflow-hidden transition-shadow hover:shadow-card-hover',
        onClick && 'hover:ring-2 hover:ring-primary/20',
        className,
      )}
      onClick={onClick}
    >
      {/* Image */}
      {imageUrl && (
        <div className="relative h-48 overflow-hidden bg-muted">
          <img src={imageUrl} alt={title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
          <div className="absolute right-2 top-2">
            <Badge variant={statusVariants[status]}>{statusLabels[status]}</Badge>
          </div>
        </div>
      )}

      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-lg font-semibold leading-tight">{title}</h3>
          {!imageUrl && <Badge variant={statusVariants[status]}>{statusLabels[status]}</Badge>}
        </div>
        {vertical && <span className="text-xs text-muted-foreground">{vertical}</span>}
      </CardHeader>

      <CardContent className="pb-2">
        {description && <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{description}</p>}

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-primary">{formatPrice(price, currency)}</span>
          <span className="text-xs text-muted-foreground">{priceModeLabels[priceMode]}</span>
        </div>

        {/* Location */}
        {location && (
          <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span>{location}</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="border-t pt-3">
        <div className="flex w-full items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            <span>{viewCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{interestCount} interessati</span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
