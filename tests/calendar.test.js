import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarFile } from '../public/calendar.js';

test('exports card title, multiline private note, final link and an alarm at local selection', () => {
  const card = {name: 'Numune, test; ' + 'ölç😊'.repeat(30), url: 'https://trello.com/c/abc'};
  const raw = calendarFile(card, 'İncele\nEND:VEVENT', new Date('2027-01-15T10:00:00+03:00'));
  for (const line of raw.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  const data = raw.replace(/\r\n /g, '');
  assert.ok(data.includes('SUMMARY:Numune\\, test\\; ' + 'ölç😊'.repeat(30)));
  assert.ok(data.includes('DESCRIPTION:İncele\\nEND:VEVENT\\n\\n' + card.url + '\r\n'));
  assert.ok(data.includes('DTSTART:20270115T070000Z'));
  assert.ok(data.includes('TRIGGER:PT0S'));
});
