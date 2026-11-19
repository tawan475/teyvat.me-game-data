/**
 * Per-goal helpers over planner-math, pure and synchronous:
 *
 * - `raiseForTalents` / `clampTalents`: make a character target the game
 *   allows (talent levels need an ascension phase), for the goal editor;
 * - `goalStatus`: Seelie's three states per material of a goal: enough for
 *   all goals, enough for this goal alone, or short;
 * - `nextStep`: the furthest a goal can go right now with the stock (levels
 *   and ascensions first, then talents one level at a time).
 */
import { ascensionForTalents, characterRequirement, levelMilestones, normalizeLevel, planTotals, TALENTS, talentCap, weaponRequirement, } from "./planner-math.js";
// --- Valid targets ------------------------------------------------------------
/**
 * A character target with the ascension raised to what its talents need
 * (and the level with it, to that phase's starting cap). `raised` is the
 * phase it took, or null when the target was already valid. `table` is
 * `planner.talentAscension`.
 */
export function raiseForTalents(phases, target, table) {
    const need = Math.min(phases.length - 1, ascensionForTalents(target.talents, table));
    if (need <= target.ascension)
        return { target, raised: null };
    const lv = normalizeLevel(phases, target.level, need);
    return { target: { ...target, ...lv }, raised: need };
}
/** Talent levels lowered to what the target's ascension allows (the other way to fix a target). */
export function clampTalents(target, table) {
    const cap = (asc) => {
        if (table && table.length >= 10) {
            let level = 1;
            table.forEach((need, i) => {
                if (need <= asc)
                    level = Math.max(level, i + 1);
            });
            return level;
        }
        return talentCap(asc);
    };
    const max = cap(target.ascension);
    const talents = { ...target.talents };
    let clamped = false;
    for (const t of TALENTS) {
        if (talents[t] > max) {
            talents[t] = max;
            clamped = true;
        }
    }
    return { target: clamped ? { ...target, talents } : target, clamped };
}
const worst = (list) => list.includes('short') ? 'short' : list.includes('alone') ? 'alone' : 'all';
/**
 * Seelie's cost-tile colours for one goal. `all` is the plan's totals with
 * every active goal (the page has them already); without it they are
 * computed from `goals`. The goal counts as active either way.
 */
export function goalStatus(planner, goal, inventory, options = {}) {
    const self = { ...goal, active: true };
    const all = options.all && goal.active !== false
        ? options.all
        : planTotals(planner, [...(options.goals ?? []).filter((g) => g.id !== goal.id), self], inventory, options);
    const alone = planTotals(planner, [self], inventory, options);
    const state = (allMissing, aloneMissing) => allMissing === 0 ? 'all' : aloneMissing === 0 ? 'alone' : 'short';
    const items = new Map();
    for (const key of goal.requirement.items.keys()) {
        items.set(key, state(all.lines.get(key)?.missing ?? 0, alone.lines.get(key)?.missing ?? 0));
    }
    const r = goal.requirement;
    const characterExp = r.characterExp > 0 ? state(all.characterExp.missing, alone.characterExp.missing) : null;
    const weaponExp = r.weaponExp > 0 ? state(all.weaponExp.missing, alone.weaponExp.missing) : null;
    const mora = r.mora > 0 ? state(all.mora.missing, alone.mora.missing) : null;
    const every = [...items.values(), characterExp, weaponExp, mora].filter((s) => s !== null);
    return { items, characterExp, weaponExp, mora, overall: worst(every) };
}
/** The stock (crafting and the plan options included) covers a requirement on its own. */
export function affordable(planner, requirement, inventory, options = {}) {
    const totals = planTotals(planner, [{ id: 'step', requirement }], inventory, options);
    if (totals.characterExp.missing > 0 || totals.weaponExp.missing > 0 || totals.mora.missing > 0)
        return false;
    for (const line of totals.lines.values())
        if (line.missing > 0)
            return false;
    return true;
}
/**
 * How far a character goal can go now: level/ascension milestones in order
 * while the stock covers them (and the account's `ar` allows the ascension),
 * then talents one level at a time, round-robin (normal attack, skill,
 * burst), within the reached ascension's cap. Null when not even the first
 * step is affordable or the goal is done.
 */
export function nextCharacterStep(planner, key, current, target, inventory, options = {}) {
    const character = planner.characters.get(key);
    if (!character)
        return null;
    const phases = character.ascension;
    const table = planner.talentAscension;
    const goal = raiseForTalents(phases, target, table).target;
    const from = normalizeLevel(phases, current.level, current.ascension);
    const to = normalizeLevel(phases, goal.level, goal.ascension);
    let state = { ...from, talents: { ...current.talents } };
    let requirement = null;
    let stop = null;
    const cost = (s) => characterRequirement(planner, key, current, s, { talentCaps: false });
    const advance = (candidate) => {
        const r = cost(candidate);
        if (!r)
            return false;
        if (options.ar != null && (r.ar ?? 0) > options.ar) {
            stop = 'ar';
            return false;
        }
        if (!affordable(planner, r, inventory, options)) {
            stop ??= 'stock';
            return false;
        }
        state = candidate;
        requirement = r;
        return true;
    };
    const milestones = levelMilestones(phases).filter((m) => (m.ascension > from.ascension || (m.ascension === from.ascension && m.level > from.level)) &&
        (m.ascension < to.ascension || (m.ascension === to.ascension && m.level <= to.level)));
    // The target level itself when it isn't a milestone (level 85).
    if (!milestones.some((m) => m.level === to.level && m.ascension === to.ascension)) {
        if (to.level > from.level || to.ascension > from.ascension)
            milestones.push(to);
    }
    for (const m of milestones) {
        if (!advance({ ...state, level: m.level, ascension: m.ascension }))
            break;
    }
    let progressed = true;
    while (progressed) {
        progressed = false;
        for (const t of TALENTS) {
            const level = state.talents[t];
            if (level >= goal.talents[t])
                continue;
            if (ascensionForTalents({ ...state.talents, [t]: level + 1 }, table) > state.ascension)
                continue;
            if (advance({ ...state, talents: { ...state.talents, [t]: level + 1 } }))
                progressed = true;
        }
    }
    if (!requirement)
        return null;
    const full = state.level >= to.level &&
        state.ascension >= to.ascension &&
        TALENTS.every((t) => state.talents[t] >= goal.talents[t]);
    return { state, requirement, full, stop: full ? null : stop };
}
/** How far a weapon goal can go now: level/ascension milestones while the stock covers them. */
export function nextWeaponStep(planner, key, current, target, inventory, options = {}) {
    const weapon = planner.weapons.get(key);
    if (!weapon)
        return null;
    const phases = weapon.ascension;
    const from = normalizeLevel(phases, current.level, current.ascension);
    const to = normalizeLevel(phases, target.level, target.ascension);
    let state = { ...current, ...from };
    let requirement = null;
    let stop = null;
    const milestones = levelMilestones(phases).filter((m) => (m.ascension > from.ascension || (m.ascension === from.ascension && m.level > from.level)) &&
        (m.ascension < to.ascension || (m.ascension === to.ascension && m.level <= to.level)));
    if (!milestones.some((m) => m.level === to.level && m.ascension === to.ascension)) {
        if (to.level > from.level || to.ascension > from.ascension)
            milestones.push(to);
    }
    for (const m of milestones) {
        const candidate = { ...state, level: m.level, ascension: m.ascension };
        const r = weaponRequirement(planner, key, current, candidate);
        if (!r)
            break;
        if (options.ar != null && (r.ar ?? 0) > options.ar) {
            stop = 'ar';
            break;
        }
        if (!affordable(planner, r, inventory, options)) {
            stop = 'stock';
            break;
        }
        state = candidate;
        requirement = r;
    }
    if (!requirement)
        return null;
    const full = state.level >= to.level && state.ascension >= to.ascension;
    return { state, requirement, full, stop: full ? null : stop };
}
