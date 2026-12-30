import { useState } from 'react';
import { Segmented } from '../Segmented';

const text = {
  en: { dir: 'ltr', title: 'Your order', lines: ['Chicken biryani', 'Borhani, 2 glasses'], fee: 'Delivery fee', total: 'Total', button: 'Place order' },
  ar: { dir: 'rtl', title: 'طلبك', lines: ['برياني الدجاج', 'بورهاني، كوبان'], fee: 'رسوم التوصيل', total: 'الإجمالي', button: 'تأكيد الطلب' },
  bn: { dir: 'ltr', title: 'আপনার অর্ডার', lines: ['চিকেন বিরিয়ানি', 'বোরহানি, ২ গ্লাস'], fee: 'ডেলিভারি ফি', total: 'মোট', button: 'অর্ডার করুন' },
} as const;
const screen = {
  light: { page: 'bg-white text-[#221510]', quiet: 'text-[#6b5750]', rule: 'border-[#e6dbd6]', button: 'bg-[#a8381c] text-white' },
  dark: { page: 'bg-[#221713] text-[#fbf1ec]', quiet: 'text-[#d2bbb1]', rule: 'border-[#4b362e]', button: 'bg-[#f4956f] text-[#221510]' },
};

/** One checkout screen under the conditions that usually break it. */
export function Conditions() {
  const [language, setLanguage] = useState<keyof typeof text>('ar');
  const [theme, setTheme] = useState<keyof typeof screen>('dark');
  const [size, setSize] = useState<'phone' | 'desktop'>('phone');
  const t = text[language];
  const s = screen[theme];
  return (
    <div className="flex h-full flex-col gap-5">
      <div className="flex flex-wrap gap-x-5 gap-y-3">
        <Segmented legend="Language" value={language} onChange={setLanguage} options={[{ value: 'en', label: 'English' }, { value: 'ar', label: 'Arabic' }, { value: 'bn', label: 'Bangla' }]} />
        <Segmented legend="Theme" value={theme} onChange={setTheme} options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        <Segmented legend="Screen" value={size} onChange={setSize} options={[{ value: 'phone', label: 'Phone' }, { value: 'desktop', label: 'Desktop' }]} />
      </div>
      <div className="grid flex-1 place-items-center py-2">
        <div
          className={`w-full bg-[linear-gradient(145deg,#6d747e,#14171b_22%,#050607_70%,#3c424a)] p-2.5 shadow-[0_40px_60px_-30px_rgb(0_0_0/0.9)] transition-[max-width,border-radius] duration-300 motion-reduce:transition-none ${size === 'phone' ? 'max-w-68 rounded-[2.4rem]' : 'max-w-full rounded-2xl'}`}
        >
          <div className={`${s.page} overflow-hidden ${size === 'phone' ? 'rounded-[1.9rem]' : 'rounded-lg'}`}>
            <div aria-hidden="true" className="flex h-8 items-center gap-1.5 px-4">
              {size === 'phone' ? <span className="mx-auto h-4 w-16 rounded-full bg-black" /> : ['#ff8a80', '#ffc58a', '#8fe0b5'].map((c) => <span key={c} style={{ background: c }} className="size-2.5 rounded-full" />)}
            </div>
            <div dir={t.dir} lang={language} data-testid="condition-screen" className="px-5 pt-2 pb-6">
              <p className="text-lg font-bold">{t.title}</p>
              <dl className="mt-3">
                {[[t.lines[0], '$11.00'], [t.lines[1], '$3.00'], [t.fee, '$2.00']].map(([label, price]) => (
                  <div key={label} className={`flex justify-between gap-4 border-b py-2 ${s.rule}`}>
                    <dt className={s.quiet}>{label}</dt><dd dir="ltr">{price}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 py-3 font-bold"><dt>{t.total}</dt><dd dir="ltr">$16.00</dd></div>
              </dl>
              <p className={`rounded-full px-5 py-2.5 text-center font-semibold ${s.button} ${size === 'desktop' ? 'ms-auto w-fit' : ''}`}>{t.button}</p>
            </div>
          </div>
        </div>
      </div>
      <p className="text-sm text-muted">A drawn example of the conditions tested, not a screenshot of the product.</p>
    </div>
  );
}
