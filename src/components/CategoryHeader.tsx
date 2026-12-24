{
  /*
   src/components/CategoryHeader.tsx
*/
}
import { useNavigate } from 'react-router-dom';

import { useAppSelector } from '../hooks/store';
import { selectTopic } from '../store/search/slice';

import type { ReactElement } from 'react';

// Словарь для перевода английского topic в красивое русское название
const TOPIC_LABELS: Record<string, string> = {
  classic: 'Классика',
  health: 'Здоровье',
  business: 'Бизнес',
  detective: 'Детективы',
  'science fiction': 'Фантастика',
  romance: 'Романтика',
  'fairy tales': 'Сказки',
  history: 'Исторический роман',
  adventure: 'Приключения',
  poetry: 'Поэзия и драма',
  psychology: 'Психология',
  children: 'Детям',
  art: 'Искусство и культура',
  thriller: 'Триллеры и хорроры',
  politics: 'Политика и право',
  science: 'Наука и технологии',
  mythology: 'Мифология',
  religion: 'Религия',
  drama: 'Пьесы',
  horror: 'Триллеры и хорроры',
  mystery: 'Детективы',
  'historical fiction': 'Исторический роман',
  humor: 'Юмор и сатира',
  cooking: 'Кулинария',
  travel: 'Путешествия',
  biography: 'Биографии и мемуары',
};

export default function CategoryHeader(): ReactElement | null {
  const navigate = useNavigate();
  const topic = useAppSelector(selectTopic);

  if (!topic) {
    return null;
  }

  const label = TOPIC_LABELS[topic] ?? topic;

  return (
    <section className='category-showcase'>
      <nav className='category-showcase__breadcrumbs' aria-label='Навигация'>
        <button
          type='button'
          className='category-showcase__back-btn'
          onClick={() => {
            void navigate('/');
          }}
        >
          Главная
        </button>
        <span className='category-showcase__separator'>/</span>
        <span className='category-showcase__current'>{label}</span>
      </nav>

      <h1 className='category-showcase__title'>{label}</h1>
    </section>
  );
}
