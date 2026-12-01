export const INFO_STYLES = `
  :host { display: block; padding-bottom: 96px; }
  .hero { padding: clamp(48px, 7vw, 96px) 0 clamp(32px, 4vw, 56px); background: var(--white); border-bottom: 1px solid var(--line); h1 { margin-bottom: 14px; } .lead { margin: 0; max-width: 60ch; } }
  .body { padding-top: clamp(40px, 5vw, 72px); }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(32px, 6vw, 96px); align-items: center; @media (max-width: 860px) { grid-template-columns: 1fr; } }
  .prose { max-width: 70ch; p { color: var(--ink-2); font-size: 1.02rem; } h2 { font-size: 1.6rem; margin: 40px 0 10px; } }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin: 64px 0; padding: 40px 0; border-block: 1px solid var(--line-strong); text-align: center; @media (max-width: 700px) { grid-template-columns: repeat(2, 1fr); } b { display: block; font-family: var(--font-display); font-weight: 400; font-size: clamp(2rem, 4vw, 3rem); } span { font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); } }
  .vals { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; @media (max-width: 860px) { grid-template-columns: 1fr; } > div { padding: 32px; background: var(--white); border: 1px solid var(--line); } h4 { margin-bottom: 8px; } p { margin: 0; color: var(--ink-2); font-size: 14.5px; } }
  .dl { display: grid; gap: 0; div { display: grid; grid-template-columns: 130px 1fr; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); } dt { font-size: 11px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); padding-top: 3px; } dd { margin: 0; } }
`;
