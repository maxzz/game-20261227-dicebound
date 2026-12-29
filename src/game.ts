// Authoritative TypeScript source. scripts/compile.ts emits readable logic.js.
type Hero = {
    name: string;
    hp: number;
    max: number;
    bleed: number;
    weak: number;
    regen: number;
    regenTurns: number;
    focus: boolean;
    dice: number[];
    build: number;
};

type Move = { ability: number; die: number; target: number; card?: number; };

type Action = {
    type: string;
    builds?: number[];
    moves?: Move[];
    discard?: number;
    target?: number;
};

type State = {
    owner: string;
    seed: number;
    phase: string;
    round: number;
    active: number;
    heroes: Hero[];
    boss: {
        hp: number;
        max: number;
        bleed: number;
        exposed: number;
        stagger: number;
        disarmed: boolean;
    };
    deck: number[];
    discard: number[];
    removed: number[];
    revealed: number[];
    supplies: number;
    log: string[];
    last: string[];
};

//---------------------------------------------------------------------------

export const meta = { game: "Dicebound", minPlayers: 1, maxPlayers: 1 };

const names = ["Cleric", "Rogue", "Witch", "Knight"];
const cards = [
    "Sure Footing",
    "Second Wind",
    "Trip and Fall",
    "Against the Wall",
    "Hemorrhage",
    "Crushed",
    "Narrow Escape",
    "Against the Wall",
];

const abilityNames = [
    [
        "Undertow",
        "Restoring Tide",
        "Benediction",
        "Crushing Depths",
        "Absolution",
    ],
    [
        "Expose",
        "Twist the Knife",
        "Off-Hand Strike",
        "Execution",
        "Calculated Approach",
    ],
    ["Bloodletting", "Transfusion", "Divination", "Crimson Rite", "Coagulation"],
    ["Shield Bash", "Battle Experience", "Disarm", "Crushing Blow", "Hold Fast"],
];

//---------------------------------------------------------------------------

function random(s: State, n: number): number {
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((s.seed / 4294967296) * n);
}

function shuffle(s: State, values: number[]): number[] {
    const list = [...values];
    for (let i = list.length - 1; i > 0; i--) {
        const j = random(s, i + 1);
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
}

function roll(s: State): void {
    for (const h of s.heroes) {
        h.dice = Array.from(
            { length: h.focus ? 3 : 2 },
            () => random(s, 12) + 1,
        ).sort((a, b) => b - a);
        h.focus = false;
    }
    s.active = s.heroes.findIndex((h) => h.hp > 0);
    s.phase = "heroes";
    s.revealed = [];
}

//---------------------------------------------------------------------------

export function setup(players: string[]): State {
    let seed = 271828;
    for (const c of players[0] || "adventure")
        seed = (Math.imul(seed, 31) + c.charCodeAt(0)) >>> 0;
    const state: State = {
        owner: players[0],
        seed,
        phase: "ready",
        round: 1,
        active: 0,
        heroes: names.map((name, i) => ({
            name,
            hp: i === 3 ? 48 : 36,
            max: i === 3 ? 48 : 36,
            bleed: 0,
            weak: 0,
            regen: 0,
            regenTurns: 0,
            focus: false,
            dice: [],
            build: 0,
        })),
        boss: {
            hp: 190,
            max: 190,
            bleed: 0,
            exposed: 0,
            stagger: 0,
            disarmed: false,
        },
        deck: [],
        discard: [],
        removed: [],
        revealed: [],
        supplies: 2,
        log: [],
        last: [],
    };
    state.deck = shuffle(state, [0, 1, 2, 3, 4, 5, 6, 7]);
    return state;
}

//---------------------------------------------------------------------------

function intent(s: State) {
    const i = (s.round - 1) % 3;
    return {
        name: ["Rampaging Charge", "Rending Claw", "Hollow Roar"][i],
        damage: [4, 6, 3][i] + Math.max(0, s.round - 6),
        bleed: [2, 1, 0][i],
        weak: i === 2 ? 1 : 0,
    };
}

function living(s: State, target: unknown): boolean {
    return (
        Number.isInteger(target) &&
        Number(target) >= 0 &&
        Number(target) < 4 &&
        s.heroes[Number(target)].hp > 0
    );
}

export function validateAction(s: State, id: string, a: Action) {
    const fail = (error: string) => ({ ok: false, error });
    if (id !== s.owner)
        return fail("This expedition belongs to another player. Start your own room.");
    if (!a || typeof a !== "object") return fail("Choose an action.");
    if (s.phase === "ready")
        return a.type === "start" &&
            Array.isArray(a.builds) &&
            a.builds.length === 4 &&
            a.builds.every((v) => v === 0 || v === 1)
            ? { ok: true }
            : fail("Choose one specialization per hero.");

    if (isGameOver(s).over) {
        return fail("The encounter is finished. Start a new expedition.");
    }

    if (a.type === "next")
        return s.phase === "aftermath"
            ? { ok: true }
            : fail("Finish this round first.");

    if (s.phase !== "heroes") {
        return fail("Continue to the next round.");
    }

    const h = s.heroes[s.active];
    if (a.type === "treat") {
        return s.supplies > 0 && living(s, a.target)
            ? { ok: true }
            : fail("Choose a living hero; treatment supplies must remain.");
    }

    if (a.type === "focus") {
        return h.dice.length === 3 &&
            Number.isInteger(a.discard) &&
            Number(a.discard) >= 0 &&
            Number(a.discard) < 3
            ? { ok: true }
            : fail("Discard one of the three Focus dice.");
    }

    if (a.type !== "commit" || h.dice.length !== 2 || !Array.isArray(a.moves) || a.moves.length !== 2) {
        return fail("Assign both dice to two different abilities.");
    }

    const moves = a.moves;
    if (moves.some((m) => !m || typeof m !== "object")) {
        return fail("Choose two valid abilities.");
    }

    if (moves[0].ability === moves[1].ability || moves[0].die === moves[1].die) {
        return fail("Use each die once and two different abilities.");
    }

    for (const m of moves) {
        if (
            !Number.isInteger(m.ability) ||
            m.ability < 0 ||
            m.ability > 4 ||
            !Number.isInteger(m.die) ||
            m.die < 0 ||
            m.die > 1 ||
            !living(s, m.target)
        ) {
            return fail("Choose a legal ability, die and living target.");
        }

        if (
            s.active === 3 &&
            m.ability === 1 &&
            s.discard.length > 0 &&
            (!Number.isInteger(m.card) || !s.discard.includes(Number(m.card)))
        ) {
            return fail("Choose a card from the discard pile.");
        }
    }
    return { ok: true };
}

function heal(h: Hero, amount: number) {
    if (h.hp > 0) {
        h.hp = Math.min(h.max, h.hp + amount);
    }
}

function hit(s: State, h: Hero, amount: number) {
    s.boss.hp = Math.max(0, s.boss.hp + 0 - Math.max(0, amount - (h.weak ? 2 : 0)),);
}

function execute(s: State, m: Move) {
    const h = s.heroes[s.active],
        target = s.heroes[m.target],
        die = h.dice[m.die];
    const tier = die <= 4 ? 0 : die <= 8 ? 1 : 2;
    const burden = Math.min(3, h.bleed + h.weak);
    const b = s.boss;
    
    if (s.active === 0) {
        const bonus = burden > 0 ? (h.build === 0 ? 3 : 2) : 0;
        if (m.ability === 0 && target !== h) {
            h.bleed += target.bleed;
            h.weak += target.weak;
            target.bleed = 0;
            target.weak = 0;
            if (h.build === 1) heal(target, 2);
        }
        if (m.ability === 1) {
            if (tier === 2) s.heroes.forEach((x) => heal(x, 3 + bonus));
            else {
                heal(target, (tier === 0 ? 7 : 6) + bonus);
                if (tier === 0) h.hp = Math.max(0, h.hp - 2);
            }
        }
        if (m.ability === 2) {
            target.regen = 2 + bonus;
            target.regenTurns = 3;
        }
        if (m.ability === 3) hit(s, h, 6 + bonus + (tier === 2 ? 2 : 0));
        if (m.ability === 4) {
            h.bleed = 0;
            h.weak = 0;
            heal(h, 4 + burden);
        }
    }
    if (s.active === 1) {
        if (m.ability === 0) {
            b.exposed = 3;
            hit(s, h, die <= 4 ? 4 : 2);
        }
        if (m.ability === 1)
            hit(s, h, 5 + Math.min(8, b.bleed) + (b.exposed ? 3 : 0));
        if (m.ability === 2) hit(s, h, tier === 0 ? 9 : tier === 1 ? 6 : 4);
        if (m.ability === 3)
            hit(
                s,
                h,
                (b.stagger || b.exposed || b.disarmed ? 12 : 5) +
                (h.build === 0 ? 2 : 0),
            );
        if (m.ability === 4) {
            h.focus = true;
            hit(s, h, 3);
        }
        if (h.build === 1 && (b.bleed || b.stagger)) hit(s, h, 2);
    }
    if (s.active === 2) {
        if (m.ability === 0) {
            h.bleed += [5, 3, 1][tier];
            hit(s, h, [8, 8, 10][tier]);
        }
        if (m.ability === 1) {
            const amount =
                h.build === 0 || die > 8 ? h.bleed : Math.ceil(h.bleed / 2);
            h.bleed -= amount;
            b.bleed += amount;
            if (h.build === 1) heal(h, 3);
        }
        if (m.ability === 2) {
            s.revealed = s.deck.slice(0, 4);
            if (h.build === 1) h.focus = true;
        }
        if (m.ability === 3) hit(s, h, 4 + h.bleed);
        if (m.ability === 4) {
            const amount = h.bleed;
            h.bleed = 0;
            heal(h, 4 + amount);
        }
    }
    if (s.active === 3) {
        if (m.ability === 0) {
            b.stagger = Math.max(b.stagger, h.build === 1 ? 4 : 3);
            hit(s, h, 4);
        }
        if (m.ability === 1 && m.card !== undefined) {
            const i = s.discard.indexOf(m.card);
            if (i >= 0) {
                s.removed.push(s.discard.splice(i, 1)[0]);
                if (h.build === 0) heal(h, 4);
            }
        }
        if (m.ability === 2) {
            b.disarmed = true;
            hit(s, h, 3);
        }
        if (m.ability === 3) hit(s, h, b.stagger || b.disarmed ? 12 : 6);
        if (m.ability === 4) {
            heal(h, tier === 0 ? 8 : 6);
            target.regen = 2;
            target.regenTurns = 3;
        }
    }
    s.log.push(`${h.name}: ${abilityNames[s.active][m.ability]} (${die})`);
}

function resolveBoss(s: State) {
    const attack = intent(s),
        b = s.boss;
    const damage = Math.max(0, attack.damage - b.stagger - (b.disarmed ? 2 : 0));
    s.last = [
        `${attack.name}: ${damage} damage, ${attack.bleed} Bleed to each living hero.`,
    ];
    for (const h of s.heroes) {
        if (h.hp <= 0) continue;
        h.hp = Math.max(0, h.hp - damage);
        h.bleed += attack.bleed;
        h.weak += attack.weak;
        if (s.deck.length === 0) {
            s.deck = shuffle(s, s.discard);
            s.discard = [];
        }
        const card = s.deck.shift();
        if (card !== undefined) {
            s.discard.push(card);
            s.last.push(`${h.name} — ${cards[card]}`);
            if (card === 1) heal(h, 4);
            if (card === 2) h.weak = 1;
            if (card === 3 || card === 7) h.hp = Math.max(0, h.hp - 3);
            if (card === 4) h.bleed *= 2;
            if (card === 5) h.hp = Math.max(0, h.hp - 6);
            if (card === 6) h.focus = true;
        }
        if (h.regenTurns > 0) {
            heal(h, h.regen);
            h.regenTurns--;
            if (!h.regenTurns) h.regen = 0;
        }
        h.hp = Math.max(0, h.hp - h.bleed);
    }
    b.hp = Math.max(0, b.hp - b.bleed);
    b.stagger = 0;
    b.disarmed = false;
    b.exposed = Math.max(0, b.exposed - 1);
    s.phase = "aftermath";
    s.log.push(...s.last);
    s.log = s.log.slice(-30);
}

export function applyAction(state: State, id: string, a: Action): State {
    if (!validateAction(state, id, a).ok) return state;
    const s: State = JSON.parse(JSON.stringify(state));
    if (a.type === "start") {
        s.heroes.forEach((h, i) => (h.build = a.builds![i]));
        roll(s);
    }
    if (a.type === "focus") s.heroes[s.active].dice.splice(a.discard!, 1);
    if (a.type === "treat") {
        const h = s.heroes[a.target!];
        h.bleed = 0;
        h.weak = 0;
        s.supplies--;
        s.log.push(`Treatment: ${h.name} cleansed.`);
    }
    if (a.type === "next") {
        s.round++;
        roll(s);
    }
    if (a.type === "commit") {
        for (const m of a.moves!) {
            if (s.heroes[s.active].hp > 0 && s.boss.hp > 0) execute(s, m);
        }
        s.heroes[s.active].weak = 0;
        s.active++;
        while (s.active < 4 && s.heroes[s.active].hp <= 0) s.active++;
        if (s.active === 4 && s.boss.hp > 0) resolveBoss(s);
    }
    return s;
}

export function isGameOver(s: State) {
    if (s.boss.hp <= 0) return { over: true, winner: s.owner };
    if (s.heroes.every((h) => h.hp <= 0)) return { over: true, winner: null };
    return { over: false };
}

export function viewFor(s: State, id: string) {
    return {
        phase: s.phase,
        round: s.round,
        active: s.active,
        heroes: s.heroes,
        boss: s.boss,
        intent: intent(s),
        supplies: s.supplies,
        discard: s.discard,
        removed: s.removed,
        deckCount: s.deck.length,
        composition: [...s.deck, ...s.discard].sort(),
        revealed: s.revealed,
        log: s.log,
        last: s.last,
        yourTurn: id === s.owner,
        abilities: abilityNames,
        cardNames: cards,
    };
}
