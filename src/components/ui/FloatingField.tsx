// src/components/ui/FloatingField.tsx
import type { ChangeEvent, ReactElement } from 'react';

type FloatingFieldProps = {
  id: string; //связывает тег <label htmlFor={id}> и <input id={id}> (чтобы клик по подписи ставил курсор в поле, а скринридеры понимали, к какому полю относится текст)
  label: string; //сама подпись поля (например, «Ваш Email» или «Описание проблемы»)
  value: string; //текущее значение и колбэк при вводе текста
  onChange: (value: string) => void;
  type?: 'text' | 'email'; // стандартные HTML-атрибуты поля
  multiline?: boolean; //переключатель: рендерить однострочный <input> или многострочный <textarea> (для длинного описания ошибки/жалобы).
  rows?: number;
  helperText?: string; //вспомогательный текст снизу «Необязательно» или красное сообщение об ошибке при проверке формы)
  error?: string;
  required?: boolean; // стандартные HTML-атрибуты поля
};

export default function FloatingField({
  id,
  label,
  value,
  onChange,
  type = 'text',
  multiline = false,
  rows = 4,
  helperText,
  error,
  required = false,
}: FloatingFieldProps): ReactElement {
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    onChange(e.target.value);
  };

  const fieldClassName = `floating-field${
    error ? ' floating-field--error' : ''
  }${multiline ? ' floating-field--multiline' : ''}`;

  return (
    <div className={fieldClassName}>
      <div className='floating-field__control'>
        {multiline ? (
          <textarea
            aria-describedby={error || helperText ? `${id}-hint` : undefined}
            aria-invalid={Boolean(error)}
            className='floating-field__input floating-field__input--textarea'
            id={id}
            onChange={handleChange}
            placeholder=' '
            required={required}
            rows={rows}
            value={value}
          />
        ) : (
          <input
            aria-describedby={error || helperText ? `${id}-hint` : undefined}
            aria-invalid={Boolean(error)}
            className='floating-field__input'
            id={id}
            onChange={handleChange}
            placeholder=' '
            required={required}
            type={type}
            value={value}
          />
        )}
        <label className='floating-field__label' htmlFor={id}>
          {label}
        </label>
      </div>

      {(error ?? helperText) && (
        <span className='floating-field__hint' id={`${id}-hint`}>
          {error ?? helperText}
        </span>
      )}
    </div>
  );
}
