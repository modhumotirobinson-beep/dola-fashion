export const ADM = `
  :host { display: block; }
  .ph { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; h1 { font-size: 1.9rem; margin: 0; } p { margin: 4px 0 0; color: var(--ink-3); font-size: 13.5px; } }
  .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; @media (max-width: 1200px) { grid-template-columns: repeat(2, 1fr); } @media (max-width: 520px) { grid-template-columns: 1fr; } }
  .kpi { background: var(--white); border: 1px solid var(--line); padding: 20px 22px; span { font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); } b { display: block; font-family: var(--font-display); font-weight: 400; font-size: 1.9rem; margin: 6px 0 2px; } small { font-size: 12px; color: var(--ink-3); } small.up { color: var(--ok); } small.down { color: var(--bad); } }
  .card { background: var(--white); border: 1px solid var(--line); padding: 22px 24px; h3 { font-size: 1.1rem; margin: 0 0 4px; font-family: var(--font-body); font-weight: 600; } .sub { font-size: 12.5px; color: var(--ink-3); margin: 0 0 16px; } }
  .two { display: grid; grid-template-columns: 1.6fr 1fr; gap: 16px; margin-top: 16px; @media (max-width: 1100px) { grid-template-columns: 1fr; } }
  .three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 16px; @media (max-width: 1100px) { grid-template-columns: 1fr; } }
  .toolbar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 16px; .input, .select { max-width: 280px; height: 40px; } }
  .tbl { background: var(--white); border: 1px solid var(--line); overflow: auto; table { margin: 0; } th { white-space: nowrap; } td { vertical-align: middle; } td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; } }
  .acts { display: flex; gap: 6px; justify-content: flex-end; }
  .legend { display: flex; gap: 16px; flex-wrap: wrap; font-size: 12px; color: var(--ink-2); i { display: inline-block; width: 10px; height: 10px; margin-right: 6px; border-radius: 2px; } }
  .feed li { display: grid; grid-template-columns: 8px 1fr auto; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 13px; &:last-child { border: 0; } &::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--champagne-deep); margin-top: 7px; } small { color: var(--ink-3); white-space: nowrap; } }
  .bar { height: 6px; background: var(--ivory-3); i { display: block; height: 100%; background: var(--charcoal); } }
`;
