/** What the business card offers to save into a phone's contacts. */
export interface VCardContact {
  name: string;
  /** The other language's name, so the contact is found whichever one the phone is searched in. */
  alternateName?: string | null;
  phones: readonly string[];
  whatsapp?: string | null;
  email?: string | null;
  address?: string | null;
  url: string;
  note?: string | null;
}

const CRLF = '\r\n';
const MAX_LINE_OCTETS = 75;

/** RFC 6350 §3.4: backslash, comma, semicolon and newlines are escaped in text values. */
export function escapeVCardText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/**
 * Long lines are folded at 75 octets with CRLF and a space (RFC 6350 §3.2). Bangla letters take three octets in
 * UTF-8, so the fold counts bytes and never splits a character.
 */
export function foldVCardLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = '';
  let octets = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = parts.length === 0 ? MAX_LINE_OCTETS : MAX_LINE_OCTETS - 1;
    if (octets + size > limit) {
      parts.push(current);
      current = '';
      octets = 0;
    }
    current += char;
    octets += size;
  }
  parts.push(current);
  return parts.join(`${CRLF} `);
}

/** Stored as 01XXXXXXXXX; a saved contact needs the +880 form to dial from abroad too. */
function internationalPhone(phone: string): string {
  return `+88${phone}`;
}

/** vCard 3.0, the version both Android and iOS import without asking. */
export function buildVCard(contact: VCardContact): string {
  const name = escapeVCardText(contact.name);
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${name}`, `N:${name};;;;`, `ORG:${name}`];
  if (contact.alternateName) lines.push(`NICKNAME:${escapeVCardText(contact.alternateName)}`);
  for (const phone of contact.phones) {
    lines.push(`TEL;TYPE=WORK,VOICE:${internationalPhone(phone)}`);
  }
  if (contact.whatsapp && !contact.phones.includes(contact.whatsapp)) {
    lines.push(`TEL;TYPE=CELL:${internationalPhone(contact.whatsapp)}`);
  }
  if (contact.email) lines.push(`EMAIL;TYPE=INTERNET,WORK:${escapeVCardText(contact.email)}`);
  if (contact.address) lines.push(`ADR;TYPE=WORK:;;${escapeVCardText(contact.address)};;;;BD`);
  lines.push(`URL:${contact.url}`);
  if (contact.note) lines.push(`NOTE:${escapeVCardText(contact.note)}`);
  lines.push('END:VCARD');
  return lines.map(foldVCardLine).join(CRLF) + CRLF;
}
