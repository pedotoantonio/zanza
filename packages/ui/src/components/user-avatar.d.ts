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
export declare function UserAvatar({ name, email, imageUrl, kycLevel, reputationScore, size, showKyc, showReputation, className, }: UserAvatarProps): import("react").JSX.Element;
//# sourceMappingURL=user-avatar.d.ts.map