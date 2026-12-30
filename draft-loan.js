(() => {
  function annotate() {
    for (const row of document.querySelectorAll('#pitch [data-roster-drag], #benchList [data-bench], #reserveList [data-roster-drag]')) {
      const player = state.players.find(p => p.id === (row.dataset.rosterDrag || row.dataset.bench));
      if (!player?.draftMatches) continue;
      const label = row.querySelector('.draft-count') || document.createElement('span');
      label.className = 'draft-count';
      label.textContent = 'События · ' + player.draftMatches + '/5';
      if (!label.parentNode) row.append(label);
    }
  }
  window.consumeDraftMatch = () => {
    const loans = state.players.filter(p => p.draftMatches > 0);
    if (!loans.length) return;
    const expired = new Set(loans.filter(p => --p.draftMatches === 0).map(p => p.id));
    if (expired.size) {
      state.players = state.players.filter(p => !expired.has(p.id));
      for (const key of ['bench','reserve']) state[key] = (state[key] || []).filter(id => !expired.has(id));
      const available = state.players.filter(p => !state.startingXI.includes(p.id));
      state.startingXI = state.startingXI.flatMap(id => {
        if (!expired.has(id)) return [id];
        const player = available.shift();
        if (!player) return [];
        state.bench = state.bench.filter(id => id !== player.id);
        state.reserve = state.reserve.filter(id => id !== player.id);
        return [player.id];
      });
      toast('Аренда драфтовой карточки закончилась.');
    }
    save();
    drawSquad();
    renderAll();
  };
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-sell]');
    if (!button || !state.players.some(p => p.id === button.dataset.sell && p.draftMatches > 0)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    toast('Драфтовую карточку нельзя продать.');
  }, true);
  let queued = false;
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; observer.disconnect(); annotate(); observe(); });
  });
  const observe = () => observer.observe(document.querySelector('#squad'), {childList:true,subtree:true});
  annotate();
  observe();
})();
