"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListingCard = ListingCard;
const lucide_react_1 = require("lucide-react");
const cn_1 = require("../utils/cn");
const card_1 = require("./card");
const badge_1 = require("./badge");
const statusLabels = {
    DRAFT: 'Bozza',
    PENDING_REVIEW: 'In revisione',
    PUBLISHED: 'Pubblicato',
    SUSPENDED: 'Sospeso',
    EXPIRED: 'Scaduto',
    SOLD: 'Venduto',
};
const statusVariants = {
    DRAFT: 'draft',
    PENDING_REVIEW: 'pending',
    PUBLISHED: 'active',
    SUSPENDED: 'rejected',
    EXPIRED: 'rejected',
    SOLD: 'completed',
};
const priceModeLabels = {
    FIXED: 'Prezzo fisso',
    NEGOTIABLE: 'Trattabile',
    AUCTION: 'Asta',
};
function formatPrice(price, currency = 'EUR') {
    return new Intl.NumberFormat('it-IT', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(price);
}
function ListingCard({ title, description, price, currency = 'EUR', priceMode, status, viewCount = 0, interestCount = 0, location, imageUrl, vertical, className, onClick, }) {
    return (<card_1.Card className={(0, cn_1.cn)('group cursor-pointer overflow-hidden transition-shadow hover:shadow-card-hover', onClick && 'hover:ring-2 hover:ring-primary/20', className)} onClick={onClick}>
      {/* Image */}
      {imageUrl && (<div className="relative h-48 overflow-hidden bg-muted">
          <img src={imageUrl} alt={title} className="h-full w-full object-cover transition-transform group-hover:scale-105"/>
          <div className="absolute right-2 top-2">
            <badge_1.Badge variant={statusVariants[status]}>{statusLabels[status]}</badge_1.Badge>
          </div>
        </div>)}

      <card_1.CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-lg font-semibold leading-tight">{title}</h3>
          {!imageUrl && <badge_1.Badge variant={statusVariants[status]}>{statusLabels[status]}</badge_1.Badge>}
        </div>
        {vertical && <span className="text-xs text-muted-foreground">{vertical}</span>}
      </card_1.CardHeader>

      <card_1.CardContent className="pb-2">
        {description && <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{description}</p>}

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-primary">{formatPrice(price, currency)}</span>
          <span className="text-xs text-muted-foreground">{priceModeLabels[priceMode]}</span>
        </div>

        {/* Location */}
        {location && (<div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <lucide_react_1.MapPin className="h-3.5 w-3.5"/>
            <span>{location}</span>
          </div>)}
      </card_1.CardContent>

      <card_1.CardFooter className="border-t pt-3">
        <div className="flex w-full items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <lucide_react_1.Eye className="h-4 w-4"/>
            <span>{viewCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <lucide_react_1.Users className="h-4 w-4"/>
            <span>{interestCount} interessati</span>
          </div>
        </div>
      </card_1.CardFooter>
    </card_1.Card>);
}
//# sourceMappingURL=listing-card.js.map