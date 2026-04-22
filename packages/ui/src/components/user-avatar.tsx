import { cn } from '../utils/cn';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';

export interface UserAvatarProps {
  name?: string;
  email?: string;
  imageUrl?: string;
  kycLevel?: 'NONE' | 'BASIC' | 'VERIFIED' | 'ENHANCED';
  reputationScore?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showKyc?: boolean;
  showReputation?: boolean;
  className?: string;
}

const kycLabels: Record<NonNullable<UserAvatarProps['kycLevel']>, string> = {
  NONE: '',
  BASIC: 'Base',
  VERIFIED: 'Verificato',
  ENHANCED: 'Premium',
};

const kycColors: Record<NonNullable<UserAvatarProps['kycLevel']>, string> = {
  NONE: '',
  BASIC: 'bg-gray-100 text-gray-800',
  VERIFIED: 'bg-trust-50 text-trust-700',
  ENHANCED: 'bg-success-50 text-success-700',
};

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-16 w-16',
};

const textSizes = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-lg',
};

function getInitials(name?: string, email?: string): string {
  if (name) {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return 'U';
}

function getReputationColor(score: number): string {
  if (score >= 80) return 'text-success-500';
  if (score >= 60) return 'text-trust-500';
  if (score >= 40) return 'text-warning-500';
  return 'text-error-500';
}

export function UserAvatar({
  name,
  email,
  imageUrl,
  kycLevel = 'NONE',
  reputationScore,
  size = 'md',
  showKyc = false,
  showReputation = false,
  className,
}: UserAvatarProps) {
  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <div className="relative">
        <Avatar className={sizeClasses[size]}>
          <AvatarImage src={imageUrl} alt={name || email || 'User'} />
          <AvatarFallback className={textSizes[size]}>{getInitials(name, email)}</AvatarFallback>
        </Avatar>

        {/* KYC indicator */}
        {showKyc && kycLevel !== 'NONE' && (
          <div className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5">
            <div
              className={cn(
                'flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold',
                kycLevel === 'BASIC' && 'bg-gray-200 text-gray-600',
                kycLevel === 'VERIFIED' && 'bg-trust-500 text-white',
                kycLevel === 'ENHANCED' && 'bg-success-500 text-white',
              )}
            >
              {kycLevel === 'BASIC' && 'B'}
              {kycLevel === 'VERIFIED' && '✓'}
              {kycLevel === 'ENHANCED' && '★'}
            </div>
          </div>
        )}
      </div>

      {/* Info section */}
      {(name || showReputation) && (
        <div className="flex flex-col">
          {name && <span className={cn('font-medium', textSizes[size])}>{name}</span>}
          <div className="flex items-center gap-2">
            {showKyc && kycLevel !== 'NONE' && (
              <span className={cn('text-xs', kycColors[kycLevel], 'rounded px-1.5 py-0.5')}>{kycLabels[kycLevel]}</span>
            )}
            {showReputation && reputationScore !== undefined && (
              <span className={cn('text-xs font-semibold', getReputationColor(reputationScore))}>{reputationScore}/100</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
