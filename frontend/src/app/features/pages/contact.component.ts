import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';
import { INFO_STYLES } from './info.styles';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero"><div class="container"><span class="eyebrow">Contact us</span><h1>We’d love to hear from you.</h1><p class="lead">Questions about an order, a fitting or a design? Send a note and we’ll reply within one working day.</p></div></section>
    <div class="container body"><div class="two" style="align-items:start">
      <div><dl class="dl"><div><dt>Boutique</dt><dd>Level 3, Jamuna Future Park, Kuril, Dhaka</dd></div><div><dt>Hours</dt><dd>Daily 10:00 – 22:00</dd></div><div><dt>Email</dt><dd>hello&#64;dolafashion.example</dd></div><div><dt>WhatsApp</dt><dd>Placeholder number — integration pending</dd></div></dl></div>
      @if (sent()) { <div class="panel box"><h3>Message received</h3><p>Thank you, {{ f.name }}. In production this creates a lead for our support team.</p><p class="demo-note">Preview: nothing was transmitted.</p></div> }
      @else {
      <form class="panel box" (ngSubmit)="send()" novalidate>
        <div class="form-grid">
          <div class="field"><label for="n">Name</label><input id="n" name="n" class="input" [(ngModel)]="f.name" [class.is-invalid]="err().name" />@if (err().name) { <span class="error">{{ err().name }}</span> }</div>
          <div class="field"><label for="e">Email or mobile</label><input id="e" name="e" class="input" [(ngModel)]="f.contact" [class.is-invalid]="err().contact" />@if (err().contact) { <span class="error">{{ err().contact }}</span> }</div>
          <div class="field full"><label for="t">Topic</label><select id="t" name="t" class="select" [(ngModel)]="f.topic"><option>Order or delivery</option><option>Custom tailoring</option><option>Alteration or return</option><option>Wholesale / collaboration</option><option>Something else</option></select></div>
          <div class="field full"><label for="m">Message</label><textarea id="m" name="m" class="textarea" rows="5" [(ngModel)]="f.msg" [class.is-invalid]="err().msg"></textarea>@if (err().msg) { <span class="error">{{ err().msg }}</span> }</div>
        </div>
        <button class="btn" type="submit">Send message</button>
      </form> }
    </div></div>`,
  styles: [INFO_STYLES, `.box { padding: clamp(24px, 3vw, 40px); }`],
})
export class ContactComponent {
  private toast = inject(ToastService);
  f = { name: '', contact: '', topic: 'Order or delivery', msg: '' };
  err = signal<Partial<Record<'name' | 'contact' | 'msg', string>>>({});
  sent = signal(false);
  send(): void {
    const e: Partial<Record<'name' | 'contact' | 'msg', string>> = {};
    if (this.f.name.trim().length < 2) e['name'] = 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(this.f.contact) && !/^(?:\+?88)?01[3-9]\d{8}$/.test(this.f.contact.replace(/[\s-]/g, ''))) e['contact'] = 'Enter a valid email or mobile number.';
    if (this.f.msg.trim().length < 10) e['msg'] = 'Please write at least a short sentence.';
    this.err.set(e);
    if (Object.keys(e).length) { this.toast.show('Please complete the highlighted fields.', 'warn'); return; }
    this.sent.set(true);
  }
}
