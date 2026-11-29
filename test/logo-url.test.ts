import { describe, expect, it } from "vitest";
import { resolveLogoUrls, stripRocketCache } from "../src/logo-url";

const real = "https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/widget.js";
const cached = "https://www.sharifsells.com/wp-content/cache/min/1/wp-content/plugins/unify-ai-chat/assets/widget.js";

describe("logo urls", () => {
  it("prefers the logo URLs passed on the script tag", () => {
    const urls = resolveLogoUrls({
      scriptSrc: cached,
      logoUrl: "https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white.png",
      logo2xUrl: "https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white@2x.png",
    });
    expect(urls.src).toBe("https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white.png");
    expect(urls.src2x).toBe("https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white@2x.png");
  });

  it("strips a WP Rocket minify path before resolving the file next to widget.js", () => {
    expect(stripRocketCache(cached)).toBe(real);
    const urls = resolveLogoUrls({ scriptSrc: cached });
    expect(urls.src).toBe("https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white.png");
    expect(urls.src2x).toBe("https://www.sharifsells.com/wp-content/plugins/unify-ai-chat/assets/logo-white@2x.png");
    expect(urls.src).not.toContain("/cache/min/");
  });

  it("resolves from the script URL when the page is a different Unify site", () => {
    const urls = resolveLogoUrls({ scriptSrc: real });
    expect(urls.src).not.toContain("stunningnjhomes.com");
    expect(urls.src).toContain("/wp-content/plugins/unify-ai-chat/assets/logo-white.png");
  });
});
