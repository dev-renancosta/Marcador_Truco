import React from 'react';

interface SuitProps {
  className?: string;
  size?: number;
}

export const ClubSuit: React.FC<SuitProps> = ({ className = '', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="currentColor" className={className} aria-hidden="true">
    <path d="M32 6c-6.8 0-12.2 5.4-12.2 12.2 0 3.7 1.7 7.1 4.4 9.3-2-.7-4.1-1.1-6.3-1.1C11.1 26.4 5.6 31.9 5.6 38.7S11.1 51 17.9 51c5.1 0 9.4-3.1 11.3-7.5-.7 5.2-2.7 10.1-6.2 13.8h18c-3.5-3.7-5.5-8.6-6.2-13.8 1.9 4.4 6.2 7.5 11.3 7.5 6.8 0 12.3-5.5 12.3-12.3s-5.5-12.3-12.3-12.3c-2.2 0-4.3.4-6.3 1.1 2.7-2.2 4.4-5.6 4.4-9.3C44.2 11.4 38.8 6 32 6z" />
  </svg>
);

export const SpadeSuit: React.FC<SuitProps> = ({ className = '', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="currentColor" className={className} aria-hidden="true">
    <path d="M32 5C25 16 10 26.5 10 38.5 10 46 15.8 51 22.5 51c3.8 0 7.1-1.8 9.2-4.6-.5 4.2-2.1 8.3-5.2 11.6h11c-3.1-3.3-4.7-7.4-5.2-11.6 2.1 2.8 5.4 4.6 9.2 4.6 6.7 0 12.5-5 12.5-12.5C54 26.5 39 16 32 5z" />
  </svg>
);

export const DiamondSuit: React.FC<SuitProps> = ({ className = '', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="currentColor" className={className} aria-hidden="true">
    <path d="M32 5 55 32 32 59 9 32 32 5z" />
  </svg>
);

export const HeartSuit: React.FC<SuitProps> = ({ className = '', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="currentColor" className={className} aria-hidden="true">
    <path d="M32 56S9 41.2 9 23.2C9 14.9 15.5 8.5 23.3 8.5c4.7 0 8.8 2.4 11.2 6-1-1.5-2.5 0-2.5 0s-1.5-1.5-2.5 0c2.4-3.6 6.5-6 11.2-6C48.5 8.5 55 14.9 55 23.2 55 41.2 32 56 32 56z" />
  </svg>
);
