// src/components/PagesSite/ReportPage.tsx
import { useState } from 'react';
import { FaCheckCircle } from 'react-icons/fa';
import { GoAlertFill } from 'react-icons/go';
import { HiBugAnt } from 'react-icons/hi2';
import { useNavigate, useSearchParams } from 'react-router-dom';

import BackButton from '../ui/BackButton';
import FloatingField from '../ui/FloatingField';

import type { FormEvent, ReactElement } from 'react';

type ReportType = 'bug' | 'complaint';
type Values = { target: string; description: string; email: string };
type Status = 'idle' | 'sending' | 'sent' | 'error';

const ACCESS_KEY = '1eb33d43-69ee-4ac2-86f5-8ab2bed1aeda';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TABS = {
  bug: {
    Icon: HiBugAnt,
    title: 'Сообщить об ошибке',
    targetLabel: 'Страница или книга с ошибкой',
    targetHint: 'Необязательно — например, ссылка на страницу или название книги',
    descriptionLabel: 'Описание проблемы',
    descriptionHint: 'Опишите, что произошло и как воспроизвести ошибку',
    emailHint: 'Необязательно — если хотите получить ответ о решении',
    submit: 'Отправить отчёт об ошибке',
    type: 'Сообщение об ошибке',
  },
  complaint: {
    Icon: GoAlertFill,
    title: 'Подать жалобу',
    targetLabel: 'Книга или материал',
    targetHint: 'Укажите название книги, автора или прямую ссылку на страницу',
    descriptionLabel: 'Подробности жалобы',
    descriptionHint:
      'Опишите суть нарушения или причину, по которой стоит ограничить доступ',
    emailHint: 'На этот адрес придёт уведомление о рассмотрении жалобы',
    submit: 'Отправить жалобу',
    type: 'Жалоба на материал',
  },
} as const;

export default function ReportPage(): ReactElement {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [values, setValues] = useState<Values>({
    target: '',
    description: '',
    email: '',
  });
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [status, setStatus] = useState<Status>('idle');

  // Активная вкладка синхронизирована с query-параметром ?type=complaint
  const activeTab: ReportType =
    searchParams.get('type') === 'complaint' ? 'complaint' : 'bug';
  const isComplaint = activeTab === 'complaint';
  const text = TABS[activeTab];

  const goHome = (): void => {
    void navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetStatus = (): void => {
    setErrors({});
    setStatus('idle');
  };

  const fieldProps = (
    key: keyof Values
  ): {
    id: string;
    value: string;
    error?: string;
    onChange: (value: string) => void;
  } => ({
    id: `report-${key}`,
    value: values[key],
    error: errors[key],
    onChange: (value): void => {
      setValues((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    },
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    const target = values.target.trim();
    const description = values.description.trim();
    const email = values.email.trim();
    const next: Partial<Values> = {};

    if (isComplaint && !target) {
      next.target = 'Укажите название книги, автора или ссылку';
    }
    if (description.length < 10) {
      next.description = 'Опишите ситуацию подробнее (минимум 10 символов)';
    }
    if (isComplaint && !email) {
      next.email = 'Укажите email для ответа по жалобе';
    } else if (email && !EMAIL_PATTERN.test(email)) {
      next.email = 'Введите корректный адрес электронной почты';
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus('sending');

    const body = new FormData();
    Object.entries({
      access_key: ACCESS_KEY,
      subject: isComplaint
        ? `[ColBook Жалоба] ${target}`
        : '[ColBook Ошибка] Сообщение с сайта',
      Тип_обращения: text.type,
      Книга_или_раздел: target || 'Не указано',
      Описание: description,
      Email_отправителя: email || 'Не указан',
    }).forEach(([name, value]) => body.append(name, value));

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body,
      });
      const data = (await response.json()) as { success?: boolean };

      if (!response.ok || !data.success) throw new Error('Ошибка отправки');

      setStatus('sent');
      setValues((prev) => ({ ...prev, target: '', description: '' }));
    } catch {
      setStatus('error');
    }
  };

  return (
    <section className='report-page' aria-labelledby='report-page-title'>
      <BackButton
        className='report-page__back'
        label='Назад к библиотеке'
        onClick={goHome}
      />

      <div className='report-page__card'>
        <div className='report-page__tabs' role='tablist'>
          {(Object.keys(TABS) as ReportType[]).map((tab) => {
            const { Icon, title } = TABS[tab];

            return (
              <button
                key={tab}
                aria-selected={activeTab === tab}
                className={`report-page__tab${
                  activeTab === tab ? ' report-page__tab--active' : ''
                }`}
                onClick={() => {
                  setSearchParams(tab === 'bug' ? {} : { type: tab });
                  resetStatus();
                }}
                role='tab'
                type='button'
              >
                <Icon
                  size={16}
                  className={`report-page__tab-icon report-page__tab-icon--${tab}`}
                />
                <span>{title}</span>
              </button>
            );
          })}
        </div>

        {status === 'sent' ? (
          <div className='report-page__success'>
            <FaCheckCircle className='report-page__success-icon' size={40} />
            <h1 className='report-page__title' id='report-page-title'>
              Обращение отправлено
            </h1>
            <p className='report-page__subtitle'>
              Спасибо за помощь в развитии ColBook! Ваше сообщение передано команде
              библиотеки.
            </p>
            <div className='report-page__success-actions'>
              <button
                className='report-page__submit'
                onClick={resetStatus}
                type='button'
              >
                Отправить ещё одно
              </button>
              <button
                className='report-page__secondary-btn'
                onClick={goHome}
                type='button'
              >
                На главную
              </button>
            </div>
          </div>
        ) : (
          <>
            <header className='report-page__header'>
              <h1 className='report-page__title' id='report-page-title'>
                {text.title}
              </h1>
              <p className='report-page__subtitle'>
                Все поля обязательны для заполнения, кроме отмеченных как необязательные.
              </p>
            </header>

            <form
              className='report-page__form'
              noValidate
              onSubmit={(e) => void handleSubmit(e)}
            >
              <FloatingField
                {...fieldProps('target')}
                helperText={text.targetHint}
                label={text.targetLabel}
                required={isComplaint}
              />
              <FloatingField
                {...fieldProps('description')}
                helperText={text.descriptionHint}
                label={text.descriptionLabel}
                multiline
                required
                rows={5}
              />
              <FloatingField
                {...fieldProps('email')}
                helperText={text.emailHint}
                label='Ваш Email'
                required={isComplaint}
                type='email'
              />

              {status === 'error' && (
                <p className='report-page__error-banner' role='alert'>
                  Не удалось отправить обращение. Попробуйте позже.
                </p>
              )}

              <button
                className='report-page__submit'
                disabled={status === 'sending'}
                type='submit'
              >
                {status === 'sending' ? 'Отправка...' : text.submit}
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
