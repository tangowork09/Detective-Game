import { useEffect } from 'react';
import { useSettingsStore } from '@/state/settingsStore';

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const colorblind = useSettingsStore((s) => s.colorblind);
  const textScale = useSettingsStore((s) => s.textScale);

  useEffect(() => {
    const cls = ['cb-mode'];
    if (colorblind) document.documentElement.classList.add(...cls);
    else document.documentElement.classList.remove(...cls);
  }, [colorblind]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-scale-110', 'text-scale-125', 'text-scale-150');
    if (textScale === 110) root.classList.add('text-scale-110');
    if (textScale === 125) root.classList.add('text-scale-125');
    if (textScale === 150) root.classList.add('text-scale-150');
  }, [textScale]);

  return <>{children}</>;
}
