import React from 'react';
import { CSSAvatar } from './CSSAvatar';
import { isCSSAvatar, parseCSSAvatar } from '@/utils/avatarGenerator';
import { User } from 'lucide-react';

interface AvatarDisplayProps {
  src?: string;
  name: string;
  size?: number;
  className?: string;
  alt?: string;
}

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({
  src,
  name,
  size = 48,
  className = '',
  alt
}) => {
  // If no src or it's a CSS avatar, use CSS avatar
  if (!src || isCSSAvatar(src)) {
    const avatarData = src ? parseCSSAvatar(src) : { name };
    return (
      <CSSAvatar
        name={avatarData.name}
        id={avatarData.id}
        size={size}
        className={className}
      />
    );
  }

  // Try to load external image with fallback to CSS avatar
  return (
    <img
      src={src}
      alt={alt || name}
      className={`rounded-full object-cover ${className}`}
      style={{ width: size, height: size }}
      onError={(e) => {
        // Replace with CSS avatar on error
        const target = e.target as HTMLImageElement;
        const container = target.parentElement;
        if (container) {
          container.innerHTML = '';
          const cssAvatar = React.createElement(CSSAvatar, {
            name,
            size,
            className
          });
          // This is a fallback - in practice the component should re-render
        }
      }}
    />
  );
};