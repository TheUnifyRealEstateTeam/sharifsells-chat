# Sharifsells chat

AI chat widget for Unify Real Estate Team, brokered by eXp Realty. One Cloudflare Worker serves the chat on sharifsells.com, theunifyteam.com, and stunningnjhomes.com. The widget is one async script tag. The script, its CSS, the chat API, and lead delivery all come from that Worker.

Nothing in this repo has been deployed.

To host the same chat on SiteGround WordPress, with no DNS change, use the plugin in [wordpress-plugin/README.md](wordpress-plugin/README.md). The Worker code stays in this repo.

## What the visitor gets

A floating bubble at the bottom right. It works on desktop and mobile, uses a shadow DOM so the Astra and Elementor theme cannot restyle it, and does not load until the browser is idle. The assistant is clearly the team's AI. It answers buying, selling, and recruiting questions before it ever asks for a name or a phone. A short form is the fallback when Workers AI is unavailable.

The bubble is served only when the `FUB_API_KEY` secret is set, so the site cannot collect a lead the Worker cannot deliver.

## Deploy

You need a Cloudflare account with Workers and Workers AI available. Workers AI includes 10,000 neurons per day on the free allocation. This Worker does not call a paid API.

1. Install dependencies.

   ```bash
   npm install
   ```

2. Log Wrangler in to the account that should own the Worker.

   ```bash
   npx wrangler login
   ```

3. Turn on Workers AI for that account in the Cloudflare dashboard. The binding is already named `AI` in `wrangler.jsonc`. The model is `@cf/meta/llama-3.1-8b-instruct-fp8-fast`, set as `AI_MODEL`. Cloudflare's public catalog page for that id has returned "model not available" while the Workers AI pricing table still lists it and prices it in neurons. If a deploy or a live call returns "model not found", change `AI_MODEL` to the current free Llama 3.1 8B id and deploy again. Do not point this Worker at a billed third party model.

4. Store the Follow Up Boss API key as a secret. Wrangler prompts for the value so it is not saved in the repo. The request uses that key as the Basic auth username and an empty password.

   ```bash
   npx wrangler secret put FUB_API_KEY
   ```

5. Deploy.

   ```bash
   npx wrangler deploy
   ```

6. Copy the workers.dev URL Wrangler prints. In WordPress, open WPCode, add an HTML snippet, and run it site wide in the footer.

   ```html
   <script src="https://YOUR-WORKER.workers.dev/widget.js" async></script>
   ```

   Replace the host with the URL from the deploy. The script is async and lazy. It does not add analytics tags. If `window.dataLayer` already exists, a successful lead pushes `generate_lead` with `lead_type`.

`npx wrangler secret put` deploys a new version as soon as the secret is saved. Set the secret before you send real traffic, and do not run the deploy from this repository's pull request.

## Local preview

```bash
cp .dev.vars.example .dev.vars
npm run dev
```

Open `http://localhost:8787/preview`. The page is a WordPress style shell with Astra and Elementor class names and aggressive button styles, so you can see that the widget keeps its own look. `.dev.vars` is gitignored. The placeholder key lets the bubble render. It will not create a real Follow Up Boss lead.

`npm test` runs the payload and guardrail tests. `npm run typecheck` regenerates Worker types and checks them. `worker-configuration.d.ts` is generated and is not committed.

## Environment

| Name | Role |
| --- | --- |
| `FUB_API_KEY` | Secret. Follow Up Boss API key. Required before the bubble is served. |
| `FUB_SOURCE` | Fallback buyer and seller source when the page is not one of the three sites. On a known site the source is chosen from the host: `Sharifsells.com AI Chat`, `TheUnifyTeam.com AI Chat`, or `StunningNJHomes.com AI Chat`. |
| `FUB_SOURCE_RECRUITING` | Fallback recruiting source. On a known site it is the matching `AI Chat Recruiting` source. |
| `FUB_TAG_RECRUIT` | Person tag on recruiting leads. Default `Recruit`. |
| `FUB_SYSTEM` | `X-System` header and the event `system` field. Default `SharifsellsChat`. |
| `AI_MODEL` | Workers AI model id. |
| `ALLOWED_ORIGINS` | Comma separated origins. Default is sharifsells.com, theunifyteam.com, and stunningnjhomes.com, each with and without www. `http://localhost` and `http://127.0.0.1` are also accepted so local preview can call the API. |

## Routes

- `GET /widget.js` serves the widget, or a no-op comment when `FUB_API_KEY` is missing.
- `GET /widget.css` serves the same CSS the widget inlines into its shadow root.
- `POST /api/chat` answers one turn.
- `POST /api/lead` sends one lead to `https://api.followupboss.com/v1/events`.

Buyer events are `Property Inquiry` when a town, price range, or address was given, and `General Inquiry` otherwise. Seller events are `Seller Inquiry` and include the property address. Recruiting events are `General Inquiry` with the recruiting source and tag. The message includes intent, timeline, towns, price range when the visitor gave one, and the full transcript.

## Limits and lead checks

- 500 characters per visitor message.
- 10 visitor messages per signed session.
- 20 posts per IP per 10 minutes, enforced in the Worker with a sliding window. The Workers Rate Limiting binding only allows a 10 or 60 second period and is approximate per location, so `IP_RATE_LIMITER` is an extra burst gate of 20 posts per minute. A shared mobile network can trip an IP limit. Raise `LIMITS` in `src/limits.ts` if the team sees that.
- Leads need a name plus a phone or an email. A phone also needs the TCPA checkbox.
- The honeypot field must be empty. Submissions faster than 4 seconds, or older than a day, are refused.
- If Follow Up Boss does not return 200 or 201, the visitor sees a thank you plus the team line `(609) 757-9647` and the eXp Realty office `(866) 201-6210`. The Worker logs the status. There is no mailto link.

## Compliance copy

The exact header, greeting, consent line, and footer are in [COMPLIANCE.md](COMPLIANCE.md). Sample conversations are in [docs/sample-transcripts.md](docs/sample-transcripts.md).

The only phone numbers the assistant may give are the team line `(609) 757-9647` and the eXp Realty office `(866) 201-6210`.
