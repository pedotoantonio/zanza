import * as React from 'react';
export type DealStatus = 'INTEREST_MANIFESTED' | 'TERMS_PROPOSED' | 'TERMS_ACCEPTED' | 'CONTRACT_PENDING' | 'CONTRACT_SIGNED' | 'ESCROWED' | 'OUTCOME_PENDING' | 'OUTCOME_CONFIRMED' | 'COMPLETED' | 'DISPUTED' | 'REFUNDED' | 'REJECTED' | 'EXPIRED';
export interface DealStatusBadgeProps {
    status: DealStatus;
    showIcon?: boolean;
    showDescription?: boolean;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}
export declare function DealStatusBadge({ status, showIcon, showDescription, size, className }: DealStatusBadgeProps): React.JSX.Element;
//# sourceMappingURL=deal-status-badge.d.ts.map