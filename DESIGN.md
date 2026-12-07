# Alokaa Design Direction

## Identity
- **Product**: Alokaa (Personal Finance Allocation & Reward PWA)
- **Design Read**: Personal finance allocation PWA (`Alokaa`) for daily Indonesian personal budgeters, in an elegant monochrome black-and-white Apple Liquid Glass visual language with a curved-bottom obsidian hero resting above an alabaster white canvas, dial `ENERGY 2 / RHYTHM 2 / MOTION 3`.
- **Dial**: `ENERGY 2 / RHYTHM 2 / MOTION 3`
- **Owner Override (R-37)**: User explicitly approved Apple Liquid Glass surfaces (floating navbar, stacked hero wallet cards, reward progress cards, custom dropdowns, modals), overriding R-10's 1-2 element cap while preserving WCAG AA contrast (R-25).

## Palette (R-29: Pure Monochrome Black, White & Platinum Neutrals)
- **Core 1 (Obsidian Hero Layer)**: `#08090B` to `#17191E` with soft silver-graphite radial lift `#343842` behind the stacked glass wallet card and reward progress showcase. Purpose (R-01): creates clear architectural separation where the curved-bottom dark hero floats cleanly over the white lower surface.
- **Core 2 (Alabaster Canvas & Crisp Surfaces)**: `#F5F5F7` page canvas, `#FFFFFF` cards, `#0B0C0F` primary ink, `#525660` secondary ink. All text strictly >= 4.5:1 WCAG AA contrast (R-25).
- **Accent (High-Contrast Ink & Silver Specular Rim)**: `#111216` primary controls on light surfaces and `#FFFFFF` primary controls on dark surfaces, paired with silver-white specular highlights for Liquid Glass depth.
- **Validation Alert Contrast**: `#9E1C2E` used strictly for form/storage error alerts so critical warnings remain unmistakable.

## Typography (R-06)
- **Typeface**: `Plus Jakarta Sans` (fallback `-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif`).
- **Reason**: Clean geometric clarity for Indonesian UI copy and crisp tabular numerals (`tabular-nums`) for Rupiah balances and progress tracking.

## Visual & Motion Decisions (R-31)
- **Layout (R-05)**: Curved-bottom dark obsidian hero (`rounded-b-[34px]`) floating above a clean white canvas, matching the user's reference image 2 silhouette while varying screen structure across Dashboard (stacked cards + quick actions + list), Reward (motivation photo + progress bar showing remaining savings + target cards), and Pengaturan (profile card + auto-split rules + preferences).
- **Icons (R-04)**: Custom handcrafted inline SVG icon set in `Icons.tsx`, zero Lucide defaults, zero decorative emoji.
- **Custom Dropdowns**: Zero native `<select>` elements; every selector uses `LiquidDropdown`.
- **Motion (R-19, MOTION 3)**: Tactile spring press/hover on all buttons, liquid specular sheen on interaction, sliding active navbar indicator, smooth progress bar fill transitions, and `prefers-reduced-motion: reduce` support (R-39).
- **Content Honesty (R-17, R-23, R-38)**: Starts completely empty with zero fabricated numbers, transactions, or photos; reward motivation photos and profile avatars are user-uploaded with honest placeholders until set.
