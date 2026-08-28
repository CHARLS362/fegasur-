import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface QRCodeRendererProps {
  value: string;
  size?: number;
  className?: string;
  fgColor?: string;
  bgColor?: string;
}

export const QRCodeRenderer: React.FC<QRCodeRendererProps> = ({
  value,
  size = 72,
  className = '',
  fgColor = '#064e3b',
  bgColor = '#ffffff'
}) => {
  return (
    <div className={`p-1.5 bg-white rounded-md border border-slate-300 shadow-sm inline-block ${className}`}>
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        fgColor={fgColor}
        bgColor={bgColor}
      />
    </div>
  );
};
