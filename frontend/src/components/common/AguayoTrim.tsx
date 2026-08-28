import React from 'react';

interface AguayoTrimProps {
  className?: string;
  height?: string;
  variant?: 'subtle' | 'vibrant';
}

export const AguayoTrim: React.FC<AguayoTrimProps> = ({ 
  className = '', 
  height = 'h-2', 
  variant = 'vibrant' 
}) => {
  return (
    <div 
      className={`w-full ${height} ${variant === 'vibrant' ? 'bg-aguayo-pattern' : 'bg-aguayo-subtle'} shadow-sm ${className}`}
      role="presentation"
      aria-hidden="true"
    />
  );
};
