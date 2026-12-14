# Site design guide

## Navigation and headings

The masthead identifies the current section. Section links sit directly beneath
it, follow the order in the [navigation data](../../_data/navigation.yml), and use
ordinary URLs and anchors. On section pages, the page title is available to
assistive technology and the active panel supplies the visible heading. With
JavaScript, the links support keyboard tab navigation and browser history. The
directory uses its own visible page title.

Footer documents each show one H1 from their Markdown. Front matter supplies the
browser title and search metadata. Use the [document include](../../_includes/custom/document-page.html)
with the theme's `default` layout to keep the shared reading column, masthead,
footer, and heading anchors.

## Footer and official channels

The [footer include](../../_includes/footer/custom.html) provides policy links,
follow links, the channel directory, and the feed. Keep policies and instructions
with their [documented page owners](../../AGENTS.md#content-coupling-rules).
Use the existing theme typography and accent styles for footer links. The
centered policy links wrap as a group on narrow screens.

The [channel catalog](../../_data/channels.yml) owns official account URLs and
permanent platform IDs. Footer configuration selects catalog IDs and supplies
labels and icons. Keep platform anchors stable when an account address changes.
The directory renders ordinary links on the server. Search, channel type,
network, and sorting enhance the list in the browser. The catalog order reflects
reviewed project priority.

## Content and media

Use a YAML list for post tags. Reuse existing names and use lowercase words
joined by hyphens for new tags. Each tag must have a unique archive anchor.

The [video catalog](../../_data/videos.yml) owns the homepage preview sources,
captions, and destinations. Keep the default preview and its link available
with JavaScript disabled. Use the [media encoding guidance](../../README.md#homepage-preview-media)
for preview files.

## Contact and privacy

Public contact links on Privacy, Data Deletion, and Press use direct `mailto:`
URLs with Cloudflare's per-address obfuscation exemption. Visitors can use these
links with scripts blocked. The [privacy policy](../../PRIVACY.md) describes the
site's cookie and analytics practices.

## Production acceptance

- Check navigation and heading hierarchy at desktop and mobile widths. Verify direct URLs, legacy anchors, and the links available with scripts blocked.
- Follow footer and directory destinations. Distinguish broken destinations from sign-in prompts, rate limits, and automated-access restrictions.
- Play the homepage clips and confirm the captions and video links follow the selected clip. Follow release verification references from [Trust](../../_pages/trust.md) to the signing key and release files.
- Allow Cloudflare's cookieless performance measurements. Check the homepage for Google Analytics, advertising trackers, and tracking cookies. The [homepage suite](../../test/homepage.cjs) covers recognized requests and cookie names.
- Run the [browser suite](../../test/) against the intended build. Production acceptance uses `https://fall.is/`.
