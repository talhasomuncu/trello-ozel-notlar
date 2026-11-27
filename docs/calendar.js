const utf8 = new TextEncoder();

function escapeText(text) {
  return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;').replace(/,/g, '\\,');
}

// iCalendar folds at 75 octets, without splitting a UTF-8 character.
function fold(line) {
  let result = '';
  let width = 0;
  for (const char of line) {
    const bytes = utf8.encode(char).length;
    if (width + bytes > 75) {
      result += '\r\n ';
      width = 1;
    }
    result += char;
    width += bytes;
  }
  return result;
}

const stamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function calendarFile(card, note, date) {
  const title = escapeText(card.name);
  const body = escapeText(note.trim() + '\n\n' + card.url);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ozel Notlarim//TR',
    'BEGIN:VEVENT', 'UID:' + crypto.randomUUID() + '@ozel-notlarim',
    'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(date), 'DURATION:PT5M',
    'TRANSP:TRANSPARENT', 'CLASS:PRIVATE', 'SUMMARY:' + title, 'DESCRIPTION:' + body,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0S', 'DESCRIPTION:' + title,
    'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
