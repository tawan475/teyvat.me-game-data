/**
 * Domain events: the limited-time "Overflowing …" events that multiply the
 * rewards of some domains or ley lines, and the one that opens every Domain
 * of Mastery and Forgery reward on every day ("Overflowing Abundance": like a
 * Sunday all week). Hand-kept from the game's announcements and published
 * as `data/domain-events.json`. The game data has the
 * events' rule texts but not their dates: the server sends those.
 *
 * Times are the server's local time, as the game announces them ("04:00
 * server time"): an event runs at the same local hours on every server. A
 * missing event is "no event", never a guess; apps may add windows of their
 * own (an announcement this file has not caught up with) through the same
 * `activeDomainEvents`.
 *
 * One parser for everyone: apps load the compiled file with
 * `loadDomainEvents()`, the build validates the override with
 * `parseDomainEvents()` and fails on any problem.
 */
import { RESET_HOUR, SERVER_UTC_OFFSET } from "./planner-math.js";
export const DOMAIN_EVENT_EFFECTS = {
    abundance: {
        name: 'Overflowing Abundance',
        talent: true,
        weapon: true,
        artifact: false,
        mora: false,
        exp: false,
        allDomainsOpen: true,
    },
    mastery: {
        name: 'Overflowing Mastery',
        talent: true,
        weapon: false,
        artifact: false,
        mora: false,
        exp: false,
        allDomainsOpen: false,
    },
    favor: {
        name: 'Overflowing Favor',
        talent: false,
        weapon: false,
        artifact: true,
        mora: false,
        exp: false,
        allDomainsOpen: false,
    },
    wealth: {
        name: 'Overflowing Wealth',
        talent: false,
        weapon: false,
        artifact: false,
        mora: true,
        exp: false,
        allDomainsOpen: false,
    },
    revelation: {
        name: 'Overflowing Revelation',
        talent: false,
        weapon: false,
        artifact: false,
        mora: false,
        exp: true,
        allDomainsOpen: false,
    },
    leyLine: {
        name: 'Ley Line Overflow',
        talent: false,
        weapon: false,
        artifact: false,
        mora: true,
        exp: true,
        allDomainsOpen: false,
    },
};
export const DOMAIN_EVENT_KINDS = Object.keys(DOMAIN_EVENT_EFFECTS);
const LOCAL_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;
/** `YYYY-MM-DDTHH:mm` as its parts, or null when malformed or not a real time. */
function parseLocal(text) {
    if (typeof text !== 'string')
        return null;
    const match = LOCAL_TIME.exec(text);
    if (!match)
        return null;
    const [y, mo, d, h, mi] = match.slice(1).map(Number);
    const date = new Date(Date.UTC(y, mo - 1, d, h, mi));
    if (date.getUTCFullYear() !== y ||
        date.getUTCMonth() !== mo - 1 ||
        date.getUTCDate() !== d ||
        h > 23 ||
        mi > 59) {
        return null;
    }
    return [y, mo, d, h, mi];
}
/**
 * A server-local time as an instant: on `server` (its UTC offset), or in the
 * browser's own time zone without one (as `serverWeekday` does).
 */
export function serverLocalTime(text, server) {
    const parts = parseLocal(text);
    if (!parts)
        return Number.NaN;
    const [y, mo, d, h, mi] = parts;
    const offset = server && server in SERVER_UTC_OFFSET ? SERVER_UTC_OFFSET[server] : null;
    if (offset === null)
        return new Date(y, mo - 1, d, h, mi).getTime();
    return Date.UTC(y, mo - 1, d, h, mi) - offset * 3_600_000;
}
/** The events running at `now` on `server`, in file order. */
export function activeDomainEvents(events, now, server) {
    return events.filter((event) => serverLocalTime(event.start, server) <= now && now < serverLocalTime(event.end, server));
}
/** Whether a running event opens every talent book and weapon material today. */
export function allDomainsOpen(events, now, server) {
    return activeDomainEvents(events, now, server).some((event) => DOMAIN_EVENT_EFFECTS[event.kind].allDomainsOpen);
}
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
/**
 * Reads `{ events: [...] }` (the override, or the compiled file). Each
 * problem is a message; a malformed event is left out.
 */
export function parseDomainEvents(json) {
    const problems = [];
    const events = [];
    const list = isObject(json) ? json.events : undefined;
    if (!Array.isArray(list)) {
        return { events, problems: ['"events" must be a list'] };
    }
    list.forEach((row, i) => {
        const at = `events[${i}]`;
        if (!isObject(row)) {
            problems.push(`${at} must be an object`);
            return;
        }
        const kind = row.kind;
        if (typeof kind !== 'string' || !(kind in DOMAIN_EVENT_EFFECTS)) {
            problems.push(`${at}.kind must be one of ${DOMAIN_EVENT_KINDS.join(', ')}`);
            return;
        }
        const start = parseLocal(row.start);
        const end = parseLocal(row.end);
        if (!start || !end) {
            problems.push(`${at} needs "start" and "end" as YYYY-MM-DDTHH:mm (server time)`);
            return;
        }
        if (Date.UTC(...offsetMonth(start)) >= Date.UTC(...offsetMonth(end))) {
            problems.push(`${at} ends before it starts`);
            return;
        }
        const optional = (name) => {
            const value = row[name];
            if (value === undefined || value === null)
                return null;
            if (typeof value === 'number' && Number.isFinite(value) && value > 0)
                return value;
            problems.push(`${at}.${name} must be a positive number or null`);
            return null;
        };
        const text = (name) => {
            const value = row[name];
            if (typeof value === 'string' && value.trim())
                return value.trim();
            problems.push(`${at}.${name} is required`);
            return '';
        };
        events.push({
            kind: kind,
            start: row.start,
            end: row.end,
            multiplier: optional('multiplier'),
            dailyClaims: optional('dailyClaims'),
            version: text('version'),
            source: text('source'),
        });
    });
    return { events, problems };
}
/** Date.UTC arguments from parsed parts (month zero-based). */
function offsetMonth(parts) {
    const [y, mo, d, h, mi] = parts;
    return [y, mo - 1, d, h, mi];
}
/** The reset hour events start and end at, for checks. */
export const EVENT_RESET_HOUR = RESET_HOUR;
let loading;
/** The compiled `data/domain-events.json`, parsed (problems dropped: the build already failed on any). */
export function loadDomainEvents() {
    loading ??= import('../data/domain-events.json');
    return loading.then((module) => parseDomainEvents(module.default).events);
}
