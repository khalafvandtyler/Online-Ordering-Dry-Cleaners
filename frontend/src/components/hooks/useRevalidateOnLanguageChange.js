import { useEffect } from 'react';

export function useRevalidateOnLanguageChange({
  errors,
  trigger,
  language
}) {
  useEffect(() => {
    const fieldsWithErrors = Object.keys(errors);

    if (fieldsWithErrors.length > 0) {
      trigger(fieldsWithErrors);
    }
  }, [language, trigger]);
}