// Browser presentation and reversible action planning. Rules stay on server.
type Choice = { ability: number; die: number; target: number; card?: number; };
const root = document.querySelector<HTMLDivElement>("#app")!;
const labels = {
    builds: [
        ["Martyr · stronger Burden", "Tidekeeper · healing transfers"],
        ["Assassin · execution damage", "Opportunist · exploit statuses"],
        ["Hemomancer · full transfer", "Seer · partial transfer + healing"],
        ["Veteran · heal on removal", "Breaker · stronger Stagger"],
    ],
    icons: [
        ["≈", "✦", "☼", "▼", "◇"],
        ["◎", "†", "↗", "✧", "⌖"],
        ["◆", "⇄", "◉", "✷", "✚"],
        ["◈", "▤", "╳", "✦", "▣"],
    ],
    passives: [
        "Burden makes healing and offense stronger.",
        "Exploit Bleed, exposure and disruption.",
        "Turn your own Bleed into lasting offense.",
        "Reduce attack damage and prune the deck.",
    ],
};
let view: any = null;
let result: any = null;
let socket: WebSocket;
let connected = false;
let selected = 0;
let choices: Choice[] = [];
let target = 0;
let card = 0;
let modal = "";
let error = "";
let builds = [0, 0, 0, 0];
let pending = false;
const playerId =
    localStorage.getItem("dicebound-player") || crypto.randomUUID();
localStorage.setItem("dicebound-player", playerId);
const params = new URLSearchParams(location.search);
const room =
    params.get("room") ||
    localStorage.getItem("dicebound-room") ||
    crypto.randomUUID();
localStorage.setItem("dicebound-room", room);
function connect() {
    socket = new WebSocket(
        `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/${encodeURIComponent(room)}`,
    );
    socket.onopen = () => socket.send(JSON.stringify({ type: "join", playerId }));
    socket.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        pending = false;
        if (msg.type === "error") {
            error = msg.error;
            render();
            return;
        }
        if (msg.type === "state") {
            if (
                !view ||
                view.active !== msg.view?.active ||
                view.round !== msg.view?.round ||
                view.phase !== msg.view?.phase
            ) {
                choices = [];
                selected = 0;
            }
            view = msg.view;
            result = msg.result;
            connected = true;
            error = "";
            if (view && !view.heroes[target]?.hp)
                target = view.heroes.findIndex((h: any) => h.hp > 0);
            if (view?.discard?.length && !view.discard.includes(card))
                card = view.discard[0];
            render();
        }
    };
    socket.onclose = () => {
        connected = false;
        render();
        setTimeout(connect, 1500);
    };
    socket.onerror = () => {
        error = "Connection interrupted. Reconnecting…";
        render();
    };
}
function send(action: any) {
    if (pending || socket.readyState !== WebSocket.OPEN) return;
    pending = true;
    socket.send(JSON.stringify({ type: "action", action }));
    render();
}
function hpbar(value: number, max: number) {
    return `<div class="bar"><i style="width:${Math.max(0, (value / max) * 100)}%"></i></div>`;
}
function description(hero: number, ability: number, die: number): string {
    const h = view.heroes[hero],
        b = view.boss,
        t = die <= 4 ? 0 : die <= 8 ? 1 : 2;
    const burden = h.bleed + h.weak > 0 ? (h.build === 0 ? 3 : 2) : 0;
    const data = [
        [
            "Move all negative statuses from the selected ally to yourself.",
            t === 2
                ? `Heal every living hero for ${3 + burden}.`
                : `Heal the selected hero for ${(t === 0 ? 7 : 6) + burden}.${t === 0 ? " Suffer 2 damage." : ""}`,
            `Give the selected hero ${2 + burden} regeneration for 3 rounds.`,
            `Deal ${6 + burden + (t === 2 ? 2 : 0)} damage. Burden empowers this.`,
            `Clear your negative statuses. Heal ${4 + Math.min(3, h.bleed + h.weak)}.`,
        ],
        [
            `Deal ${die <= 4 ? 4 : 2} damage. Expose the boss for 3 rounds.`,
            `Deal ${5 + Math.min(8, b.bleed) + (b.exposed ? 3 : 0)} damage. Exploit Bleed and exposure.`,
            `Deal ${[9, 6, 4][t]} damage. Low rolls strike hardest.`,
            `Deal ${(b.stagger || b.exposed || b.disarmed ? 12 : 5) + (h.build === 0 ? 2 : 0)} damage. Exploit exposure or disruption.`,
            `Deal 3 damage. Gain Focus: next roll, keep 2 of 3 dice.`,
        ],
        [
            `Deal ${[8, 8, 10][t]} damage. Gain ${[5, 3, 1][t]} persistent Bleed.`,
            h.build === 0 || die > 8
                ? "Move ALL your Bleed to the boss."
                : "Move half your Bleed (round up) to the boss. Heal 3.",
            `Reveal the next 4 Aftermath cards.${h.build === 1 ? " Gain Focus." : ""}`,
            `Deal ${4 + h.bleed} damage. Your Bleed adds power.`,
            `Remove your Bleed. Heal ${4 + h.bleed}.`,
        ],
        [
            `Deal 4 damage. Reduce the coming attack by ${h.build === 1 ? 4 : 3}.`,
            `Permanently remove the selected discarded card.${h.build === 0 ? " Heal 4." : ""}`,
            `Deal 3 damage. Reduce the coming attack by 2.`,
            `Deal ${b.stagger || b.disarmed ? 12 : 6} damage. Exploit disruption.`,
            `Heal yourself for ${t === 0 ? 8 : 6}. Give selected hero 2 regeneration for 3 rounds.`,
        ],
    ];
    return data[hero][ability];
}
function render() {
    if (!view) {
        root.innerHTML =
            '<div class="loading">DICEBOUND<br><small>Connecting to your expedition…</small></div>';
        return;
    }
    const h = view.heroes[Math.min(view.active, 3)];
    const finished = result?.over;
    root.innerHTML = `
 <header><div class="brand">◇ DICEBOUND<span>RUINS OF FATE</span></div><nav><span class="online">${connected ? "● Expedition saved" : "Reconnecting…"}</span><button data-modal="help" class="ghost">How to play</button><button data-modal="restart" class="ghost">New run</button></nav></header>
 <main><div class="topline"><div><span class="eyebrow">The first expedition</span><h1>The Hollow Sanctuary</h1></div><div class="route">01 ━ ◇ ━ ◇ <span class="badge">BOSS ENCOUNTER</span></div></div>
 ${error ? `<div class="error" role="alert">${escapeHtml(error)}</div>` : ""}
 <div class="layout"><section><div class="stage"><div class="stage-label">ASHENWOOD · ANCIENT RUINS</div><div class="boss-bar"><strong>THORN TYRANT</strong>${hpbar(view.boss.hp, view.boss.max)}<small>${view.boss.hp} / ${view.boss.max} HP ${view.boss.bleed ? ` · ${view.boss.bleed} Bleed` : ""}</small></div><div class="actors">${view.heroes.map((x: any, i: number) => `<div class="actor ${view.active === i ? "active" : ""} ${x.hp <= 0 ? "dead" : ""}"><img src="/assets/hero${i}.png" alt="${x.name}"></div>`).join("")}</div><img class="boss-art" src="/assets/boss.png" alt="Thorn Tyrant"></div>
 <div class="party">${view.heroes.map((x: any, i: number) => `<div class="hero ${view.active === i ? "active" : ""}"><strong>${x.name}</strong><span class="tiny-dice">${x.dice.slice(0, 2).join(" · ")}</span><div class="stats"><span>${x.hp <= 0 ? "FALLEN" : i < view.active ? "ACTED" : i === view.active ? "YOUR TURN" : "READY"}</span><span>${x.hp}/${x.max}</span></div>${hpbar(x.hp, x.max)}<div class="status">${x.bleed ? `${x.bleed} Bleed ` : ""}${x.weak ? "Weakened " : ""}<span class="regen">${x.regen ? `+${x.regen} Regen` : ""}${x.focus ? " Focus" : ""}</span></div></div>`).join("")}</div>
 ${view.phase === "heroes" && !finished
            ? `<div class="turn-head"><div><span class="eyebrow">Round ${view.round} · Hero ${view.active + 1} of 4</span><h2>${h.name}'s turn</h2><small>${labels.passives[view.active]}</small></div><div class="dice">${h.dice.map((d: number, i: number) => `<button class="die ${selected === i ? "selected" : ""} ${choices.some((c) => c.die === i) ? "used" : ""}" data-die="${i}" aria-label="${h.dice.length === 3 ? "Discard" : "Select"} die ${d}">${d}<small>D12</small></button>`).join("")}</div></div>
 <p class="instruction">${h.dice.length === 3 ? "FOCUS — choose one die to discard. Keep the other two." : "1. Choose a die → 2. Choose an ability → 3. Commit both actions."}</p>
 <div class="abilities">${view.abilities[view.active].map((name: string, i: number) => `<button class="ability ${choices.some((c) => c.ability === i) ? "chosen" : ""}" data-ability="${i}" ${h.dice.length !== 2 ? "disabled" : ""}><span class="icon">${labels.icons[view.active][i]}</span><strong>${name}</strong><p>${description(view.active, i, h.dice[selected] || 1)}</p><small>${choices.some((c) => c.ability === i) ? `ASSIGNED · DIE ${h.dice[choices.find((c) => c.ability === i)!.die]}` : `PREVIEW · ROLL ${h.dice[selected] || 1}`}</small></button>`).join("")}</div>
 <div class="controls"><label>Ally target <select id="target">${view.heroes.map((x: any, i: number) => `<option value="${i}" ${i === target ? "selected" : ""} ${x.hp <= 0 ? "disabled" : ""}>${x.name} · ${x.hp}/${x.max}</option>`).join("")}</select></label>${view.active === 3 ? `<label>Remove <select id="card"><option value="-1">${view.discard.length ? "Select discarded card" : "No discarded cards yet"}</option>${view.discard.map((c: number) => `<option value="${c}" ${card === c ? "selected" : ""}>${view.cardNames[c]}</option>`).join("")}</select></label>` : ""}<small>Targets are saved when you assign an ability.</small></div>
 <div class="confirm"><div class="sequence">${choices.length ? choices.map((c, i) => `${i + 1}. ${view.abilities[view.active][c.ability]} [${h.dice[c.die]}]`).join(" → ") : "Both dice must be used. Each ability only once."}<br><button id="clear" class="ghost">Clear</button> <button id="swap" class="ghost" ${choices.length !== 2 ? "disabled" : ""}>Reverse order</button></div><button id="commit" class="gold" ${choices.length !== 2 || pending || !connected || !view.yourTurn ? "disabled" : ""}>${pending ? "Resolving…" : "Confirm actions →"}</button></div>`
            : ""
        }
 ${view.phase === "aftermath" && !finished ? `<div class="results"><span class="eyebrow">Round ${view.round} · Aftermath</span>${view.last.map((x: string) => `<p>${x}</p>`).join("")}<p class="muted">Regeneration resolves before persistent Bleed.</p><button id="next" class="gold">Roll next round →</button></div>` : ""}
 </section><aside class="sidebar"><div class="box intent"><span class="eyebrow">◈ Boss intent · Round ${view.round}</span><h3>${view.intent.name}</h3><p>${Math.max(0, view.intent.damage - view.boss.stagger - (view.boss.disarmed ? 2 : 0))} damage to every hero<br>${view.intent.bleed ? `Apply ${view.intent.bleed} Bleed<br>` : ""}${view.intent.weak ? "Apply Weakened<br>" : ""}Then draw one Aftermath card each.</p><small>${view.boss.stagger ? "Stagger active. " : ""}${view.boss.disarmed ? "Disarmed. " : ""}Escalates after round 6.</small></div><div class="box"><span class="eyebrow">The unknown awaits</span><h3>Aftermath deck</h3><div class="deckline"><span>Draw pile</span><strong>${view.deckCount} cards</strong></div><div class="deckline"><span>Discarded / removed</span><strong>${view.discard.length} / ${view.removed.length}</strong></div><button data-modal="deck" class="ghost" style="width:100%">Inspect deck ↗</button>${view.revealed.length ? `<p class="reveal">Foresight, next in order:<br>${view.revealed.map((n: number) => view.cardNames[n]).join(" → ")}</p>` : '<p class="muted">The Witch can reveal what comes next.</p>'}</div><div class="box"><span class="eyebrow">Party supplies</span><div class="deckline"><strong>Field treatment</strong><span>${view.supplies} / 2</span></div><small>Clear all negative statuses from your selected ally. No die required.</small><button id="treat" class="supply" ${view.phase !== "heroes" || !view.supplies || finished ? "disabled" : ""}>Treat ${view.heroes[target]?.name || "ally"}</button><h3>Combat journal</h3><div class="log">${view.log
            .slice(-7)
            .reverse()
            .map((x: string) => `<div>${x}</div>`)
            .join("") || "Your story begins here."
        }</div></div></aside></div><footer>MAKE YOUR OWN LUCK · A TACTICAL DICE ADVENTURE</footer></main>
 ${view.phase === "ready" ? startModal() : finished ? `<div class="overlay"><div class="modal"><span class="eyebrow">Expedition complete</span><h1 class="pixel">${view.boss.hp <= 0 ? "FATE REWRITTEN" : "THE FOREST ENDURES"}</h1><p>${view.boss.hp <= 0 ? "The Thorn Tyrant has fallen. Your party turned chance into victory." : "Your party has fallen. Try new combinations: low dice, preparation, healing and disruption all have a purpose."}</p><p>Rounds: ${view.round} · Heroes standing: ${view.heroes.filter((x: any) => x.hp > 0).length} · Cards removed: ${view.removed.length}</p><button id="restart" class="gold">Begin a new expedition</button></div></div>` : modal ? infoModal() : ""}`;
    bind();
}
function escapeHtml(s: string) {
    const el = document.createElement("div");
    el.textContent = s;
    return el.innerHTML;
}
function startModal() {
    return `<div class="overlay"><div class="modal"><span class="eyebrow">Welcome, adventurer</span><h1 class="pixel">FOUR HEROES.<br>TWO DICE.<br>YOUR FATE.</h1><p>The Thorn Tyrant guards the sanctuary. Allocate each hero's two dice to different abilities. Read its intent, turn dangerous statuses into power, and survive the Aftermath.</p><div class="builds">${view.heroes.map((h: any, i: number) => `<label>${h.name}<select data-build="${i}">${labels.builds[i].map((v, j) => `<option value="${j}" ${builds[i] === j ? "selected" : ""}>${v}</option>`).join("")}</select></label>`).join("")}</div><p><small>Specializations lock for this encounter. No timer. Every roll has a purpose.</small></p><button id="start" class="gold">Enter the sanctuary →</button></div></div>`;
}
function infoModal() {
    let content = "";
    if (modal === "restart")
        content =
            '<h1>Begin again?</h1><p>This replaces your current expedition.</p><button id="restart" class="gold">Start a fresh run</button>';
    if (modal === "help")
        content =
            '<h1>Make the roll your own.</h1><ol class="help-list"><li>Read the boss intent before you act.</li><li>Select a die, then an ability. Low, middle and high rolls activate different effects—not cumulative upgrades.</li><li>Assign both dice to different abilities. Clear or reverse their order before confirming.</li><li>Choose an ally before assigning support abilities.</li><li>After all heroes act, the boss attacks and draws one hidden card per living hero.</li><li>Bleed deals its stack count every round and never naturally decays. Regeneration heals first, for three rounds.</li><li>Focus: roll three, discard one. Treatment: two free cleanses per encounter.</li><li>Weakened reduces each damage action by 2 until the next round. Fallen heroes cannot act or be revived.</li></ol><p>Controls: tap/click, or Tab and Enter. Progress saves automatically. This is a silent, single-boss prototype.</p>';
    if (modal === "deck")
        content = `<h1>Aftermath deck</h1><p>Cards are drawn without replacement; discards reshuffle when empty. Removed cards never return. Hidden draw order is revealed only by Divination.</p>${view.cardNames.map((n: string, i: number) => `<div class="deckline"><span>${n}</span><span>${view.removed.includes(i) ? "Removed" : view.discard.includes(i) ? "Discarded" : "In draw pile"}</span></div>`).join("")}<p>Sure Footing: no extra effect. Second Wind: heal 4. Trip: Weakened. Wall: 3 damage. Hemorrhage: double Bleed. Crushed: 6 damage. Escape: Focus.</p>`;
    return `<div class="overlay"><div class="modal">${content}<button id="close" class="ghost">Return to encounter</button></div></div>`;
}
function bind() {
    root.querySelectorAll<HTMLButtonElement>("[data-modal]").forEach(
        (el) =>
        (el.onclick = () => {
            modal = el.dataset.modal!;
            render();
        }),
    );
    root
        .querySelectorAll<HTMLSelectElement>("[data-build]")
        .forEach(
            (el) =>
            (el.onchange = () =>
                (builds[Number(el.dataset.build)] = Number(el.value))),
        );
    root.querySelectorAll<HTMLButtonElement>("[data-die]").forEach(
        (el) =>
        (el.onclick = () => {
            const i = Number(el.dataset.die);
            if (view.heroes[view.active].dice.length === 3)
                send({ type: "focus", discard: i });
            else {
                selected = i;
                render();
            }
        }),
    );
    root.querySelectorAll<HTMLButtonElement>("[data-ability]").forEach(
        (el) =>
        (el.onclick = () => {
            const ability = Number(el.dataset.ability);
            choices = choices.filter(
                (c) => c.die !== selected && c.ability !== ability,
            );
            choices.push({ ability, die: selected, target, card });
            selected = selected === 0 ? 1 : 0;
            render();
        }),
    );
    const handlers: Record<string, () => void> = {
        start: () => send({ type: "start", builds }),
        commit: () => send({ type: "commit", moves: choices }),
        next: () => send({ type: "next" }),
        treat: () => send({ type: "treat", target }),
        clear: () => {
            choices = [];
            render();
        },
        swap: () => {
            choices.reverse();
            render();
        },
        close: () => {
            modal = "";
            render();
        },
        restart: () => {
            const fresh = crypto.randomUUID();
            localStorage.setItem("dicebound-room", fresh);
            location.href = `/?room=${fresh}`;
        },
    };
    for (const [id, fn] of Object.entries(handlers)) {
        const el = root.querySelector<HTMLButtonElement>("#" + id);
        if (el) el.onclick = fn;
    }
    const targetEl = root.querySelector<HTMLSelectElement>("#target");
    if (targetEl)
        targetEl.onchange = () => {
            target = Number(targetEl.value);
            render();
        };
    const cardEl = root.querySelector<HTMLSelectElement>("#card");
    if (cardEl)
        cardEl.onchange = () => {
            card = Number(cardEl.value);
        };
}
connect();
