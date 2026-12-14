---
title: "Trust"
permalink: /trust/
layout: single
classes: [section-page, section-page--hide-title]
---

{% include custom/section-navigation.html menu="trust" label="Trust" %}
{% assign signing_fingerprint = '3B98 85F0 C2D8 D927 C27F AB58 F61A 5300 34CF B5E7' %}

<section markdown="1" data-section-panel>

Verify an ALIS release or a signed project message.
{: #trust }

## Release Verification

Match your release’s signing key to the fingerprint below. Then use the verification steps and files on the same build’s [GitHub release page](https://github.com/fallintodusk/alis/releases) to check the signature and confirm that the files match the signed checksums.

## Public Key

Fingerprint:

`{{ signing_fingerprint }}`

Download:

- [Download this key from keys.openpgp.org](https://keys.openpgp.org/vks/v1/by-fingerprint/{{ signing_fingerprint | remove: ' ' }})
- [Direct from fall.is](/assets/security/public-key.asc){: type="application/pgp-keys" }

Always check the fingerprint before trusting a downloaded key.

</section>

<section markdown="1" data-section-panel>

## Signed Project Messages

The same signing identity may authenticate important project messages published
through different channels. A valid signature proves control of the signing key;
always confirm the exact [key fingerprint](#public-key){: data-scroll-ignore="true" } and message bytes.

See the [official ALIS channels]({{ '/community/channels/' | relative_url }}) for current project accounts.

</section>

<section markdown="1" data-section-panel>

## Public Source

- [ALIS source repository](https://github.com/fallintodusk/alis)
- [Architecture documentation](https://github.com/fallintodusk/alis/tree/main/docs/architecture)

## License and Provenance

See the [ALIS Component License Policy](/license/) for reuse and provenance.

## Public Evidence

- [Development status]({{ '/status/' | relative_url }}) and [system documentation]({{ '/systems/' | relative_url }})

</section>

<section markdown="1" data-section-panel>

## Project Commitments

- No pay-to-win
- No predatory mechanics
- Privacy by default as design direction
- Transparency over secrecy
- No surprise relicensing

Read the full policies:

- [The Alis Pact](/pact/)
- [Contributing](/contributing/)
- [Trademarks](/trademarks/)

</section>
