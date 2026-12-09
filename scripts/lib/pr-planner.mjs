const work = /^(feature|fix|chore)\/.+/;
const cycle = /^release\/ciclo-[a-f0-9]{12}$/;

export function classifyRelease(branch, pulls, publishedShas) {
  const outgoing = pulls.filter((p) => p.head === branch && p.base === 'main');
  if (outgoing.some((p) => p.merged && publishedShas.includes(p.mergeSha))) return 'complete';
  if (outgoing.some((p) => p.merged)) return 'awaiting-publication';
  if (outgoing.some((p) => p.state === 'open')) return 'stabilizing';
  if (outgoing.some((p) => p.state === 'closed' && !p.merged)) return 'paused';
  const incoming = pulls.filter((p) => p.head === 'develop' && p.base === branch);
  if (incoming.some((p) => p.state === 'open')) return 'accumulating';
  if (incoming.some((p) => p.merged)) return 'stabilizing';
  if (incoming.some((p) => p.state === 'closed')) return 'paused';
  return cycle.test(branch) ? 'accumulating' : 'unmanaged';
}

export function planPullRequests(snapshot, event) {
  const { refs, pulls, publishedShas, differences } = snapshot;
  if (!refs.main || !refs.develop) throw new Error('main e develop precisam existir');
  const actions = [], notes = [];
  const changed = (base, head) => differences[`${base}...${head}`] === true;
  const open = (head, base, kind) => {
    if (!changed(base, head)) return;
    const previous = pulls.filter((p) => p.head === head && p.base === base).sort((a, b) => (b.number ?? 0) - (a.number ?? 0));
    if (previous.some((p) => p.state === 'open')) { notes.push(`PR já aberto: ${head} → ${base}`); return; }
    if (previous[0]?.state === 'closed' && !previous[0].merged) { notes.push(`PR fechado sem merge: ${head} → ${base}; reabertura manual necessária`); return; }
    actions.push({ type: 'open-draft', head, base, kind, expectedHead: refs[head], expectedBase: refs[base] });
  };

  if (event.deleted) return { actions, notes: ['Exclusão de branch: nenhuma ação'] };
  if (event.sha && refs[event.branch] !== event.sha) return { actions, notes: ['Evento obsoleto; nenhuma mutação'] };
  if (work.test(event.branch)) { open(event.branch, 'develop', 'work'); return { actions, notes }; }
  if (event.branch.startsWith('hotfix/')) {
    if (!publishedShas.includes(refs.main)) throw new Error('Hotfix exige main na revisão publicada; resolver entrega ainda não publicada primeiro');
    open(event.branch, 'main', 'hotfix');
    return { actions, notes };
  }
  if (event.branch !== 'develop' && event.branch !== 'main' && !event.branch.startsWith('release/')) return { actions, notes: ['Branch fora do fluxo automatizado'] };

  const active = Object.keys(refs).filter((b) => b.startsWith('release/')).map((branch) => ({ branch, phase: classifyRelease(branch, pulls, publishedShas) })).filter((r) => r.phase !== 'complete');
  if (active.length > 1) throw new Error('Mais de uma release ativa; nenhuma mutação será planejada');
  if (active[0]?.phase === 'unmanaged') throw new Error('Release sem histórico reconhecido; revisão manual necessária');
  if (event.branch === 'main') {
    open('main', 'develop', 'sync');
    if (active[0] && active[0].phase !== 'awaiting-publication') open('main', active[0].branch, 'sync');
    return { actions, notes };
  }

  if (!active.length) {
    if (event.branch === 'develop' && changed('main', 'develop')) {
      const branch = `release/ciclo-${refs.develop.slice(0, 12)}`;
      if (refs[branch]) throw new Error('Identidade de ciclo já utilizada; revisão manual necessária');
      actions.push({ type: 'create-cycle', branch, from: 'main', expectedFrom: refs.main });
      actions.push({ type: 'open-draft', head: 'develop', base: branch, kind: 'promotion', expectedHead: refs.develop, expectedBase: refs.main });
    }
    return { actions, notes };
  }

  const current = active[0];
  if (current.phase === 'paused' || current.phase === 'awaiting-publication') return { actions, notes: [`Ciclo ${current.phase}; decisão do mantenedor necessária`] };
  if (current.phase === 'accumulating') {
    // Recupera uma tentativa que criou a branch, mas falhou antes de abrir o PR.
    if (!pulls.some((p) => p.head === 'develop' && p.base === current.branch)) {
      if (refs[current.branch] !== refs.main) throw new Error('Branch de acumulação divergiu antes do PR; revisão manual necessária');
      open('develop', current.branch, 'promotion');
    }
    return { actions, notes };
  }
  open(current.branch, 'main', 'delivery');
  open(current.branch, 'develop', 'sync');
  return { actions, notes };
}
