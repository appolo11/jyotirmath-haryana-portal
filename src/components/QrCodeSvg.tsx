import { useMemo } from 'react';
import { getQrModules } from '../utils/cryptoAndQr';

interface QrCodeSvgProps {
  text: string;
  size?: number;
}

export function QrCodeSvg({ text, size = 160 }: QrCodeSvgProps) {
  const modules = useMemo(() => getQrModules(text), [text]);
  const cs = size / 21;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="QR Code">
      <rect width={size} height={size} fill="#FFFFFF" />
      {modules.map(({ r, c }) => (
        <rect
          key={`${r}-${c}`}
          x={Number((c * cs).toFixed(1))}
          y={Number((r * cs).toFixed(1))}
          width={Number(cs.toFixed(1))}
          height={Number(cs.toFixed(1))}
          fill="#16213E"
        />
      ))}
    </svg>
  );
}
