import React from 'react';

interface BrandLogoProps {
  size?: 'small' | 'large';
  markOnly?: boolean;
  showDescriptor?: boolean;
  descriptorClassName?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'small',
  markOnly = false,
  showDescriptor = true,
  descriptorClassName = ''
}) => {
  const isLarge = size === 'large';

  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 text-left">
      <svg
        className={`shrink-0 ${isLarge ? 'h-20 w-20' : 'h-14 w-14'}`}
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="50" cy="16" r="5" fill="#E05206" />
        <path d="M34 38 Q50 24 66 38" stroke="#E05206" strokeWidth="7" strokeLinecap="round" />
        <path d="M26 49 C22 64 29 78 40 83" stroke="#0DB02B" strokeWidth="7" strokeLinecap="round" />
        <circle cx="16" cy="75" r="4.5" fill="#0DB02B" />
        <path d="M74 49 C78 64 71 78 60 83" stroke="#0F1F17" strokeWidth="9" strokeLinecap="round" />
        <path d="M74 49 C78 64 71 78 60 83" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        <circle
          cx="87"
          cy="77"
          r="4.5"
          fill="#FFFFFF"
          style={{ filter: 'drop-shadow(0 0 1px #728078)' }}
        />
      </svg>

      {!markOnly && (
        <span className="flex min-w-0 flex-col">
          <span className={`whitespace-nowrap font-extrabold leading-none tracking-tight text-slate-900 ${isLarge ? 'text-3xl' : 'text-lg'}`}>
            La Cellule
          </span>
          {showDescriptor && (
            <span className={`mt-1 font-bold uppercase leading-[1.15] tracking-[0.08em] text-slate-700 ${isLarge ? 'text-[10px]' : 'text-[8px]'} ${descriptorClassName}`}>
              ASSOCIATION POUR LE NUMÉRIQUE
              <br />
              ET L’INNOVATION AU NIGER
            </span>
          )}
          <span className={`mt-1.5 flex items-center gap-1.5 ${isLarge ? 'h-2' : 'h-1.5'}`} aria-hidden="true">
            <span className={`rounded-full bg-[#E05206] ${isLarge ? 'h-2 w-14' : 'h-1.5 w-10'}`} />
            <span className={`rounded-full bg-[#E05206] ${isLarge ? 'h-2 w-2' : 'h-1.5 w-1.5'}`} />
            <span className={`rounded-full bg-[#0DB02B] ${isLarge ? 'h-2 w-14' : 'h-1.5 w-10'}`} />
          </span>
        </span>
      )}
    </span>
  );
};
