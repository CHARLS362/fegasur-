import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

interface BarcodeRendererProps {
  value: string;
  height?: number;
  width?: number;
  displayValue?: boolean;
  className?: string;
  lineColor?: string;
}

export const BarcodeRenderer: React.FC<BarcodeRendererProps> = ({
  value,
  height = 32,
  width = 1.2,
  displayValue = false,
  className = '',
  lineColor = '#0f172a'
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format: 'CODE128',
          height,
          width,
          displayValue,
          margin: 0,
          background: 'transparent',
          lineColor,
        });
      } catch {
        // Fallback for empty or invalid characters
      }
    }
  }, [value, height, width, displayValue, lineColor]);

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <svg ref={svgRef} className="max-w-full h-auto" />
    </div>
  );
};
