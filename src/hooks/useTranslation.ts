import { useEditorStore } from '@/store/editorStore';
import { t, type TranslationKey } from '@/lib/i18n';

export function useTranslation() {
  const language = useEditorStore((s) => s.language);
  return (key: TranslationKey) => t(key, language);
}
