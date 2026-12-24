---
title: "Press"
permalink: /press/
layout: default
---

{% capture document %}
# Press

## Facts

| Field | Value |
|---|---|
| Title | ALIS |
| Tagline | Learn. Survive. Connect. |
| Developer | ALIS Project |
| Genre | Survival simulation, open world, post-apocalyptic, real-geography |
| Platform | Windows prototype |
| Engine | Unreal Engine 5. Exact version is declared in [Alis.uproject](https://github.com/fallintodusk/alis/blob/main/Alis.uproject) |
| License policy | https://fall.is/license/ |
| Website | https://fall.is/ |

## Description

ALIS is an open-source UE5 survival simulation using geospatial data for terrain, roads, building placement and lighting, alongside MET-based human metabolism and data-driven architectural composition.

[Explore the systems]({{ '/systems/' | relative_url }})

## Assets

{% assign game_trailer = site.data.videos | where: 'id', 'trailer' | first %}
{% assign levelport = site.data.channels.entries | where: 'id', 'levelport' | first %}
- [Trailer on YouTube]({{ game_trailer.url }}){: target="_blank" rel="noopener" }
- [Published game screenshots on LevelPort]({{ levelport.url }})
- [ALIS logo (PNG)](https://drive.google.com/uc?export=view&id=1LGylB1Ga_VFsXwh64utXxujp8rHlfrXW)
- [Play / develop](/play/)
- [Release verification](/trust/)

## Contact

- **Press / outreach** -- <!--email_off--><fallintodusk-press@proton.me><!--/email_off-->
- **Fallback** -- <!--email_off--><fallintodusk@proton.me><!--/email_off-->

Both are project-level Proton addresses, not personal mailboxes. Use the press address as the canonical channel; the fallback is for cases when the press address is unreachable.
{% endcapture %}
{% include custom/document-page.html markdown=document %}
