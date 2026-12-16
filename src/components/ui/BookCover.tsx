/* src/components/ui/BookCover.tsx */
import { useState } from 'react';
import { FaBookOpen } from 'react-icons/fa';

import type { ReactElement } from 'react';

type BookCoverProps = {
  src?: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  iconSize?: number;
};

export default function BookCover({
  src,
  alt,
  className = '',
  fallbackClassName = '',
  iconSize = 32,
}: BookCoverProps): ReactElement {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  if (!showImage) {
    return (
      <div className={fallbackClassName}>
        <FaBookOpen size={iconSize} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading='lazy'
      onError={() => setFailedSrc(src ?? null)}
    />
  );
}
