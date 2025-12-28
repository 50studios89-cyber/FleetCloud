import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTranslation } from "react-i18next";

export interface MultilingualValue {
  en: string;
  ar: string;
}

interface MultilingualInputProps {
  value: MultilingualValue;
  onChange: (value: MultilingualValue) => void;
  label?: string;
  placeholder?: { en?: string; ar?: string };
  multiline?: boolean;
  rows?: number;
  className?: string;
}

// Helper to parse existing content - handles both string and JSON formats
export const parseMultilingualValue = (value: string | null | undefined): MultilingualValue => {
  if (!value) return { en: "", ar: "" };
  
  // Try to parse as JSON first
  try {
    const parsed = JSON.parse(value);
    if (typeof parsed === 'object' && parsed !== null) {
      return {
        en: parsed.en || "",
        ar: parsed.ar || ""
      };
    }
  } catch {
    // Not JSON, treat as plain string (legacy content)
  }
  
  // Return the string as English content (backward compatibility)
  return { en: value, ar: "" };
};

// Helper to stringify multilingual value for storage
export const stringifyMultilingualValue = (value: MultilingualValue): string => {
  return JSON.stringify(value);
};

// Helper to get localized content from stored value
export const getLocalizedContent = (storedValue: string | null | undefined, lang: string): string => {
  const parsed = parseMultilingualValue(storedValue);
  const content = lang === 'ar' ? parsed.ar : parsed.en;
  // Fallback to English if Arabic is empty
  return content || parsed.en || "";
};

const MultilingualInput = ({
  value,
  onChange,
  label,
  placeholder,
  multiline = false,
  rows = 3,
  className = ""
}: MultilingualInputProps) => {
  const { t } = useTranslation();

  const handleChange = (lang: 'en' | 'ar', newValue: string) => {
    onChange({
      ...value,
      [lang]: newValue
    });
  };

  const InputComponent = multiline ? Textarea : Input;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <Label>{label}</Label>}
      <Tabs defaultValue="en" className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-8">
          <TabsTrigger value="en" className="text-xs">{t('multilingual.english')}</TabsTrigger>
          <TabsTrigger value="ar" className="text-xs">{t('multilingual.arabic')}</TabsTrigger>
        </TabsList>
        <TabsContent value="en" className="mt-2">
          <InputComponent
            value={value.en}
            onChange={(e) => handleChange('en', e.target.value)}
            placeholder={placeholder?.en || t('multilingual.enterEnglish')}
            dir="ltr"
            {...(multiline ? { rows } : {})}
          />
        </TabsContent>
        <TabsContent value="ar" className="mt-2">
          <InputComponent
            value={value.ar}
            onChange={(e) => handleChange('ar', e.target.value)}
            placeholder={placeholder?.ar || t('multilingual.enterArabic')}
            dir="rtl"
            className="text-right"
            {...(multiline ? { rows } : {})}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MultilingualInput;
