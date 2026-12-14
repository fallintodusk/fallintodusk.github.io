---
title: Official ALIS channels
permalink: /community/channels/
layout: single
classes: section-page
---

{% include custom/section-navigation.html menu="community" label="Community" %}

<div class="alis-channels">
  <section id="channels-title" aria-labelledby="page-title" data-channels>
    <p>Find ALIS updates, community accounts, and game listings.</p>

    <form class="alis-channels__controls" data-channel-controls hidden>
      <label class="visually-hidden" for="channel-search">Search platforms</label>
      <input id="channel-search" type="search" placeholder="Search platforms…">

      <button class="alis-channels__filter-toggle" type="button" aria-expanded="false" aria-controls="channel-filters" data-channel-filter-toggle>
        <span class="alis-channels__filter-icon" aria-hidden="true"></span>
        Filters
        <span class="alis-channels__filter-count" data-channel-filter-count hidden></span>
      </button>

      <div class="alis-channels__filters" id="channel-filters" hidden>
        <div>
          <label for="channel-type">Channel type</label>
          <select id="channel-type" name="channel_type">
            <option value="">All types</option>
            {% assign channel_types = site.data.channels.entries | map: 'description' | uniq | sort_natural %}
            {% for type in channel_types %}
            <option value="{{ type | escape }}">{{ type | escape }}</option>
            {% endfor %}
          </select>
        </div>
        <div>
          <label for="channel-network">Network</label>
          <select id="channel-network" name="network">
            <option value="">All networks</option>
            <option value="open">Open networks</option>
            {% for network in site.data.channels.networks %}
            <option value="{{ network[0] | escape }}">{{ network[1].label | escape }}</option>
            {% endfor %}
          </select>
        </div>
      </div>

      <label class="visually-hidden" for="channel-order">Sort channels</label>
      <select id="channel-order" class="alis-channels__sort">
        <option value="priority">Project priority</option>
        <option value="name">Platform name (A–Z)</option>
      </select>

      <div class="alis-channels__applied" data-channel-applied hidden>
        <span data-channel-filter-summary></span>
        <button type="button" data-channel-clear-filters>Clear filters</button>
      </div>
    </form>

    <p class="alis-channels__count" role="status" data-channel-count>{{ site.data.channels.entries.size }} channels</p>
    <ul class="alis-channels__list" role="list" data-channel-list>
      {% for channel in site.data.channels.entries %}
      {% assign channel_network = site.data.channels.networks[channel.network] %}
      <li class="alis-channels__row" id="{{ channel.id | escape }}"{% if channel.network %} data-network="{{ channel.network | escape }}"{% endif %}{% if channel_network.open %} data-open-network{% endif %}>
        <a class="alis-channels__destination" href="{{ channel.url | escape }}">
          <span class="alis-channels__details">
            <strong class="alis-channels__name">{{ channel.name | escape }}</strong>
            <span class="alis-channels__description">{{ channel.description | escape }}</span>
          </span>
          <span aria-hidden="true">↗</span>
        </a>
      </li>
      {% endfor %}
    </ul>

    <div class="alis-channels__empty" data-channel-empty hidden>
      <p>No channels match your filters.</p>
      <button type="button" class="btn btn--inverse" hidden>Clear search</button>
    </div>
  </section>

  <p class="alis-channels__trust"><a href="{{ '/trust/#signed-project-messages' | relative_url }}">Verify signed ALIS messages</a></p>
</div>

<script defer src="{{ '/assets/js/alis-channels.js' | relative_url }}"></script>
