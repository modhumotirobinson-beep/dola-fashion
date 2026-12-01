import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CATEGORIES, PRODUCTS, productViews } from '../core/data/catalog.data';
import { CartService } from '../core/services/cart.service';
import { I18nService } from '../core/services/i18n.service';
import { WishlistService } from '../core/services/wishlist.service';
import { BdtPipe } from '../shared/pipes';
import { ArtComponent } from '../shared/ui/art.component';
import { IconComponent } from '../shared/ui/icon.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, IconComponent, ArtComponent, BdtPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="announce">
      <div class="container row row--between">
        <span class="msg" [class.bn]="i18n.isBn()">{{ i18n.t('announce') }}</span>
        <button class="lang" type="button" (click)="i18n.toggle()" [attr.aria-label]="'Switch language'">
          <span [class.on]="!i18n.isBn()">EN</span><i></i><span class="bn" [class.on]="i18n.isBn()">বাংলা</span>
        </button>
      </div>
    </div>

    <header class="header" [class.scrolled]="scrolled()">
      <div class="container bar">
        <button class="icon-btn burger" type="button" (click)="menuOpen.set(true)" aria-label="Open menu"><app-icon name="menu" [size]="24" /></button>

        <nav class="nav left" aria-label="Primary">
          <div class="has-mega">
            <a routerLink="/shop" routerLinkActive="active" [class.bn]="i18n.isBn()">{{ i18n.t('nav.shop') }}</a>
            <div class="mega">
              <div class="container mega-in">
                <div class="mega-links">
                  <h6>Shop by category</h6>
                  @for (c of shopCats; track c.id) { <a [routerLink]="c.link.split('?')[0]" [queryParams]="qp(c.link)" class="ml">{{ c.name }}</a> }
                  <a routerLink="/shop" [queryParams]="{ sort: 'new' }" class="ml">New arrivals</a>
                  <a routerLink="/shop" [queryParams]="{ sort: 'best' }" class="ml">Best sellers</a>
                  <a routerLink="/shop" [queryParams]="{ sale: 1 }" class="ml">Offers</a>
                </div>
                @for (c of megaCats; track c.id) {
                  <a class="mega-card" [routerLink]="c.link.split('?')[0]" [queryParams]="qp(c.link)">
                    <app-art [spec]="c.art" ratio="4 / 5" />
                    <span>{{ c.name }}</span>
                  </a>
                }
              </div>
            </div>
          </div>
          <a routerLink="/custom-tailoring" routerLinkActive="active" [class.bn]="i18n.isBn()">{{ i18n.t('nav.custom') }}</a>
          <a routerLink="/designs" routerLinkActive="active" [class.bn]="i18n.isBn()">{{ i18n.t('nav.designs') }}</a>
          <a routerLink="/outlet" routerLinkActive="active" [class.bn]="i18n.isBn()">{{ i18n.t('nav.outlet') }}</a>
        </nav>

        <a routerLink="/" class="logo" aria-label="Dola Fashion — home"><span>DOLA</span><small>FASHION</small></a>

        <div class="actions">
          <button class="icon-btn" type="button" (click)="openSearch()" aria-label="Search"><app-icon name="search" /></button>
          <a class="icon-btn hide-s" routerLink="/wishlist" aria-label="Wishlist">
            <app-icon name="heart" />
            @if (wl.count()) { <b class="count">{{ wl.count() }}</b> }
          </a>
          <a class="icon-btn hide-s" routerLink="/account" aria-label="My account"><app-icon name="user" /></a>
          <button class="icon-btn" type="button" (click)="cart.drawerOpen.set(true)" aria-label="Open bag">
            <app-icon name="bag" />
            @if (cart.count()) { <b class="count">{{ cart.count() }}</b> }
          </button>
          <a class="btn btn--sm book" routerLink="/book" [class.bn]="i18n.isBn()">{{ i18n.t('cta.book') }}</a>
        </div>
      </div>
    </header>

    <main #main><router-outlet /></main>

    <footer class="footer">
      <div class="container">
        <div class="f-top">
          <div class="f-brand">
            <a routerLink="/" class="logo light"><span>DOLA</span><small>FASHION</small></a>
            <p class="tag" [class.bn]="i18n.isBn()">{{ i18n.t('tagline') }}</p>
            <p class="small">Premium women’s fashion and made-to-measure tailoring, crafted in our own factory in Dhaka.</p>
            <div class="social">
              <a href="javascript:void 0" aria-label="Instagram (demo)"><app-icon name="instagram" /></a>
              <a href="javascript:void 0" aria-label="Facebook (demo)"><app-icon name="facebook" /></a>
              <a href="javascript:void 0" aria-label="WhatsApp (demo)"><app-icon name="whatsapp" /></a>
            </div>
          </div>
          <div>
            <h6>Shop</h6>
            <a routerLink="/shop" [queryParams]="{ category: 'three-piece' }">Three Piece</a>
            <a routerLink="/shop" [queryParams]="{ category: 'kurti' }">Kurti</a>
            <a routerLink="/shop" [queryParams]="{ category: 'dress' }">Dresses</a>
            <a routerLink="/shop" [queryParams]="{ category: 'premium' }">Premium Collection</a>
            <a routerLink="/shop" [queryParams]="{ category: 'seasonal' }">Seasonal</a>
          </div>
          <div>
            <h6>Custom Tailoring</h6>
            <a routerLink="/custom-tailoring">How it works</a>
            <a routerLink="/book">Book home measurement</a>
            <a routerLink="/designs">Design gallery</a>
            <a routerLink="/account/measurements">My measurements</a>
            <a routerLink="/faq">FAQ</a>
          </div>
          <div>
            <h6>Dola Fashion</h6>
            <a routerLink="/our-story">Our story</a>
            <a routerLink="/about">About us</a>
            <a routerLink="/outlet">Our outlet</a>
            <a routerLink="/blog">Fashion tips</a>
            <a routerLink="/contact">Contact</a>
          </div>
          <div>
            <h6>Visit</h6>
            <p class="small">Level 3, Jamuna Future Park<br />Kuril, Dhaka 1229</p>
            <p class="small">Daily 10:00 – 22:00</p>
            <a routerLink="/contact" class="link light">Get in touch</a>
          </div>
        </div>
        <div class="f-bottom">
          <span>© 2026 Dola Fashion. All rights reserved.</span>
          <nav>
            <a routerLink="/privacy">Privacy</a>
            <a routerLink="/terms">Terms</a>
            <a routerLink="/returns">Returns &amp; Exchange</a>
            <a routerLink="/delivery">Delivery</a>
          </nav>
          <span class="pay">Cash on delivery · bKash · Nagad · Card · Bank transfer</span>
        </div>
      </div>
    </footer>

    <!-- Search -->
    @if (searchOpen()) {
      <div class="search" (click)="searchOpen.set(false)">
        <div class="search-in" (click)="$event.stopPropagation()">
          <div class="container">
            <div class="s-field">
              <app-icon name="search" [size]="22" />
              <input #q type="search" placeholder="Search kurti, three piece, dresses…" [ngModel]="query()" (ngModelChange)="query.set($event)" (keydown.enter)="goSearch()" autofocus />
              <button class="icon-btn" type="button" (click)="searchOpen.set(false)" aria-label="Close search"><app-icon name="close" /></button>
            </div>
            @if (query().trim().length > 1) {
              <div class="s-results">
                @for (p of results(); track p.id) {
                  <a [routerLink]="['/product', p.slug]" (click)="searchOpen.set(false)" class="s-item">
                    <app-art [spec]="p.art" ratio="3 / 4" />
                    <span>{{ p.name }}</span><small>{{ p.price | bdt }}</small>
                  </a>
                } @empty { <p class="muted">No products match “{{ query() }}”.</p> }
              </div>
            } @else {
              <div class="s-quick">
                <span class="eyebrow">Popular</span>
                <div class="row row--wrap">
                  @for (t of popular; track t) { <button class="chip" type="button" (click)="query.set(t)">{{ t }}</button> }
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    }

    <!-- Cart drawer -->
    @if (cart.drawerOpen()) {
      <div class="scrim" (click)="cart.drawerOpen.set(false)"></div>
      <aside class="drawer" aria-label="Shopping bag">
        <header><h3>Your bag <small>({{ cart.count() }})</small></h3><button class="icon-btn" type="button" (click)="cart.drawerOpen.set(false)" aria-label="Close"><app-icon name="close" /></button></header>
        @if (cart.detailed().length) {
          <div class="ship">
            @if (cart.subtotal() >= 5000) { <span>You’ve unlocked <b>free delivery</b></span> }
            @else { <span>Add <b>{{ 5000 - cart.subtotal() | bdt }}</b> more for free delivery</span> }
            <i><u [style.width.%]="Math.min(100, (cart.subtotal() / 5000) * 100)"></u></i>
          </div>
          <div class="lines">
            @for (l of cart.detailed(); track $index) {
              <div class="line">
                <app-art [spec]="l.product.art" ratio="3 / 4" />
                <div>
                  <a [routerLink]="['/product', l.product.slug]" (click)="cart.drawerOpen.set(false)" class="n">{{ l.product.name }}</a>
                  <div class="m">{{ l.color }} · {{ l.size }}</div>
                  <div class="row row--between">
                    <div class="qty">
                      <button type="button" (click)="cart.setQty($index, l.qty - 1)" aria-label="Decrease"><app-icon name="minus" [size]="14" /></button>
                      <span>{{ l.qty }}</span>
                      <button type="button" (click)="cart.setQty($index, l.qty + 1)" aria-label="Increase"><app-icon name="plus" [size]="14" /></button>
                    </div>
                    <b>{{ l.product.price * l.qty | bdt }}</b>
                  </div>
                </div>
                <button class="rm" type="button" (click)="cart.remove($index)" aria-label="Remove"><app-icon name="close" [size]="16" /></button>
              </div>
            }
          </div>
          <footer>
            <div class="row row--between"><span>Subtotal</span><b>{{ cart.subtotal() | bdt }}</b></div>
            <p class="muted small">Delivery and offers are calculated at checkout.</p>
            <a class="btn btn--block" routerLink="/checkout" (click)="cart.drawerOpen.set(false)">Checkout</a>
            <a class="btn btn--outline btn--block" routerLink="/cart" (click)="cart.drawerOpen.set(false)">View bag</a>
          </footer>
        } @else {
          <div class="empty">
            <h4>Your bag is empty</h4>
            <p class="muted">Discover the new season, or have something made just for you.</p>
            <a class="btn" routerLink="/shop" (click)="cart.drawerOpen.set(false)">Shop collection</a>
          </div>
        }
      </aside>
    }

    <!-- Mobile menu -->
    @if (menuOpen()) {
      <div class="scrim" (click)="menuOpen.set(false)"></div>
      <aside class="drawer left" aria-label="Menu">
        <header><a routerLink="/" class="logo" (click)="menuOpen.set(false)"><span>DOLA</span><small>FASHION</small></a><button class="icon-btn" type="button" (click)="menuOpen.set(false)" aria-label="Close menu"><app-icon name="close" /></button></header>
        <nav class="m-nav" (click)="menuOpen.set(false)">
          <a routerLink="/book" class="btn btn--block">{{ i18n.t('cta.book') }}</a>
          <a routerLink="/shop">Shop all</a>
          @for (c of shopCats; track c.id) { <a class="sub" [routerLink]="c.link.split('?')[0]" [queryParams]="qp(c.link)">{{ c.name }}</a> }
          <a routerLink="/custom-tailoring">Custom Tailoring</a>
          <a routerLink="/designs">Design Gallery</a>
          <a routerLink="/outlet">Our Outlet</a>
          <a routerLink="/blog">Fashion Tips</a>
          <a routerLink="/our-story">Our Story</a>
          <a routerLink="/contact">Contact</a>
          <hr class="rule" />
          <a routerLink="/account">My account</a>
          <a routerLink="/wishlist">Wishlist ({{ wl.count() }})</a>
        </nav>
        <button class="lang big" type="button" (click)="i18n.toggle()"><span [class.on]="!i18n.isBn()">EN</span><i></i><span class="bn" [class.on]="i18n.isBn()">বাংলা</span></button>
      </aside>
    }
  `,
  styles: [
    `
      :host { display: block; }
      .announce { background: var(--charcoal); color: var(--ivory); font-size: 11.5px; letter-spacing: 0.1em; }
      .announce .row { min-height: 38px; }
      .msg { opacity: 0.9; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .lang { display: inline-flex; align-items: center; gap: 8px; background: transparent; border: 0; color: var(--ivory); font-size: 11px; letter-spacing: 0.12em; padding: 6px 0; }
      .lang i { width: 1px; height: 11px; background: rgba(247,243,237,.4); }
      .lang span { opacity: .55; } .lang span.on { opacity: 1; color: var(--champagne); }
      .lang.big { margin: 24px 28px; color: var(--charcoal); } .lang.big i { background: var(--line-strong); } .lang.big span.on { color: var(--champagne-deep); }

      .header { position: sticky; top: 0; z-index: 100; background: rgba(247, 243, 237, 0.92); backdrop-filter: saturate(1.4) blur(14px); border-bottom: 1px solid transparent; transition: border-color var(--t-med), box-shadow var(--t-med); }
      .header.scrolled { border-bottom-color: var(--line); box-shadow: 0 6px 24px -18px rgba(37,37,37,.3); }
      .bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: var(--header-h); gap: 24px; }
      .nav { display: flex; gap: 34px; align-items: center; height: 100%; }
      .nav a { font-size: 11.5px; letter-spacing: 0.2em; text-transform: uppercase; position: relative; padding: 8px 0; }
      .nav a.bn, .announce .bn, .btn.bn { letter-spacing: 0.02em; font-size: 13px; text-transform: none; }
      .nav > a::after, .has-mega > a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: var(--charcoal); transform: scaleX(0); transform-origin: left; transition: transform var(--t-med) var(--ease); }
      .nav > a:hover::after, .nav > a.active::after, .has-mega:hover > a::after, .has-mega > a.active::after { transform: scaleX(1); }
      .logo { display: inline-flex; flex-direction: column; align-items: center; line-height: 1; justify-self: center; }
      .logo span { font-family: var(--font-display); font-size: 30px; letter-spacing: 0.42em; margin-right: -0.42em; font-weight: 500; }
      .logo small { font-size: 8.5px; letter-spacing: 0.62em; margin-right: -0.62em; margin-top: 6px; color: var(--champagne-deep); font-weight: 500; }
      .logo.light { align-items: flex-start; } .logo.light span { margin-right: 0; color: var(--ivory); } .logo.light small { margin-right: 0; color: var(--champagne); }
      .actions { display: flex; align-items: center; justify-content: flex-end; gap: 4px; }
      .icon-btn { position: relative; width: 44px; height: 44px; display: grid; place-items: center; background: transparent; border: 0; border-radius: 50%; transition: background var(--t-fast); }
      .icon-btn:hover { background: var(--ivory-2); }
      .count { position: absolute; top: 4px; right: 2px; min-width: 17px; height: 17px; padding: 0 4px; border-radius: 9px; background: var(--charcoal); color: var(--ivory); font-size: 10px; font-weight: 500; display: grid; place-items: center; }
      .book { margin-left: 14px; }
      .burger { display: none; justify-self: start; }

      .has-mega { height: 100%; display: flex; align-items: center; }
      .mega { position: fixed; left: 0; right: 0; top: calc(var(--header-h) + 38px); background: var(--white); border-top: 1px solid var(--line); box-shadow: var(--shadow-l); opacity: 0; visibility: hidden; transform: translateY(8px); transition: all var(--t-med) var(--ease); }
      .header.scrolled .mega { top: var(--header-h); }
      .has-mega:hover .mega, .has-mega:focus-within .mega { opacity: 1; visibility: visible; transform: none; }
      .mega-in { display: grid; grid-template-columns: 240px repeat(3, 1fr); gap: 32px; padding-block: 36px; }
      .mega h6, .footer h6 { margin: 0 0 18px; font-size: 10.5px; font-weight: 500; letter-spacing: 0.26em; text-transform: uppercase; color: var(--champagne-deep); }
      .mega .ml { display: block; padding: 7px 0; font-size: 14px; letter-spacing: 0; text-transform: none; }
      .mega .ml::after { display: none; } .mega .ml:hover { color: var(--champagne-deep); padding-left: 6px; transition: all var(--t-fast); }
      .mega-card { display: block; text-transform: none !important; letter-spacing: 0 !important; }
      .mega-card::after { display: none; }
      .mega-card app-art { margin-bottom: 12px; transition: opacity var(--t-med); }
      .mega-card:hover app-art { opacity: .88; }
      .mega-card span { font-family: var(--font-display); font-size: 1.05rem; }

      main { min-height: 60vh; display: block; }

      .footer { background: var(--charcoal); color: #cfc7bb; padding-top: 80px; font-size: 14px; }
      .f-top { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr 1.2fr; gap: 40px; padding-bottom: 64px; }
      .f-top a { display: block; padding: 5px 0; color: #cfc7bb; transition: color var(--t-fast); } .f-top a:hover { color: var(--champagne); }
      .f-top .logo { padding: 0; } .tag { font-family: var(--font-display); font-style: italic; font-size: 1.2rem; color: var(--ivory); margin: 24px 0 12px; }
      .small { font-size: 13px; line-height: 1.7; margin-bottom: 10px; }
      .social { display: flex; gap: 8px; margin-top: 18px; } .social a { width: 42px; height: 42px; border: 1px solid #4a4540; display: grid; place-items: center; padding: 0; border-radius: 50%; } .social a:hover { border-color: var(--champagne); }
      .link.light { color: var(--ivory); margin-top: 8px; }
      .f-bottom { display: flex; justify-content: space-between; gap: 20px; flex-wrap: wrap; padding-block: 26px; border-top: 1px solid #3b3733; font-size: 12px; color: #988f82; }
      .f-bottom nav { display: flex; gap: 22px; flex-wrap: wrap; } .f-bottom a:hover { color: var(--champagne); }

      .search { position: fixed; inset: 0; z-index: 250; background: rgba(37,37,37,.45); animation: fade var(--t-med); }
      .search-in { background: var(--ivory); padding: 28px 0 40px; animation: rise var(--t-med) var(--ease); max-height: 90vh; overflow: auto; }
      .s-field { display: flex; align-items: center; gap: 16px; border-bottom: 1px solid var(--charcoal); padding-bottom: 10px; }
      .s-field input { flex: 1; border: 0; background: transparent; font-family: var(--font-display); font-size: clamp(1.4rem, 3vw, 2rem); outline: none; min-width: 0; }
      .s-quick { padding-top: 28px; } .s-results { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 20px; padding-top: 28px; }
      .s-item { display: grid; gap: 8px; font-size: 13px; } .s-item small { color: var(--ink-3); } .s-item:hover span { color: var(--champagne-deep); }

      .scrim { position: fixed; inset: 0; z-index: 260; background: rgba(37,37,37,.5); animation: fade var(--t-med); }
      .drawer { position: fixed; z-index: 270; top: 0; right: 0; bottom: 0; width: min(440px, 100vw); background: var(--ivory); display: flex; flex-direction: column; box-shadow: var(--shadow-l); animation: slide var(--t-med) var(--ease); }
      .drawer.left { right: auto; left: 0; animation-name: slideL; }
      @keyframes slide { from { transform: translateX(100%); } to { transform: none; } }
      @keyframes slideL { from { transform: translateX(-100%); } to { transform: none; } }
      .drawer > header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px 14px 28px; border-bottom: 1px solid var(--line); }
      .drawer h3 { margin: 0; font-size: 1.5rem; } .drawer h3 small { font-family: var(--font-body); font-size: 13px; color: var(--ink-3); }
      .ship { padding: 16px 28px; font-size: 13px; background: var(--champagne-soft); } .ship i { display: block; height: 3px; background: rgba(0,0,0,.08); margin-top: 10px; } .ship u { display: block; height: 100%; background: var(--charcoal); transition: width var(--t-med); }
      .lines { flex: 1; overflow: auto; padding: 8px 28px; }
      .line { display: grid; grid-template-columns: 84px 1fr 28px; gap: 16px; padding: 18px 0; border-bottom: 1px solid var(--line); }
      .line .n { font-family: var(--font-display); font-size: 1.05rem; line-height: 1.25; } .line .m { font-size: 12.5px; color: var(--ink-3); margin: 4px 0 12px; }
      .qty { display: inline-flex; align-items: center; border: 1px solid var(--line-strong); } .qty button { width: 32px; height: 32px; border: 0; background: transparent; display: grid; place-items: center; } .qty button:hover { background: var(--ivory-2); } .qty span { min-width: 30px; text-align: center; font-size: 13px; }
      .rm { align-self: start; border: 0; background: transparent; color: var(--ink-3); padding: 4px; } .rm:hover { color: var(--ink); }
      .drawer footer { padding: 20px 28px 28px; border-top: 1px solid var(--line); display: grid; gap: 10px; background: var(--white); }
      .drawer footer p { margin: 0 0 6px; }
      .empty { padding: 64px 28px; text-align: center; display: grid; gap: 12px; justify-items: center; }
      .m-nav { flex: 1; overflow: auto; padding: 20px 28px; display: grid; align-content: start; gap: 4px; }
      .m-nav a:not(.btn) { padding: 10px 0; font-family: var(--font-display); font-size: 1.35rem; } .m-nav a.sub { font-family: var(--font-body); font-size: 14px; padding: 5px 0 5px 16px; color: var(--ink-2); } .m-nav .btn { margin-bottom: 14px; }

      @media (max-width: 1100px) {
        .nav.left { display: none; } .burger { display: grid; } .bar { grid-template-columns: 1fr auto 1fr; }
        .book { display: none; }
        .f-top { grid-template-columns: 1fr 1fr 1fr; } .f-brand { grid-column: 1 / -1; }
      }
      @media (max-width: 620px) {
        :host { --header-h: 64px; } .logo span { font-size: 24px; } .hide-s { display: none; } .announce .msg { font-size: 10.5px; letter-spacing: 0.04em; }
        .f-top { grid-template-columns: 1fr 1fr; gap: 28px; padding-bottom: 40px; } .f-bottom { flex-direction: column; }
      }
    `,
  ],
})
export class PublicLayoutComponent {
  i18n = inject(I18nService);
  cart = inject(CartService);
  wl = inject(WishlistService);
  private router = inject(Router);

  Math = Math;
  scrolled = signal(false);
  menuOpen = signal(false);
  searchOpen = signal(false);
  query = signal('');
  main = viewChild<ElementRef<HTMLElement>>('main');

  shopCats = CATEGORIES.filter((c) => c.id !== 'custom');
  megaCats = [CATEGORIES[0], CATEGORIES[1], CATEGORIES[5]];
  popular = ['Kurti', 'Three piece', 'Eid', 'Jacquard', 'Georgette', 'Gown'];

  results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (q.length < 2) return [];
    return PRODUCTS.filter((p) => (p.name + ' ' + p.fabric + ' ' + p.occasion + ' ' + p.category).toLowerCase().includes(q)).slice(0, 8);
  });

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      const el = this.main()?.nativeElement;
      if (el) { el.classList.remove('page-enter'); void el.offsetWidth; el.classList.add('page-enter'); }
      this.menuOpen.set(false);
      this.searchOpen.set(false);
    });
  }

  qp(link: string): Record<string, string> {
    const q = link.split('?')[1];
    return q ? Object.fromEntries(new URLSearchParams(q)) : {};
  }
  openSearch(): void {
    this.searchOpen.set(true);
    setTimeout(() => (document.querySelector('.s-field input') as HTMLInputElement | null)?.focus(), 50);
  }
  goSearch(): void {
    this.router.navigate(['/shop'], { queryParams: { q: this.query() } });
    this.searchOpen.set(false);
  }
  @HostListener('window:scroll') onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
  @HostListener('document:keydown.escape') onEsc(): void {
    this.searchOpen.set(false);
    this.cart.drawerOpen.set(false);
    this.menuOpen.set(false);
  }
}
