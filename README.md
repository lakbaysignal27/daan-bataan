# Daan Bataan

A mobile-first public road-report board for Bataan’s 11 municipalities and Balanga City.

**Project status:** MVP · **Coverage:** province-wide · **Cost to run:** free with GitHub Pages

Repository: [lakbaysignal27/daan-bataan](https://github.com/lakbaysignal27/daan-bataan)  
Expected site address after the first successful Pages deployment: [lakbaysignal27.github.io/daan-bataan](https://lakbaysignal27.github.io/daan-bataan/)

## What it shows

- The Roman Superhighway corridor and Bagac–Mariveles Road.
- A local-road summary for each of Bataan’s 12 LGUs.
- Report status, source and observation time. A report older than two hours returns to **unknown**.
- English and Tagalog labels, area and status filters, and a form that prepares report text for review.

The initial board is intentionally **unknown** throughout. This MVP does not connect to a consolidated official live road-status feed. It does not scrape social-media posts or treat missing information as an all-clear. A municipality summary does not cover every street. Community reports remain unverified until a moderator checks the source.

## Sources and limits

The Provincial Government of Bataan lists Abucay, Bagac, Balanga City, Dinalupihan, Hermosa, Limay, Mariveles, Morong, Orani, Orion, Pilar and Samal on its [City and Municipalities page](https://bataan.gov.ph/city-municipalities/). Its [Metro Bataan Development Office](https://bataan.gov.ph/departments/metro-bataan-development-office/) handles provincial transport and traffic management. The [PDRRMO](https://bataan.gov.ph/departments/provincial-disaster-risk-reduction-and-management-office/) publishes disaster-response information. [DPWH](https://www.dpwh.gov.ph/dpwh/) provides national road information.

Follow official instructions during emergencies. Bataan PDRRMO lists **0909-507-7158** and MBDA lists **(047) 613-8888** on their provincial department pages. Check the linked official page for current contact details.

## Local preview

Node.js 22 or newer is required. No package installation is needed.

```sh
node scripts/check-data.mjs
node scripts/build.mjs
node scripts/serve.mjs
```

Then open [http://localhost:4173](http://localhost:4173).

## GitHub Pages deployment

The public repository is `lakbaysignal27/daan-bataan`. The included workflow validates the data, builds `_site/` and deploys after each push to `main`. In **Settings → Pages**, choose **GitHub Actions** as the publishing source if GitHub has not enabled it automatically. Once the first run succeeds, the site should be available at the address above.

Add reviewed status records to `data/roads.json`. Any status other than `unknown` must include an HTTPS source link, observation time and moderator or agency in `verifiedBy`. The workflow does not automatically collect or verify road conditions. A moderator must check a source and update the JSON. Once deployed, `GITHUB_REPOSITORY` sets the repository link in the report dialog.

## Contributing

Use the road-report issue form in the repository. Include a public source and observation time. Do not post personal information, vehicle plates, private messages or unredacted reports. This board is informational only; it is not an emergency service or a guarantee that a road is passable.

## License

MIT. External links and source material keep their own terms.
