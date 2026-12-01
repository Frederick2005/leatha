import { expect, test } from "@playwright/test";

const THEMES = [
  "blue",
  "teal",
  "green",
  "purple",
  "red",
  "orange",
  "yellow",
  "pink",
  "indigo",
  "cyan",
  "neon-cyber",
  "sunset",
  "ocean",
  "forest",
  "midnight-gold",
];

// [foreground token, background token, minimum WCAG contrast]
const PAIRS: [string, string, number][] = [
  ["foreground", "background", 4.5],
  ["card-foreground", "card", 4.5],
  ["primary-foreground", "primary", 4.5],
  ["secondary-foreground", "secondary", 4.5],
  ["accent-foreground", "accent", 4.5],
  ["muted-foreground", "background", 4.5],
  ["destructive-foreground", "destructive", 4.5],
  ["success-foreground", "success", 4.5],
  ["warning-foreground", "warning", 4.5],
  // Links and primary text on the page background (large-text threshold).
  ["primary", "background", 3],
];

test.skip(({ viewport }) => (viewport?.width ?? 0) < 600, "theme tokens are viewport independent");

test("all 15 themes meet contrast in light and dark", async ({ page }) => {
  await page.goto("/");
  const failures = await page.evaluate(
    ({ themes, pairs }) => {
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const rgb = (token: string): [number, number, number] => {
        const probe = document.createElement("span");
        probe.style.color = `var(--${token})`;
        document.body.appendChild(probe);
        const resolved = getComputedStyle(probe).color;
        probe.remove();
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = "#000";
        ctx.fillStyle = resolved;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2]];
      };
      const lum = ([r, g, b]: [number, number, number]) => {
        const f = (c: number) => {
          const s = c / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const ratio = (a: [number, number, number], b: [number, number, number]) => {
        const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
      };
      const out: string[] = [];
      for (const theme of themes) {
        for (const dark of [false, true]) {
          document.documentElement.dataset.theme = theme;
          document.documentElement.classList.toggle("dark", dark);
          for (const [fg, bg, min] of pairs) {
            const r = ratio(rgb(fg), rgb(bg));
            if (r < min)
              out.push(
                `${theme}/${dark ? "dark" : "light"}: ${fg} on ${bg} = ${r.toFixed(2)} (< ${min})`,
              );
          }
        }
      }
      return out;
    },
    { themes: THEMES, pairs: PAIRS },
  );
  console.log(`${failures.length} contrast failures\n${failures.join("\n")}`);
  expect(failures).toEqual([]);
});
