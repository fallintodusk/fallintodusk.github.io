---
title: "Status"
permalink: /status/
layout: single
classes: [section-page, section-page--hide-title]
---

{% include custom/section-navigation.html menu="status" label="Project status" %}

<section markdown="1" data-section-panel>

## ALIS 3.0.0 · The World Breathes
{: #latest-release }

2 December 2026 · Windows prototype
{: #status }

- Both cities have rebuilt terrain, improved shorelines and crossings, and more detailed ground, roads, and building surfaces.
- Time of day follows each city's location and can be adjusted in the demo. Wind, bird calls, and flocks change the atmosphere as you explore.
- World builders can generate surfaces, audio, and visual effects from data, and update environmental effects independently of the world geometry.

[Play the Windows prototype]({{ '/play/' | relative_url }}){: .btn .btn--primary }
[Read the 3.0.0 release notes](https://github.com/fallintodusk/alis/releases/tag/v3.0.0){: .btn .btn--inverse }

</section>

<section markdown="1" data-section-panel>

## Implemented
{: #built }

The public source includes survival physiology, spatial inventory and equipment, dialogue, object interaction, and the Mind system. The world pipeline reconstructs real geography for streamed environments. [Systems]({{ '/systems/' | relative_url }}) covers the gameplay, world building, and loading architecture.

</section>

<section markdown="1" data-section-panel>

## In development
{: #in-progress }

Current work includes fitting generated buildings to terrain, improving player spawning in streamed areas, and making world loading more reliable.

{% assign github = site.data.channels.entries | where: 'id', 'github' | first %}
Follow project updates through the [official channels]({{ '/community/channels/' | relative_url }}) or browse the [public source on GitHub]({{ github.url }}).
{: #follow-development }

</section>

<section markdown="1" data-section-panel>

## Future milestones
{: #long-term }

- Expand the world to more real locations.
- Establish a supported multiplayer and community-hosting path, including dedicated server packages tested for public use.
- Set out how contributors can make decisions and maintain the project over time, guided by the [ALIS Pact]({{ '/pact/' | relative_url }}).

</section>
