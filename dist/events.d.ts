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
/**
 * What an event touches, by the game's own rule texts (TextMap "<name>: Event
 * Rules"): Abundance = Domains of Mastery and Forgery, multiplied, with every
 * reward option available all week; Mastery = Domains of Mastery; Favor =
 * Domains of Blessing (artifacts); Wealth = Blossoms of Wealth (Mora);
 * Revelation = Blossoms of Revelation (character EXP); Ley Line Overflow =
 * both blossoms.
 */
export type DomainEventKind = 'abundance' | 'mastery' | 'favor' | 'wealth' | 'revelation' | 'leyLine';
export interface DomainEventEffect {
    /** The event's English name, as the game writes it. */
    name: string;
    /** Domains of Mastery (talent books) give multiplied rewards. */
    talent: boolean;
    /** Domains of Forgery (weapon materials) give multiplied rewards. */
    weapon: boolean;
    /** Domains of Blessing (artifacts) give multiplied rewards. */
    artifact: boolean;
    /** Blossoms of Wealth (Mora) give multiplied rewards. */
    mora: boolean;
    /** Blossoms of Revelation (character EXP) give multiplied rewards. */
    exp: boolean;
    /** Every talent book and weapon material is on offer every day, as on a Sunday. */
    allDomainsOpen: boolean;
}
export declare const DOMAIN_EVENT_EFFECTS: Readonly<Record<DomainEventKind, DomainEventEffect>>;
export declare const DOMAIN_EVENT_KINDS: DomainEventKind[];
export interface DomainEvent {
    kind: DomainEventKind;
    /** Start, server local time, `YYYY-MM-DDTHH:mm` (usually 04:00, the daily reset). */
    start: string;
    /** End (exclusive), server local time, `YYYY-MM-DDTHH:mm`. */
    end: string;
    /** Reward multiplier (2 = double), when known. */
    multiplier: number | null;
    /** Multiplied claims per day, when known. */
    dailyClaims: number | null;
    /** The game version it ran in ("7.0"). */
    version: string;
    /** Where the dates were read (an announcement or wiki page). */
    source: string;
}
/**
 * A server-local time as an instant: on `server` (its UTC offset), or in the
 * browser's own time zone without one (as `serverWeekday` does).
 */
export declare function serverLocalTime(text: string, server: string | null | undefined): number;
/** The events running at `now` on `server`, in file order. */
export declare function activeDomainEvents(events: readonly DomainEvent[], now: number, server: string | null | undefined): DomainEvent[];
/** Whether a running event opens every talent book and weapon material today. */
export declare function allDomainsOpen(events: readonly DomainEvent[], now: number, server: string | null | undefined): boolean;
/**
 * Reads `{ events: [...] }` (the override, or the compiled file). Each
 * problem is a message; a malformed event is left out.
 */
export declare function parseDomainEvents(json: unknown): {
    events: DomainEvent[];
    problems: string[];
};
/** The reset hour events start and end at, for checks. */
export declare const EVENT_RESET_HOUR = 4;
/** The compiled `data/domain-events.json`, parsed (problems dropped: the build already failed on any). */
export declare function loadDomainEvents(): Promise<DomainEvent[]>;
