export function previewHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Unify Real Estate Team, brokered by eXp Realty</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Georgia, "Times New Roman", serif; color: #243041; background: #fbfaf7; }
    a { color: #0b57d0; }
    button, input { font-family: Georgia, serif !important; border-radius: 0 !important; background: #ece7df !important; color: #111 !important; }
    .top { background: #10283f; color: #fff; font-family: system-ui, sans-serif; font-size: 13px; padding: 8px 6vw; display: flex; justify-content: space-between; gap: 12px; }
    header.site { background: #fff; border-bottom: 1px solid #e6e0d6; padding: 18px 6vw; display: flex; justify-content: space-between; align-items: center; gap: 18px; }
    .logo { font-family: system-ui, sans-serif; font-weight: 750; font-size: 20px; color: #10283f; }
    .logo small { display: block; font-weight: 600; font-size: 13px; color: #3e4754; }
    nav { display: flex; gap: 16px; font-family: system-ui, sans-serif; font-size: 14px; }
    nav a { color: #243041; text-decoration: none; }
    .hero { margin: 0; padding: 72px 6vw 64px; background: #1c3d5a; color: #fff; }
    .hero h1 { font-family: system-ui, sans-serif; font-weight: 680; font-size: clamp(32px, 5vw, 52px); line-height: 1.1; margin: 0 0 12px; max-width: 16ch; }
    .hero p { max-width: 46ch; font-size: 18px; }
    .search { margin-top: 22px; background: #fff; color: #243041; padding: 12px; display: flex; gap: 8px; max-width: 560px; }
    .search input { flex: 1; border: 1px solid #ddd; padding: 12px; }
    .search button { border: 0; padding: 0 16px; }
    .wrap { width: min(1080px, calc(100% - 12vw)); margin: 0 auto; }
    .section { padding: 48px 0; }
    .section h2 { font-family: system-ui, sans-serif; color: #10283f; margin: 0 0 8px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .card { background: #fff; border: 1px solid #e6e0d6; }
    .photo { height: 140px; background: linear-gradient(160deg, #d7e2ea, #f3efe6); }
    .card div { padding: 14px; font-family: system-ui, sans-serif; }
    .card h3 { margin: 0 0 6px; font-size: 18px; }
    .card p { margin: 0; color: #3e4754; }
    footer.site { background: #10283f; color: #fff; padding: 28px 6vw; font-family: system-ui, sans-serif; font-size: 14px; }
    footer.site p { margin: 0 0 6px; }
    @media (max-width: 800px) {
      nav { display: none; }
      .grid { grid-template-columns: 1fr; }
      .hero { padding: 48px 6vw; }
      .search { flex-direction: column; }
    }
  </style>
</head>
<body>
  <div class="top"><span>Preview shell</span><span>Team line (609) 757-9647 or the eXp Realty office at (866) 201-6210</span></div>
  <header class="site ast-primary-header">
    <div class="logo">Unify Real Estate Team<small>brokered by eXp Realty</small></div>
    <nav aria-label="Primary">
      <a href="#homes">Homes</a>
      <a href="#buyers">Buyers</a>
      <a href="#sellers">Sellers</a>
      <a href="#team">Our team</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <section class="hero elementor-section">
    <h1>Homes across central New Jersey</h1>
    <p>Unify Real Estate Team, brokered by eXp Realty, helps people buy, sell, and build a real estate career.</p>
    <form class="search" action="#homes">
      <input aria-label="Town" placeholder="Town or county">
      <button type="submit">Search</button>
    </form>
  </section>
  <main class="wrap section" id="homes">
    <h2>A few places to start</h2>
    <p>Sample cards on a WordPress style layout. Prices stay with an agent.</p>
    <div class="grid">
      <article class="card"><div class="photo"></div><div><h3>Hamilton</h3><p>Price on request</p></div></article>
      <article class="card"><div class="photo"></div><div><h3>Princeton</h3><p>Price on request</p></div></article>
      <article class="card"><div class="photo"></div><div><h3>Robbinsville</h3><p>Price on request</p></div></article>
    </div>
  </main>
  <footer class="site" id="contact">
    <p>Unify Real Estate Team, brokered by eXp Realty. Equal Housing Opportunity.</p>
    <p>Team line (609) 757-9647. eXp Realty office (866) 201-6210.</p>
  </footer>
  <script src="/widget.js" async></script>
</body>
</html>`;
}
