import { Injectable, computed, signal } from '@angular/core';
import { store } from './storage';

type Lang = 'en' | 'bn';

const DICT: Record<string, { en: string; bn: string }> = {
  'nav.home': { en: 'Home', bn: 'হোম' },
  'nav.shop': { en: 'Shop', bn: 'শপ' },
  'nav.custom': { en: 'Custom Tailoring', bn: 'কাস্টম টেইলরিং' },
  'nav.designs': { en: 'Design Gallery', bn: 'ডিজাইন গ্যালারি' },
  'nav.outlet': { en: 'Our Outlet', bn: 'আমাদের আউটলেট' },
  'nav.about': { en: 'Our Story', bn: 'আমাদের গল্প' },
  'nav.contact': { en: 'Contact', bn: 'যোগাযোগ' },
  'cta.book': { en: 'Book Home Measurement', bn: 'বাসায় মাপ বুক করুন' },
  'cta.shop': { en: 'Shop Collection', bn: 'কালেকশন দেখুন' },
  'cta.explore': { en: 'Explore Collection', bn: 'কালেকশন দেখুন' },
  'announce': { en: 'Complimentary home measurement across selected Dhaka areas · Free delivery over ৳5,000', bn: 'ঢাকার নির্বাচিত এলাকায় বাসায় মাপ নেওয়ার সুবিধা · ৳৫,০০০ এর উপরে ডেলিভারি ফ্রি' },
  'hero.eyebrow': { en: 'Women’s Fashion & Custom Tailoring', bn: 'নারীদের ফ্যাশন ও কাস্টম টেইলরিং' },
  'hero.title': { en: 'Your Perfect Fit, Designed Around You.', bn: 'আপনার পারফেক্ট ফিট, আপনার জন্যই ডিজাইন করা।' },
  'hero.sub': { en: 'Discover personalized fashion with professional home measurement and beautifully crafted outfits designed exclusively for you.', bn: 'পেশাদার বাসায় মাপ নেওয়া এবং আপনার জন্য বিশেষভাবে তৈরি সুন্দর পোশাকের মাধ্যমে ব্যক্তিগত ফ্যাশন আবিষ্কার করুন।' },
  'tagline': { en: 'Your Style. Your Size. Your Identity.', bn: 'আপনার স্টাইল। আপনার সাইজ। আপনার পরিচয়।' },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(store.get<Lang>('lang', 'en'));
  readonly isBn = computed(() => this.lang() === 'bn');

  constructor() {
    document.documentElement.lang = this.lang();
  }
  t(key: string): string {
    const e = DICT[key];
    return e ? e[this.lang()] : key;
  }
  toggle(): void {
    const next: Lang = this.lang() === 'en' ? 'bn' : 'en';
    this.lang.set(next);
    store.set('lang', next);
    document.documentElement.lang = next;
  }
}
