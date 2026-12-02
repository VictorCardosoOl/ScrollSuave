'use client'

import { BRANDS } from '@/lib/brands'

export function LogoWall() {
  const trackBrands = [...BRANDS, ...BRANDS]

  return (
    <div
      role="region"
      aria-label="Aplicativos compatíveis com o SmoothScroll"
      className="logo-wall group relative w-full overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
    >
      <div className="animate-logo-marquee items-center gap-6">
        {trackBrands.map((brand, idx) => {
          const isDuplicate = idx >= BRANDS.length
          return (
            <div
              key={`${brand.slug}-${idx}`}
              aria-hidden={isDuplicate || undefined}
              className="inline-flex shrink-0 items-center gap-2.5 px-3 py-1.5 opacity-75 transition-opacity duration-200 hover:opacity-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.src}
                alt={isDuplicate ? '' : brand.name}
                width={18}
                height={18}
                loading="eager"
                className="h-[18px] w-[18px] object-contain opacity-90"
              />
              <span className="text-xs font-medium tracking-tight text-stone-700 whitespace-nowrap">
                {brand.name}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
