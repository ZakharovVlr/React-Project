//src/store/search/api.ts
// это инфраструктурный файл: адрес API и общая обработка сетевых ошибок, не специфичные для Redux как такового

// Единая точка правды для адреса API — раньше дублировалось в каждом thunk'е
export const BASE_URL: string =
  import.meta.env.VITE_GUTENDEX_URL ?? 'https://gutendex-tqvo.onrender.com';

// Общая обработка ошибки сети для всех thunk'ов: AbortError пробрасываем дальше
// (чтобы RTK пометил action.meta.aborted), остальное превращаем в rejectWithValue
export function handleThunkError<R>(
  error: unknown,
  thunkAPI: { rejectWithValue: (value: string) => R },
  message: string
): R {
  if (error instanceof DOMException && error.name === 'AbortError') {
    throw error;
  }
  return thunkAPI.rejectWithValue(message);
}
