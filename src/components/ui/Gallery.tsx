import { useEffect, useState } from 'react';
import type { ProductImage } from '../../shared/types';
import { SafeImage } from './SafeImage';

interface GalleryProps {
  images: ProductImage[];
  productName: string;
  preferredColour?: string;
}

export function Gallery({ images, productName, preferredColour }: GalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!preferredColour) return;
    const matchIdx = images.findIndex((img) => img.colourTag === preferredColour);
    if (matchIdx >= 0) {
      setActiveIndex(matchIdx);
    }
  }, [preferredColour, images]);

  const activeImage = images[activeIndex] ?? images[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF]">
        <SafeImage
          src={activeImage?.url ?? ''}
          alt={activeImage?.altText ?? productName}
          fallbackTitle={productName}
          className="h-full w-full object-cover"
        />
      </div>

      {images.length > 1 && (
        <div
          className="grid grid-cols-4 gap-3"
          role="group"
          aria-label={`${productName} gallery thumbnails`}
        >
          {images.map((img, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}: ${img.altText}`}
                aria-pressed={isSelected}
                className={`min-h-[44px] aspect-[4/3] overflow-hidden rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#68458A] ring-2 ring-[#68458A]/40'
                    : 'border-[#E8DFF0] hover:border-[#C8A9E8]'
                }`}
              >
                <SafeImage
                  src={img.url}
                  alt={img.altText}
                  fallbackTitle={productName}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
