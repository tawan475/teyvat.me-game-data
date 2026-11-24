/**
 * Shapes of the compiled files in `data/`.
 *
 * The game data build writes them, the loaders in
 * `./index.ts` read them. Rows are tuples so the files, and the chunks a
 * bundler makes from them, stay small; each file names its tuple columns in
 * `columns` so it can be read without this file (other consumers read the
 * JSON directly).
 *
 * Changing a shape means changing the writer, the loader and this file
 * together, and only by appending: consumers pin a release, and stored data
 * (goals, marks) refers to these keys and ids. Apps see the decoded objects
 * from `./index.ts`.
 */
/**
 * What a character's kit does for a team (a list kept by hand,
 * not from the game). Append-only: `healer` restores other party members' HP,
 * `shielder` gives the party a shield, `mainDps` deals its damage on the field,
 * `subDps` keeps dealing it (or applying its element) off the field, `support`
 * strengthens the party, weakens or gathers opponents, or restores Energy.
 */
export const ROLE_TAGS = ['healer', 'shielder', 'mainDps', 'subDps', 'support'];
