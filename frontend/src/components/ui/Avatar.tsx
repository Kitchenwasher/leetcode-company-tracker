import React, { useState, useEffect } from 'react';

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const sizeClasses = {
    xs: 'w-5 h-5 text-[10px]',
    sm: 'w-6 h-6 text-[11px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
  }[size];

  const initial = (name || 'E').trim().charAt(0).toUpperCase() || 'E';

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        onError={() => setImgFailed(true)}
        className={`${sizeClasses} rounded-full object-cover border border-ec-hairline shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses} rounded-full bg-ec-accent/15 border border-ec-accent/30 flex items-center justify-center text-ec-accent font-bold uppercase font-mono shrink-0 ${className}`}
    >
      {initial}
    </div>
  );
};
