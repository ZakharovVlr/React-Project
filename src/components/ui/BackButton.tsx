//src/components/ui/BackButton.tsx
import { FaArrowLeft } from 'react-icons/fa';

import type { ReactElement } from 'react';

type BackButtonProps = {
  label: string; //текст на кнопке
  onClick: () => void; //функция, которая сработает при клике
  className?: string; //чтобы мы могли передать твои существующие стили
};

export default function BackButton({
  label,
  onClick,
  className = '',
}: BackButtonProps): ReactElement {
  return (
    <button type='button' className={className} onClick={onClick}>
      <FaArrowLeft size={12} />
      <span>{label}</span>
    </button>
  );
}
