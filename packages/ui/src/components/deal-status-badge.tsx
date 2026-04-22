import * as React from 'react';
import {
  MessageSquare,
  FileText,
  CheckCircle,
  Clock,
  CreditCard,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Flag,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Badge } from './badge';

export type DealStatus =
  | 'INTEREST_MANIFESTED'
  | 'TERMS_PROPOSED'
  | 'TERMS_ACCEPTED'
  | 'CONTRACT_PENDING'
  | 'CONTRACT_SIGNED'
  | 'ESCROWED'
  | 'OUTCOME_PENDING'
  | 'OUTCOME_CONFIRMED'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'REFUNDED'
  | 'REJECTED'
  | 'EXPIRED';

interface DealStatusConfig {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  variant: 'draft' | 'pending' | 'active' | 'completed' | 'rejected' | 'disputed' | 'warning';
  description: string;
}

const statusConfig: Record<DealStatus, DealStatusConfig> = {
  INTEREST_MANIFESTED: {
    label: 'Interesse',
    icon: MessageSquare,
    variant: 'draft',
    description: "Lo Scout ha manifestato interesse per l'annuncio",
  },
  TERMS_PROPOSED: {
    label: 'Proposta',
    icon: FileText,
    variant: 'pending',
    description: 'È stata inviata una proposta economica',
  },
  TERMS_ACCEPTED: {
    label: 'Accettato',
    icon: CheckCircle,
    variant: 'active',
    description: 'I termini sono stati accettati da entrambe le parti',
  },
  CONTRACT_PENDING: {
    label: 'Contratto',
    icon: FileText,
    variant: 'pending',
    description: 'Il contratto è in attesa di firma',
  },
  CONTRACT_SIGNED: {
    label: 'Firmato',
    icon: CheckCircle,
    variant: 'active',
    description: 'Il contratto è stato firmato',
  },
  ESCROWED: {
    label: 'In Escrow',
    icon: CreditCard,
    variant: 'active',
    description: "Il pagamento è stato depositato nell'escrow",
  },
  OUTCOME_PENDING: {
    label: 'Esito pendente',
    icon: Clock,
    variant: 'pending',
    description: 'In attesa di conferma esito',
  },
  OUTCOME_CONFIRMED: {
    label: 'Esito confermato',
    icon: CheckCircle,
    variant: 'active',
    description: "L'esito è stato confermato",
  },
  COMPLETED: {
    label: 'Completato',
    icon: CheckCircle,
    variant: 'completed',
    description: "L'affare è stato completato con successo",
  },
  DISPUTED: {
    label: 'In disputa',
    icon: Flag,
    variant: 'disputed',
    description: 'È stata aperta una disputa',
  },
  REFUNDED: {
    label: 'Rimborsato',
    icon: RefreshCw,
    variant: 'warning',
    description: 'Il pagamento è stato rimborsato',
  },
  REJECTED: {
    label: 'Rifiutato',
    icon: XCircle,
    variant: 'rejected',
    description: "L'affare è stato rifiutato",
  },
  EXPIRED: {
    label: 'Scaduto',
    icon: AlertTriangle,
    variant: 'rejected',
    description: "L'affare è scaduto",
  },
};

export interface DealStatusBadgeProps {
  status: DealStatus;
  showIcon?: boolean;
  showDescription?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function DealStatusBadge({ status, showIcon = true, showDescription = false, size = 'md', className }: DealStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-0.5',
    lg: 'text-base px-3 py-1',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
  };

  return (
    <div className={cn('inline-flex flex-col', className)}>
      <Badge variant={config.variant as any} className={cn(sizeClasses[size], 'gap-1.5')}>
        {showIcon && <Icon className={iconSizes[size]} />}
        {config.label}
      </Badge>
      {showDescription && <span className="mt-1 text-xs text-muted-foreground">{config.description}</span>}
    </div>
  );
}
