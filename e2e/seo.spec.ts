import { expect, test } from "@playwright/test";

test.skip(({ viewport }) => (viewport?.width ?? 0) < 600, "SEO checks are viewport independent");

test("robots.txt points to the sitemap and blocks private areas", async ({ request }) => {
  const res = await request.get("/robots.txt");
  expect(res.ok()).toBeTruthy();
  const body = await res.text();
  expect(body).toContain("Sitemap:");
  expect(body).toContain("Disallow: /admin");
});

test("sitemap.xml lists the key public pages", async ({ request }) => {
  const res = await request.get("/sitemap.xml");
  expect(res.ok()).toBeTruthy();
  const body = await res.text();
  for (const p of ["/find-teachers", "/resources", "/arena"]) expect(body).toContain(p);
});

for (const [path, title] of [
  ["/", "Leatha"],
  ["/find-teachers", "Find Teachers"],
  ["/resources", "Resources"],
  ["/arena", "Arena"],
] as const) {
  test(`${path} has a server-rendered title, description, canonical and social image`, async ({
    request,
  }) => {
    const html = await (await request.get(path)).text();
    expect(html).toMatch(new RegExp(`<title>[^<]*${title}`));
    expect(html).toContain('name="description"');
    expect(html).toContain('rel="canonical"');
    expect(html).toContain("/og-image.png");
    expect((html.match(/<title>/g) ?? []).length).toBe(1);
  });
}

test("private pages are noindex", async ({ request }) => {
  const html = await (await request.get("/auth")).text();
  expect(html).toContain("noindex");
});

test("og-image is served", async ({ request }) => {
  const res = await request.get("/og-image.png");
  expect(res.ok()).toBeTruthy();
  expect(res.headers()["content-type"]).toContain("image/png");
});
