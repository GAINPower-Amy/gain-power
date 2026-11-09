// Embeds for the two 2026 Post-Election Series fundraising pages.
// Paste the provider's embed code (an <iframe>, <form>, or <script> block) into the
// matching string below and it renders on that page automatically.
// Leave a string empty and the page shows its fallback link instead.

// DNC · Arena · GAIN Power lockup used at the top of the donate page.
export const SERIES_BANNER_URL =
  "https://base44.app/api/apps/698df6f8e4033c78a98bc691/files/mp/public/698df6f8e4033c78a98bc691/d9a5651bc_2026-post-election-series-email-header.png";

// ActBlue sponsorship form.
export const SPONSOR_EMBED_HTML = `
<script>function abConfigure(c) {window.actblueConfig = c}</script>
<script src="https://secure.actblue.com/cf/assets/actblue.js" async data-ab-source="snippet-20261109"></script>
<div data-ab-form
 data-ab-token="cgm1WcsLFALZdYRyM88DzLFr"
 data-ab-height="auto"
>
  <a href="https://secure.actblue.com/donate/sponsorpostelectionsupport">Donate</a>
</div>
`;

// ActBlue "Support the 2026 Post-Election Series" form.
export const DONATE_EMBED_HTML = `
<script>function abConfigure(c) {window.actblueConfig = c}</script>
<script src="https://secure.actblue.com/cf/assets/actblue.js" async data-ab-source="snippet-20261109"></script>
<div data-ab-form
 data-ab-token="DtBGHui5dnAdJAQa9RhF4Ppz"
 data-ab-height="600px"
 data-ab-refcode="site"
>
  <a href="https://secure.actblue.com/donate/campaignprofessionals">Donate</a>
</div>
`;

// Fallbacks used until an embed is pasted in.
export const SPONSOR_EMAIL = "amy@gainpower.org";
export const SPONSOR_FALLBACK_URL =
  "https://secure.actblue.com/donate/sponsorpostelectionsupport";
export const DONATE_FALLBACK_URL = "https://secure.actblue.com/donate/politicalpower";