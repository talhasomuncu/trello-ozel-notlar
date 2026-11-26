const RELEASE = '20261126-reminders';
const ICON = new URL('icon.svg', window.location.href).href;
window.TrelloPowerUp.initialize({
  'card-back-section': (t) => {
    if (!t.isMemberSignedIn()) return null;
    return {
      title: 'Özel Notlarım',
      icon: new URL('icon.svg', window.location.href).href,
      content: {
        type: 'iframe',
        url: t.signUrl(`./editor.html?embedded=1&v=${RELEASE}`),
        height: 560,
      },
    };
  },
  'card-buttons': () => [{
    icon: new URL('icon.svg', window.location.href).href,
    text: 'Özel Notlarım',
    condition: 'signedIn',
    callback: (t) => t.popup({
      title: 'Özel Notlarım',
      url: `./editor.html?v=${RELEASE}`,
      height: 560,
    }),
  }],
  'card-badges': async (t) => {
    if (!t.isMemberSignedIn()) return [];
    try {
      const value = await t.get('card', 'private', 'personalNotes', null);
      const content = value && (value.note?.trim() || value.nextStep?.trim() ||
        (value.priority && value.priority !== 'normal') || value.items?.some(item => item.text?.trim()));
      const badges = content ? [{ icon: ICON, text: 'Özel notum var', color: 'blue' }] : [];
      if (value?.reminders?.length) {
        const first = Math.min(...value.reminders);
        badges.push({ dynamic: () => {
          const now = new Date();
          const date = new Date(first);
          if (date <= now) return { text: '🔔 Hatırlatma zamanı', color: 'red', refresh: 3600 };
          const today = date.toDateString() === now.toDateString();
          const label = today ? 'Bugün' : date.toLocaleDateString('tr-TR');
          const time = date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
          const midnight = new Date(now).setHours(24, 0, 0, 0);
          const refresh = Math.max(10, Math.ceil((Math.min(first, midnight) - now.getTime()) / 1000));
          return { text: `🔔 ${label} ${time}`, color: today ? 'yellow' : 'sky', refresh };
        } });
      }
      return badges;
    } catch { return []; }
  },
  'board-buttons': () => [{
    icon: { dark: ICON, light: ICON }, text: 'Özel Notlarım', condition: 'signedIn',
    callback: t => t.modal({ title: 'Bu panodaki özel notlarım', url: `./board.html?v=${RELEASE}`, height: 640, fullscreen: false }),
  }],
});
