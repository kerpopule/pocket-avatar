export const STYLE = `
:host { display: block; position: relative; aspect-ratio: 1; }
.box { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; font: 500 13px/1.4 system-ui, sans-serif; }
img, canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
canvas { transition: opacity .3s; }
:host(.clear) { aspect-ratio: auto; width: 100%; height: 100%; background: none; }
:host(.clear) canvas { object-fit: contain; object-position: 50% 100%; }
.made { position: absolute; left: 10px; bottom: 10px; padding: 3px 9px; border-radius: 99px; background: #0009; color: #fff; font-weight: 600; font-size: 11px; }
.i { position: absolute; right: 6px; bottom: 6px; width: 32px; height: 32px; border: 0; padding: 0; background: none; cursor: pointer; font: italic 600 13px/1 Georgia, serif; color: #fff; }
.i::before { content: ''; position: absolute; inset: 6px; border-radius: 50%; background: #0007; box-shadow: 0 0 0 1px #fff8; z-index: -1; }
.i { z-index: 1; } .i:focus-visible { outline: 2px solid #fff; border-radius: 50%; }
.card { position: absolute; right: 8px; bottom: 42px; z-index: 2; max-width: min(240px, 80%); padding: 10px 14px; border-radius: 12px; background: #fff; color: #1a1a1f; box-shadow: 0 6px 24px #0005; }
.card a { color: inherit; font-weight: 700; }
[hidden] { display: none !important; }
@media (prefers-reduced-motion: reduce) { canvas { transition: none; } }
`;
