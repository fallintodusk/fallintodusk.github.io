(() => {
  const directory = document.querySelector('[data-channels]');
  if (!directory) return;

  const controls = directory.querySelector('[data-channel-controls]');
  const search = controls.querySelector('#channel-search');
  const channelType = controls.elements.channel_type;
  const network = controls.elements.network;
  const order = controls.querySelector('#channel-order');
  const filterToggle = controls.querySelector('[data-channel-filter-toggle]');
  const filterCount = filterToggle.querySelector('[data-channel-filter-count]');
  const filterPanel = controls.querySelector('#channel-filters');
  const appliedFilters = controls.querySelector('[data-channel-applied]');
  const filterSummary = appliedFilters.querySelector('[data-channel-filter-summary]');
  const clearFilterButton = appliedFilters.querySelector('[data-channel-clear-filters]');
  const list = directory.querySelector('[data-channel-list]');
  const count = directory.querySelector('[data-channel-count]');
  const empty = directory.querySelector('[data-channel-empty]');
  const clearSearchButton = empty.querySelector('button');

  const entries = Array.from(list.children, (row) => ({
    row,
    name: row.querySelector('.alis-channels__name').textContent,
    searchText: row.querySelector('.alis-channels__details').textContent.replace(/\s+/g, ' ').toLowerCase(),
    type: row.querySelector('.alis-channels__description').textContent.trim(),
    network: row.dataset.network,
    isOpen: row.hasAttribute('data-open-network'),
  }));

  function filterChannels() {
    const query = search.value.trim().toLowerCase();
    const typeValue = channelType.value;
    const networkValue = network.value;
    let visible = 0;

    for (const entry of entries) {
      const matchesNetwork = !networkValue || entry.network === networkValue
        || (networkValue === 'open' && entry.isOpen);
      const matches = entry.searchText.includes(query)
        && (!typeValue || entry.type === typeValue)
        && matchesNetwork;
      entry.row.hidden = !matches;
      if (matches) visible += 1;
    }

    const result = `${visible} ${visible === 1 ? 'channel' : 'channels'}`;
    if (count.textContent !== result) count.textContent = result;
    empty.hidden = visible !== 0;
    clearSearchButton.hidden = !query;

    const selected = [channelType, network].filter((field) => field.value)
      .map((field) => field.selectedOptions[0].textContent);
    appliedFilters.hidden = selected.length === 0;
    filterSummary.textContent = selected.join(' · ');
    filterCount.hidden = selected.length === 0;
    filterCount.textContent = selected.length;
  }

  function sortChannels() {
    const sorted = order.value === 'name'
      ? [...entries].sort((a, b) => a.name.localeCompare(b.name, document.documentElement.lang))
      : entries;

    list.append(...sorted.map((entry) => entry.row));
  }

  function clearFilters() {
    channelType.value = '';
    network.value = '';
    filterChannels();
  }

  function showFilters(show) {
    filterPanel.hidden = !show;
    filterToggle.setAttribute('aria-expanded', String(show));
  }

  function revealLinkedChannel() {
    const target = entries.find((entry) => `#${entry.row.id}` === window.location.hash);
    if (target && target.row.hidden) {
      search.value = '';
      clearFilters();
      target.row.scrollIntoView();
    }
  }

  controls.addEventListener('submit', (event) => event.preventDefault());
  search.addEventListener('input', filterChannels);
  controls.addEventListener('change', (event) => {
    if (event.target === order) sortChannels();
    else filterChannels();
  });
  filterToggle.addEventListener('click', () => showFilters(filterPanel.hidden));
  controls.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || filterPanel.hidden) return;
    if (event.target !== filterToggle && !filterPanel.contains(event.target)) return;
    showFilters(false);
    filterToggle.focus();
  });
  clearFilterButton.addEventListener('click', () => {
    clearFilters();
    filterToggle.focus();
  });
  clearSearchButton.addEventListener('click', () => {
    search.value = '';
    filterChannels();
    search.focus();
  });
  window.addEventListener('hashchange', revealLinkedChannel);

  if (order.value === 'name') sortChannels();
  filterChannels();
  revealLinkedChannel();
  controls.hidden = false;
})();
