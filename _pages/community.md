---
title: "Community"
permalink: /community/
layout: single
classes: [section-page, section-page--hide-title]
---

{% include custom/section-navigation.html menu="community" label="Community" %}

<section markdown="1" data-section-panel>

Join the community, test the current build, or contribute to ALIS.
{: #community }

{% assign discord = site.data.channels.entries | where: 'id', 'discord' | first %}
{% assign substack = site.data.channels.entries | where: 'id', 'substack' | first %}

## Start Here

Choose the path that fits what you can do today.

- [Open the GitHub Start Here discussion](https://github.com/fallintodusk/alis/discussions/1){: .btn .btn--primary target="_blank" rel="noopener" }
- [Play / Test](/play/){: .btn .btn--inverse }
- [Join Discord]({{ discord.url }}){: .btn .btn--inverse target="_blank" rel="noopener" }

## Newsletter
{: #follow-updates }

- [Subscribe by email]({{ substack.url }}){: .btn .btn--primary target="_blank" rel="noopener" }
- [Newsletter RSS]({{ substack.rss }}){: .btn .btn--inverse target="_blank" rel="noopener" }

</section>

<section markdown="1" data-section-panel>

## Contribute

ALIS welcomes issues, reviews, and contributions. Developers, testers, artists,
writers, translators, server operators, and survival-game players can all help.
The contribution process and applicable terms live in the main guide.

- [Browse issues](https://github.com/fallintodusk/alis/issues){: target="_blank" rel="noopener" }
- [Contributing guide](/contributing/)

</section>

<section markdown="1" data-section-panel>

## Hosting and Governance

Community-hosted dedicated servers and open project governance are [future milestones]({{ '/status/#long-term' | relative_url }}). The [ALIS Pact](/pact/) sets the commitments that guide this work.

</section>
