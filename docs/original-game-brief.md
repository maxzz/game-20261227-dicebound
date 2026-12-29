# Goal
It is necessary to create a game that will implement the following requirements.

# Dice — Combat Design Document v0.2

These clarifications establish a much stronger identity for the game. The central mechanic is **making the best possible use of a known roll against a partially known threat**.

The player knows what their heroes can accomplish, knows what the boss intends to do, and must account for the uncertainty of the consequences that follow.

I'll distinguish established mechanics from proposed mechanics throughout this revision so we can continue grilling individual systems without reopening settled decisions.

---

# 1. Core design pillars

| Pillar | Design objective |
|---|---|
| Tactical dice allocation | Every roll presents a meaningful allocation problem. |
| Horizontal ability design | Different rolls create different strategic opportunities. |
| Predictable actions | Players know the outcome of their abilities before committing. |
| Unpredictable consequences | Boss-specific effect decks introduce uncertainty. |
| Asymmetrical heroes | Each hero approaches the same combat system differently. |
| Persistent consequences | Statuses and damage influence decisions across multiple rounds. |
| Party interdependence | Heroes benefit from each other's actions, specialties and information. |
| Build diversity | Run-specific upgrades encourage multiple playstyles per hero. |
| Single-target encounters | Combat remains engaging against a single enemy. |
| Controlled randomness | Manipulating randomness is valuable, relatively uncommon and deliberate. |

## Design constraints

- No conventional blocking system.
- No requirement for a dedicated tank.
- No reliance on additional enemies.
- No universal secondary resource such as mana, rage or energy.
- No exact-value dice requirements.
- No repeating abilities within a turn.
- No more than three tiers per ability.
- No requirement that every hero independently sustain themselves.
- Equipment should preserve the hero's fundamental playstyle.

---

# 2. Combat structure

## 2.1 Round sequence

```mermaid
flowchart TD
    A["Boss reveals intention"] --> B["Heroes roll 2d12"]
    B --> C["Hero action phase"]
    C --> D["Boss executes action"]
    D --> E["Each hero receives an effect card"]
    E --> F["Resolve end-of-round effects"]
    F --> A
```

The precise timing of persistent statuses remains open.

### Phase 1 — Boss intention

The boss reveals its upcoming action, including its predictable consequences.

Players can see:

- Action name
- Damage
- Known status applications
- Associated effect deck
- Other guaranteed consequences

Individual effect cards remain hidden unless revealed through a hero ability.

### Phase 2 — Dice roll

Each hero independently rolls 2d12.

- Both dice are visible.
- Dice are displayed in descending order.
- All dice must be assigned.
- Each ability accepts one die.
- An ability cannot be activated twice during the same turn.
- Dice cannot ordinarily be combined.
- The resulting ability tier is known before assignment.

### Phase 3 — Hero actions

Each hero performs two actions.

A likely starting implementation is a fixed hero order, with opportunities to manipulate that order through abilities or upgrades.

### Phase 4 — Boss action

The boss executes its previously revealed action against the party.

### Phase 5 — Effect resolution

Each hero receives an individual card associated with the boss's action.

Effects can be:

- Harmful
- Beneficial
- Conditional
- Status-dependent
- Situational
- A choice between consequences, if incorporated

### Phase 6 — Round resolution

Resolve applicable persistent effects, expiration conditions and preparation for the following round.

---

## 2.2 Action sequencing

There are three distinct questions concerning turn order.

| System | Example |
|---|---|
| Hero order | Cleric → Rogue → Witch → Knight |
| Die assignment order | Assign the 8, then assign the 3. |
| Ability resolution order | Resolve the ability using the 3 before the ability using the 8. |

When I previously asked about alternating individual actions, I meant whether something like this would be possible.

| Action | Hero |
|---|---|
| 1 | Witch |
| 2 | Rogue |
| 3 | Knight |
| 4 | Witch |
| 5 | Cleric |
| 6 | Rogue |
| 7 | Cleric |
| 8 | Knight |

This would allow the Witch to establish a condition, the Rogue to exploit it, and the Witch to subsequently remove it.

It would also increase the number of possible sequences considerably.

**My recommendation for the initial prototype** is a fixed hero order, with each hero completing both actions before the next hero begins. Allow players to choose which of their two abilities resolves first.

This creates room for internal sequencing and future initiative manipulation without making every round an eight-action sequencing puzzle.

### Open questions

- Are all eight dice rolled simultaneously at the beginning of the round?
- Is descending order purely visual, or must the higher die be assigned first?
- Can a player change an assignment before confirming their turn?
- Does assigning a die immediately resolve the ability?
- Can the player choose their initial party order before an encounter?
- Can order manipulation persist across rounds?
- Are there circumstances where a hero can lose an action?

---

## 2.3 Decision density

Assuming five abilities per hero and two dice:

| Decision | Available options |
|---|---:|
| First die assignment | 5 |
| Second die assignment | 4 |
| Distinct ability pairs | 10 |
| Distinct assignments with different dice | 20 |
| Assignments with independent resolution order | Up to 40 |

This is already a substantial decision space before considering targets, statuses, upgrades or party interactions.

Your target of approximately 10–12 meaningful decisions per hero is worth defining more precisely. Ten available combinations and ten separate decisions during a turn create very different experiences.

I would initially aim for:

- 5 abilities per hero.
- 10 possible ability pairs.
- 2 mandatory actions.
- Approximately 3–5 genuinely competitive combinations under normal circumstances.

The remaining combinations can be situational, inefficient or particularly useful in unusual circumstances.

---

# 3. Ability design

## 3.1 Ability structure

Each hero has a collection of abilities that accept a single d12.

An ability may contain one, two or three mutually exclusive tiers.

| Ability complexity | Recommended tiers |
|---|---:|
| Static ability | 1 |
| Complex ability | 2 |
| Simple ability | 2–3 |
| Highly situational ability | 1–2 |

A die activates only the tier corresponding to its value.

Higher tiers do not automatically include previous tiers.

### Example — Three tiers

| Roll | Effect |
|---|---|
| 1–4 | Heal an ally for 6. Suffer 2 damage. |
| 5–8 | Heal an ally for 5. |
| 9–12 | Heal all allies for 2. |

### Example — Two tiers

| Roll | Effect |
|---|---|
| 1–6 | Transfer all negative statuses from an ally to yourself. Gain regeneration. |
| 7–12 | Transfer one chosen negative status from an ally to yourself. |

### Example — One tier

| Roll | Effect |
|---|---|
| 1–12 | Reveal the next four cards of the current effect deck. |

These are illustrative values rather than balance recommendations.

---

## 3.2 Horizontal scaling patterns

I would build a vocabulary of tier patterns that can be reused across heroes.

| Pattern | Lower tier | Higher tier |
|---|---|---|
| Personal cost | Strong effect with a drawback | Comparable effect without the drawback |
| Concentration | Powerful single-target effect | Distributed party effect |
| Preparation | Establish a future benefit | Immediate payoff |
| Duration | Longer, weaker effect | Shorter, stronger effect |
| Efficiency | Greater benefit with greater cost | Reliable benefit |
| Precision | Broad, indiscriminate effect | Selective effect |
| Conversion | Sacrifice one advantage for another | Retain the original advantage |
| Commitment | Powerful effect with future restrictions | Flexible effect |
| Information | Reveal additional information at a cost | Reveal less information safely |
| Specialization | Strong conditional effect | Reliable general effect |

### Proposed distribution

For an initial five-ability hero:

| Ability | Primary purpose |
|---|---|
| 1 | Reliable contribution |
| 2 | Establish class mechanic |
| 3 | Exploit class mechanic |
| 4 | Situational utility |
| 5 | Signature ability |

These roles can overlap. They should help establish a complete gameplay loop without forcing every hero into an identical structure.

---

## 3.3 The value of a 1

A low roll should present a tactical inconvenience while retaining opportunities for clever play.

A 1 should occasionally be the perfect roll for a particular situation.

For example:

### Bloodletting

| Roll | Effect |
|---|---|
| 1–4 | Gain 5 Bleed. Deal 8 damage. |
| 5–8 | Gain 3 Bleed. Deal 8 damage. |
| 9–12 | Gain 1 Bleed. Deal 10 damage. |

For most characters, the higher result would be preferable.

For a Witch preparing to transfer her accumulated Bleed, the lowest tier might be extremely desirable.

The drawback remains real because she could be exposed to a dangerous boss consequence before completing that transfer.

This creates an interesting distinction between **the immediate value of a roll and its strategic value**.

### Open questions

- Should every hero possess at least one attractive low-roll ability?
- Should a hero ever have an objectively terrible combination of dice?
- How frequently should a player prefer the lowest tier?
- Should some abilities deliberately have their most desirable effect in the middle tier?
- Can drawbacks be avoided through another hero's actions?
- Should all abilities remain available even when their effect would accomplish nothing?

---

# 4. Dice economy and randomness

## 4.1 Probability distribution

Because the dice are assigned individually, the most relevant probabilities concern the availability of particular tiers.

With two d12:

| Required roll | One die qualifies | At least one qualifies | Both qualify |
|---|---:|---:|---:|
| 3+ | 83.3% | 97.2% | 69.4% |
| 4+ | 75.0% | 93.8% | 56.3% |
| 5+ | 66.7% | 88.9% | 44.4% |
| 6+ | 58.3% | 82.6% | 34.0% |
| 7+ | 50.0% | 75.0% | 25.0% |
| 8+ | 41.7% | 66.0% | 17.4% |
| 9+ | 33.3% | 55.6% | 11.1% |
| 10+ | 25.0% | 43.8% | 6.3% |
| 11+ | 16.7% | 30.6% | 2.8% |
| 12 | 8.3% | 16.0% | 0.7% |

The last row is included for mathematical reference.

### Standard three-tier distribution

Assuming ranges of 1–4, 5–8 and 9–12:

| Roll combination | Probability |
|---|---:|
| Low / Low | 11.1% |
| Low / Medium | 22.2% |
| Low / High | 22.2% |
| Medium / Medium | 11.1% |
| Medium / High | 22.2% |
| High / High | 11.1% |

A player receives at least one low-tier die in approximately **56% of turns**.

That makes low-tier design one of the most important aspects of the entire combat system.

Across a four-hero party, the probability that at least one hero rolls two low dice is approximately **37.6% per round**, assuming independent rolls.

Double-low turns will be a regular occurrence.

---

## 4.2 Threshold manipulation

Threshold adjustments are particularly compelling because they change the frequency of a playstyle.

Consider an ability with a desirable upper tier.

| Upper tier | Chance of access each turn |
|---|---:|
| 10+ | 43.8% |
| 9+ | 55.6% |
| 8+ | 66.0% |
| 7+ | 75.0% |
| 6+ | 82.6% |

Reducing a threshold from 9+ to 7+ increases the availability of that tier by approximately 19.4 percentage points.

However, mutually exclusive tiers create a much more interesting upgrade system.

### Example

| Version | Preparation | Payoff |
|---|---|---|
| Original | 1–6 | 7–12 |
| Specialization A | 1–8 | 9–12 |
| Specialization B | 1–4 | 5–12 |

Specialization A favors preparation.

Specialization B favors immediate payoff.

Neither requires introducing numerical inflation.

**Expanding one tier inherently reduces the availability of another.** This could become one of the game's defining progression mechanics.

---

## 4.3 Focus

**Proposed mechanic — not yet established.**

> **Focus:** During your next roll, roll three dice and retain two.

Focus persists until consumed.

The discarded die is removed before the action phase, preserving the two-action economy.

### Probability impact

| Desired result | Normal | Focused |
|---|---:|---:|
| At least one 9+ | 55.6% | 70.4% |
| Two 9+ | 11.1% | 25.9% |
| At least one 1–4 | 55.6% | 70.4% |
| One low and one high | 22.2% | 44.4% |
| Forced to retain two low dice | 11.1% | 3.7% |

The most interesting result is the doubling of the probability of obtaining a low and high die together.

Focus supports heroes that desire complementary results just as effectively as heroes seeking high rolls.

### Potential sources

- Using a lower-tier ability.
- Accepting a personal drawback.
- Receiving assistance from another hero.
- Equipping a particular item.
- Fulfilling a class-specific condition.
- Sacrificing immediate effectiveness.

### Initial restrictions I would test

- Focus does not stack.
- Focus persists between rounds.
- Focus cannot be activated after seeing the roll.
- Focus cannot generate an additional action.
- Consistent access requires an opportunity cost.

### Open questions

- Is Focus a universal effect or restricted to particular heroes?
- Can one hero grant another Focus?
- Should Focus expire between encounters?
- Can a hero maintain Focus indefinitely through a particular rotation?
- Does Focus undermine the importance of low-tier abilities?
- Would Focus be more interesting as an equipment property?

---

## 4.4 Alternatives to conventional resources

Given your reservations about rage, energy and combo points, I would explore resources that already exist within the combat system.

| Resource | Accumulation | Expenditure |
|---|---|---|
| Health | Healing and regeneration | Self-inflicted costs |
| Bleed | Dangerous abilities | Transfer or treatment |
| Negative statuses | Absorption | Treatment or expiration |
| Information | Foresight | Informed decisions |
| Effect deck composition | Removing dangerous outcomes | Improved future draws |
| Initiative | Manipulating turn order | Acting at an advantageous moment |
| Ability availability | Preparing an ability | Triggering its enhanced effect |
| Focus | Accepting an immediate cost | Improved future dice selection |

The important distinction is that several of these already have value outside the hero's personal rotation.

A Witch accumulating Bleed is simultaneously building offensive potential and creating a survival problem for the party.

That is considerably more interactive than accumulating five generic points to spend on an attack.

---

# 5. Hero identities

## 5.1 Overview

| Hero | Archetype | Primary interaction | Central decision |
|---|---|---|---|
| Cleric | Burden management | Allied statuses | How much suffering can I safely absorb? |
| Rogue | Opportunist | Existing vulnerabilities | Which opportunity should I exploit, and when? |
| Witch | Risk and conversion | Personal Bleed and foresight | How much danger can I accumulate before releasing it? |
| Knight | Disruption | Boss capabilities and effect decks | Which future consequences should I prevent? |

There is a particularly promising distinction between the four heroes.

| Hero | What they manipulate |
|---|---|
| Cleric | Who suffers consequences |
| Rogue | Who benefits from circumstances |
| Witch | When consequences become advantageous |
| Knight | Which consequences remain possible |

---

# 5.2 Cleric

### Archetype

**The Martyr / Burden Bearer**

A sea-themed support character who takes on the suffering of others and becomes more effective while carrying it.

### Established mechanics

- Transfers negative statuses from allies to herself.
- Absorption completely removes the transferred status from the original target.
- Suffers its normal consequences at the appropriate phase.
- All negative statuses contribute toward a common benefit.
- The benefit applies across her abilities.
- Can absorb the Witch's self-inflicted Bleed.
- Absorption accomplishes nothing when there are no valid statuses.
- Has a reason to retain negative statuses.

## Proposed mechanic — Burden

Burden represents the negative effects currently affecting the Cleric.

It is calculated from her existing statuses, avoiding a separate resource to maintain.

The more Burden she carries, the more effective her abilities become.

### Potential implementations

| Implementation | Effect | Concern |
|---|---|---|
| Flat potency | Increase numerical effects per Burden | Encourages excessive stacking |
| Threshold adjustment | Access different ability tiers more easily | May remove desirable lower tiers |
| Conditional enhancement | Abilities gain an additional effect while burdened | Additional card text |
| Breakpoints | Benefits at specific Burden totals | Potential optimization around breakpoints |
| Compensation | Reduce ability drawbacks while burdened | May become self-sustaining |

I particularly like conditional enhancement or breakpoints for the Cleric, provided they can be communicated through a single passive.

### Example gameplay loop

```mermaid
flowchart TD
    A["Allies accumulate statuses"] --> B["Cleric absorbs statuses"]
    B --> C["Abilities become stronger"]
    C --> D["Cleric suffers consequences"]
    D --> E{"Retain or treat?"}
    E -->|Retain| C
    E -->|Treat| A
```

### Potential ability portfolio

| Ability | Function |
|---|---|
| Undertow | Transfer negative statuses from an ally. |
| Restoring Tide | Direct healing or distributed healing. |
| Saltwater Benediction | Apply regeneration. |
| Crushing Depths | Offensive contribution enhanced by Burden. |
| Absolution | Relieve accumulated suffering at the expense of potency. |

### Potential specializations

| Specialization | Playstyle |
|---|---|
| Martyr | Accumulate and retain substantial Burden to maximize effectiveness. |
| Tidekeeper | Frequently redistribute and relieve suffering to maintain party stability. |

### Open questions

- Does 5 Bleed contribute five Burden or one?
- Does each distinct negative status contribute equally regardless of intensity?
- Does naturally acquired suffering provide the same benefit as absorbed suffering?
- Is there a maximum effective Burden?
- Does Burden enhance static abilities?
- Should Burden affect healing, damage and utility equally?
- Can the Cleric sustain herself while heavily burdened?
- Should absorption transfer every negative status or allow selective targeting?
- What prevents the Cleric and Witch from establishing a repetitive transfer loop?

---

# 5.3 Rogue

### Archetype

**The Assassin / Opportunist**

The Rogue exploits conditions created by the party, using complementary weapons and carefully timed attacks.

The defining distinction from the Witch is that the Rogue recognizes and exploits opportunities already present in combat. The Witch deliberately creates danger and decides when to discharge it.

## Proposed mechanic — Dual wielding

Each die represents one weapon.

This is potentially one of the most distinctive ways to personalize the universal dice system.

### Option A — Higher and lower die

| Weapon | Die | Identity |
|---|---|---|
| Main hand | Higher die | Direct damage and execution |
| Off hand | Lower die | Preparation and exploitation |

The player always knows which weapon receives which result.

### Option B — Distinct colored dice

| Weapon | Die | Identity |
|---|---|---|
| Sword | Silver d12 | Direct attacks |
| Dagger | Black d12 | Precise attacks and setup |

This creates situations where the dagger rolls high and the sword rolls low, encouraging adaptation.

### Option C — Player-assigned weapons

The player chooses which die represents each weapon after rolling.

This preserves flexibility while allowing abilities to interact with weapon identity.

### My preference

Initially prototype Option A.

The Rogue becomes naturally proficient at exploiting low rolls without requiring additional dice manipulation.

However, I would preserve access to all five abilities with either weapon during the first test. Weapon restrictions can dramatically reduce the number of available combinations.

---

## Proposed mechanic — Exploitation

The Rogue gains additional effects against a boss suffering from particular conditions.

| Existing condition | Potential exploitation |
|---|---|
| Bleeding | Additional damage based on active Bleed. |
| Staggered | Enhanced execution attack. |
| Disabled capability | Exploit the exposed weakness. |
| Multiple negative statuses | Trigger additional attack effects. |
| Previously attacked this round | Follow-up attack. |
| Revealed consequence | Prepare an appropriate response. |

A major decision is whether exploitation consumes the original condition.

Consuming conditions creates competition with other heroes. Preserving conditions encourages cooperation but risks making accumulated statuses excessively valuable.

### Potential ability portfolio

| Ability | Function |
|---|---|
| Expose | Establish a vulnerability. |
| Twist the Knife | Exploit an existing negative status. |
| Off-Hand Strike | Extract value from a low die. |
| Execution | Deliver a powerful conditional attack. |
| Calculated Approach | Prepare a future opportunity or gain Focus. |

### Potential specializations

| Specialization | Playstyle |
|---|---|
| Assassin | Establish personal vulnerabilities and execute precise combinations. |
| Opportunist | Capitalize on conditions established by other heroes. |

### Open questions

- Do the weapons receive different dice automatically?
- What happens when both dice are identical?
- Can every ability be performed with either weapon?
- Should using the off hand first enhance the main hand?
- Should weapon order matter?
- Does exploitation consume statuses?
- Should the Rogue care about intensity, variety or simply presence of statuses?
- How effective should the Rogue be without assistance?
- Can the Rogue prepare opportunities that other heroes exploit?
- Should Focus be a major part of the Rogue's identity?

---

# 5.4 Witch

### Archetype

**The Blood Witch / Risk Manager**

The Witch deliberately accumulates a persistent, dangerous status before transferring it to the boss.

Her secondary identity is reliable foresight, allowing her to make informed decisions about increasingly dangerous situations.

## Established mechanics — Bleed

- Deals damage every round.
- Does not naturally decrease.
- Has no maximum.
- Scales linearly.
- Can be multiplied by certain events.
- Can be transferred.
- Can be treated.
- Treatment sacrifices accumulated offensive potential.
- Can be absorbed by the Cleric.
- Can create opportunities for the Rogue after transferring to the boss.

### Bleed accumulation

Assume the Witch gains 3 additional Bleed every round and receives damage after gaining it.

| Round | Current Bleed | Damage this round | Cumulative damage |
|---|---:|---:|---:|
| 1 | 3 | 3 | 3 |
| 2 | 6 | 6 | 9 |
| 3 | 9 | 9 | 18 |
| 4 | 12 | 12 | 30 |
| 5 | 15 | 15 | 45 |
| 6 | 18 | 18 | 63 |

There is an important mathematical distinction here.

Bleed's damage per stack is linear, but continuously accumulating Bleed produces **quadratic cumulative damage**.

This naturally creates pressure to discharge without requiring an arbitrary maximum.

---

## Proposed mechanic — Blood transfer

### Option A — Full transfer

Transfer all accumulated Bleed to the boss.

**Advantages**

- Clear payoff.
- Easy to understand.
- Strong buildup and recovery cycle.
- Creates a meaningful timing decision.

**Concerns**

- Repeated full transfers may become the dominant rotation.
- The Witch may have little reason to retain Bleed after a transfer becomes available.

### Option B — Partial transfer

Transfer a specified amount or proportion of accumulated Bleed.

**Advantages**

- Fine control over risk.
- Allows the Witch to remain partially empowered.
- Creates additional tactical decisions.

**Concerns**

- May reduce the tension of accumulating Bleed.
- Requires more calculation.
- Can create a stable optimal amount of Bleed.

### Option C — Tier-dependent transfer

| Roll | Effect |
|---|---|
| 1–6 | Transfer half your Bleed to the boss. Gain an additional benefit. |
| 7–12 | Transfer all your Bleed to the boss. |

This makes the decision dependent on both the roll and the current situation.

**My recommendation** is to begin with full transfer as the baseline mechanic and explore partial transfer through specialization.

---

## Proposed mechanic — Foresight

Foresight provides entirely reliable information.

The Witch can reveal upcoming consequences associated with the boss's action.

Potential applications include:

- Reveal the next effect card.
- Reveal a specific hero's upcoming effect.
- Reveal the next four effect cards.
- Reveal the next boss action.
- Reveal the remaining composition of an effect deck.

Reliability and completeness are separate design considerations. Foresight can be perfectly accurate while revealing only a limited amount of information.

### Example interaction

The Witch currently has 8 Bleed.

The boss is preparing a charge that applies another 2 Bleed.

Foresight reveals that the Witch will receive Hemorrhage, doubling her Bleed.

| Decision | Resulting personal Bleed |
|---|---:|
| Retain existing Bleed | 20 |
| Transfer all existing Bleed | 4 |
| Transfer half existing Bleed | 12 |
| Cleric absorbs existing Bleed | 4 |

Assumes the boss applies Bleed before Hemorrhage resolves.

The player can make a fully informed decision while still facing a difficult trade-off.

### Potential ability portfolio

| Ability | Function |
|---|---|
| Bloodletting | Gain Bleed for immediate offensive output. |
| Transfusion | Transfer accumulated Bleed to the boss. |
| Divination | Reveal upcoming consequences. |
| Crimson Rite | Benefit from currently accumulated Bleed. |
| Coagulation | Sacrifice offensive potential to stabilize personal health. |

### Potential specializations

| Specialization | Playstyle |
|---|---|
| Hemomancer | Accumulate substantial Bleed before a large transfer. |
| Seer | Use reliable information and controlled transfers to manage risk. |

### Critical open questions

- Does Bleed on the boss also persist indefinitely?
- Does transferred Bleed immediately damage the boss?
- Does the Witch transfer the status itself or convert it into damage?
- Can the boss remove accumulated Bleed?
- Can multiple transfers stack indefinitely on the boss?
- Can the Witch benefit from her own Bleed without consuming it?
- When does Bleed resolve relative to the boss attack?
- When does Bleed resolve relative to effect cards?
- Does the Witch have access to treatment without party assistance?
- Does foresight reveal card order, recipients or both?

**The persistence of Bleed on the boss is probably the most consequential unresolved balance question for this hero.** Early transfers could produce enormous cumulative damage over a long encounter.

---

# 5.5 Knight

### Archetype

**The Disruptor / Veteran**

The Knight protects the party through superior endurance, knowledge of enemy capabilities and the gradual elimination of dangerous outcomes.

The Knight has higher health, reducing the party resources required to keep them alive.

Their primary defensive contribution comes from interfering with the boss's future effectiveness.

## Proposed mechanic — Effect card removal

The Knight can remove previously resolved effect cards from circulation.

This is one of the mechanics I would prioritize prototyping.

It introduces:

- Long-term encounter planning.
- An incentive to learn boss behavior.
- A persistent defensive contribution.
- Decisions that become more meaningful as the encounter progresses.
- A form of progression within the encounter itself.

### Example effect deck

The boss has a charge action with a 12-card effect deck.

| Effect | Copies | Consequence |
|---|---:|---|
| Sidestep | 2 | Avoid an additional consequence and gain a benefit. |
| Stumble | 3 | Suffer a temporary penalty. |
| Collision | 3 | Take additional damage. |
| Hemorrhage | 2 | Double current Bleed. |
| Crushed | 2 | Take substantial damage. |

Suppose the Knight removes one previously resolved Hemorrhage.

| Deck state after reshuffling | Hemorrhage probability per draw |
|---|---:|
| Original deck | 16.7% |
| One copy removed | 9.1% |
| Both copies removed | 0% |

The Knight has permanently improved the party's prospects for the remainder of that encounter.

### Important distinction

Removing cards from the discard pile primarily protects **future rounds after a reshuffle**.

This means the value of the Knight depends heavily on:

- Encounter duration.
- Effect deck size.
- Number of cards drawn each round.
- Frequency of recurring boss actions.
- Reshuffle timing.

A large effect deck and infrequent reshuffles could make this mechanic ineffective even if the removed card is extremely dangerous.

---

## Proposed mechanic — Stagger

Stagger could interfere with the boss's capabilities while preserving the boss's fundamental attack.

Potential effects:

| Stagger application | Result |
|---|---|
| Reduced force | Reduce direct attack damage. |
| Interrupted follow-through | Disable a secondary attack component. |
| Delayed capability | Postpone a particular boss ability. |
| Exposed weakness | Create an opportunity for another hero. |
| Broken momentum | Prevent an attack from escalating. |
| Temporary disable | Suppress a specific boss capability for one round. |

Direct interference with status application is excluded from the Knight's identity.

### Potential ability portfolio

| Ability | Function |
|---|---|
| Shield Bash | Apply Stagger or exploit existing Stagger. |
| Battle Experience | Remove a resolved effect card from circulation. |
| Disarm | Temporarily disable a boss capability. |
| Crushing Blow | Deal damage against a disrupted enemy. |
| Hold Fast | Leverage superior endurance to contribute to party stability. |

### Potential specializations

| Specialization | Playstyle |
|---|---|
| Veteran | Gradually remove dangerous outcomes from effect decks. |
| Breaker | Frequently disrupt boss capabilities and create openings. |

### Open questions

- Can the Knight remove any discarded effect card or only their own?
- Can the Knight remove a card permanently for the encounter?
- Does removal require a particular ability tier?
- Can multiple copies of the same card be removed?
- Can the Knight remove beneficial cards?
- Are some cards immune to removal?
- Can the Knight interact with the current draw pile?
- How often should a typical effect deck reshuffle?
- Does Stagger accumulate?
- Is Stagger a status, a condition or a separate boss mechanic?
- What determines which boss capabilities can be disabled?
- Can the same capability be disabled consecutively?
- Does disabling a capability reveal the boss's fallback behavior?

---

# 6. Health, statuses and treatment

## 6.1 Survival model

The established survival model includes:

- Direct healing.
- Regeneration.
- Treatment.
- Status transfer.
- Higher maximum health.
- Boss disruption.
- Information gathering.
- Effect deck manipulation.

These mechanics address different components of attrition.

| Mechanic | Problem addressed |
|---|---|
| Healing | Damage already suffered |
| Regeneration | Sustained health loss |
| Treatment | Persistent negative conditions |
| Absorption | Dangerous status distribution |
| Foresight | Uncertainty |
| Stagger | Immediate boss effectiveness |
| Effect removal | Recurring future danger |
| Maximum health | Capacity to withstand consequences |

## 6.2 Treatment accessibility

I would explore a hybrid model.

### Shared party treatment

The party has access to a limited method of treating negative statuses regardless of composition.

### Character-specific treatment

Certain heroes possess more efficient, specialized or advantageous ways of managing statuses.

| Hero | Potential treatment interaction |
|---|---|
| Cleric | Transfer statuses and benefit from carrying them. |
| Rogue | Rely more heavily on shared or allied treatment. |
| Witch | Transfer personal Bleed offensively. |
| Knight | Withstand more consequences through superior health. |

This preserves the importance of party composition while allowing encounters to remain possible without a dedicated support hero.

It also allows treatment to be a strategic sacrifice for the Witch and Cleric.

## 6.3 Potential shared treatment implementations

| Method | Cost | Design consequence |
|---|---|---|
| Universal treatment ability | One die | Competes directly with class abilities |
| Consumable supplies | Limited inventory | Introduces encounter or run-level attrition |
| Shared treatment pool | Collective resource | Encourages party prioritization |
| Equipment-based treatment | Equipment opportunity cost | Supports alternative builds |
| Between-round treatment | Limited uses | Preserves the regular action economy |
| Sacrifice an ability activation | One action | Creates immediate tactical tension |

My initial preference is limited shared supplies with character-specific alternatives.

This avoids adding a sixth universal ability to every character while retaining an emergency option.

### Open questions

- Does treatment remove an entire status or a number of stacks?
- Does treatment cost an action?
- Can a hero treat another hero?
- Are supplies shared across encounters?
- Can treatment be used after seeing an effect card?
- Should every negative status be treatable?
- Can treatment remove beneficial statuses accidentally?
- Can regeneration offset Bleed indefinitely?
- Is healing limited by uses, dice results or opportunity cost?
- What happens when a hero reaches zero health?
- Does the party have access to revival?

---

# 7. Upgrades and specialization

## 7.1 Established progression rules

- Upgrades persist for the current run.
- Upgrades cannot be rearranged between encounters.
- Specialization may introduce trade-offs.
- Upgrades can modify thresholds.
- Upgrades can modify ability functionality.
- Equipment should preserve fundamental hero rotations.
- Each hero should support at least two meaningful builds.
- Individual upgrades do not need to improve multiple characteristics.

## 7.2 Upgrade categories

| Category | Example |
|---|---|
| Threshold expansion | Expand a preparation tier from 1–4 to 1–6. |
| Threshold contraction | Reduce an undesirable tier from 1–5 to 1–3. |
| Ability synergy | Following an absorption, enhance your next healing ability. |
| Risk modification | Generate additional Bleed for greater damage. |
| Persistence | Retain a benefit into the following round. |
| Target modification | Allow an ability to affect another hero. |
| Conditional enhancement | Gain an additional effect against a Staggered boss. |
| Cost modification | Reduce the health cost of an ability. |
| Information | Reveal an additional effect card. |
| Reliability | Gain Focus after fulfilling a condition. |

## 7.3 Example specialization branches

### Witch — Transfusion

**Base ability**

| Roll | Effect |
|---|---|
| 1–6 | Transfer half your Bleed. |
| 7–12 | Transfer all your Bleed. |

**Specialization A — Exsanguination**

| Roll | Effect |
|---|---|
| 1–4 | Transfer half your Bleed. |
| 5–12 | Transfer all your Bleed. |

**Specialization B — Controlled Release**

| Roll | Effect |
|---|---|
| 1–8 | Transfer half your Bleed and gain a secondary benefit. |
| 9–12 | Transfer all your Bleed. |

The first specialization improves access to complete discharge.

The second encourages maintaining personal Bleed.

Both preserve the identity of the ability.

---

## 7.4 Equipment and ability modifications

I would distinguish equipment from specialization through the scope of their effects.

| | Equipment | Ability modification |
|---|---|---|
| Scope | Hero-wide or situational | Specific ability |
| Purpose | Complement a build | Define a build |
| Typical impact | Minor to moderate | Moderate to substantial |
| Examples | Additional health, conditional Focus | Threshold shifts, alternate effects |
| Rotation impact | Limited | Potentially significant |

### Movable upgrade cubes

Your earlier idea of movable upgrade cubes can still work with permanent run-specific commitments.

A cube could represent an available upgrade before placement. Once committed to an ability, it remains there for the run.

This could make progression visually understandable without introducing an additional currency system.

### Open questions

- How frequently does a hero receive an upgrade?
- Are upgrades selected freely or offered randomly?
- Can an ability be upgraded multiple times?
- Are specialization branches mutually exclusive?
- Can different threshold adjustments stack?
- Can a tier be completely eliminated?
- Is there a minimum permissible tier width?
- Does equipment remain interchangeable during a run?
- Does each hero have individual equipment slots?
- Should every run guarantee a viable specialization?
- How much influence should the player have over their eventual build?

---

# 8. Boss and effect deck design

## 8.1 Terminology

I would recommend **Aftermath** as the working name for the individual cards.

| Name | Implication |
|---|---|
| **Aftermath** | Consequences arising from an action |
| Fallout | Secondary consequences, generally negative |
| Repercussion | Punishment or negative consequence |
| Reaction | Something performed in response |
| Fate | Uncertainty and destiny |
| Ordeal | A challenge endured by a hero |
| Incident | An individual occurrence |
| Outcome | Neutral and mechanically clear |
| Complication | Additional difficulty |
| Fortune | Positive and negative possibilities |

Aftermath accommodates both beneficial and harmful outcomes and is sufficiently broad to support different bosses.

Suggested terminology:

- **Intent** — The boss's revealed upcoming action.
- **Action** — The execution of that intent.
- **Aftermath Deck** — The collection of potential individual consequences.
- **Aftermath Card** — An individual hero's consequence.
- **Discard Pile** — Previously resolved cards.
- **Removed** — Cards excluded from future reshuffles.

---

## 8.2 Example boss action

# Rampaging Charge

*The creature lowers its head and tears through the formation, scattering the party against the surrounding ruins.*

### Intent

- Deal 6 damage to every hero.
- Apply 2 Bleed to every hero.
- Each hero draws one Charge Aftermath card.

### Charge Aftermath Deck

| Card | Copies | Effect |
|---|---:|---|
| Narrow Escape | 1 | Gain Focus. |
| Sure Footing | 1 | Suffer no additional consequence. |
| Trip and Fall | 3 | Suffer a temporary impairment. |
| Against the Wall | 3 | Take 3 additional damage. |
| Hemorrhage | 2 | Double your current Bleed. |
| Crushed Against a Pillar | 2 | Take 6 additional damage. |
| **Total** | **12** | |

The numerical values and composition are illustrative.

### Character interactions

| Hero | Response |
|---|---|
| Cleric | Absorb dangerous existing Bleed before the charge. |
| Rogue | Exploit damage and statuses established by other heroes. |
| Witch | Reveal the Aftermath cards and determine whether to discharge. |
| Knight | Remove previously resolved Hemorrhage cards or disrupt the charge. |

One boss action can create four substantially different tactical problems.

---

## 8.3 Aftermath deck architecture

### Option A — Individual decks per boss action

Every action has its own unique deck.

**Advantages**

- Strong thematic connection.
- Players learn specific attacks.
- Foresight has clear meaning.
- Knight disruption can be targeted.

**Concerns**

- More content required.
- Individual decks may rarely reshuffle.
- Removal effects may take too long to matter.

### Option B — Shared boss deck

Every action draws from a common boss-specific deck.

**Advantages**

- More frequent reshuffles.
- Greater consistency for deck manipulation.
- Lower content requirements.

**Concerns**

- Weaker relationship between actions and consequences.
- Generic effects may become repetitive.

### Option C — Action family decks

Related boss actions share an Aftermath deck.

| Action family | Possible boss actions |
|---|---|
| Charge | Rampage, Trample, Stampede |
| Claw | Rend, Swipe, Maul |
| Roar | Intimidate, Frenzy, Terrify |
| Blood | Hemorrhage, Feast, Bloodlust |

**I would prototype Option C first** if the boss has multiple related actions. It preserves thematic specificity while giving the Knight more opportunities to influence future draws.

If the boss has only a few frequently repeated actions, Option A may be entirely sufficient.

---

## 8.4 Deck size and encounter duration

Assuming four heroes draw one card each time a particular deck is used:

| Deck size | Full party draws before depletion |
|---|---:|
| 8 cards | 2 |
| 12 cards | 3 |
| 16 cards | 4 |
| 20 cards | 5 |
| 24 cards | 6 |

For example, a boss with three separate 16-card decks rotating evenly would require twelve rounds to exhaust all three decks once.

If an encounter lasts eight rounds, the Knight's discard removal ability might never influence a draw.

This is an important dependency between class design and encounter design.

### Potential solutions

- Smaller decks containing duplicate cards.
- More frequent use of particular action families.
- Scheduled reshuffles.
- Reshuffling when the boss changes phases.
- Returning discarded cards to the draw pile through specific boss mechanics.
- Allowing the Knight limited interaction with upcoming cards.

---

## 8.5 Difficulty modifiers

Beneficial Aftermath cards also provide an interesting way to modify difficulty.

| Difficulty | Potential adjustment |
|---|---|
| Accessible | Additional beneficial outcomes |
| Standard | Occasional beneficial outcomes |
| Challenging | Fewer beneficial outcomes |
| Severe | Replace beneficial outcomes with harmful alternatives |
| Nightmare | Introduce more dangerous interactions and escalation |

Changing deck composition allows difficulty to influence decision-making while retaining familiar boss actions.

### Open questions

- Does each action have a separate deck?
- Are Aftermath decks shuffled only when exhausted?
- Are cards drawn in fixed party order?
- Are all four cards revealed simultaneously?
- Can players inspect the entire deck composition?
- Can players inspect the discard pile?
- Can players inspect remaining card counts?
- Are removed cards visible?
- Can beneficial outcomes undo part of the original boss action?
- Does dodging prevent the original damage, Bleed or only additional consequences?
- Can heroes make choices after revealing an Aftermath card?
- Do boss phases modify existing decks or introduce new ones?

The timing of dodging is particularly important. If the boss action has already resolved, a successful dodge requires either reversing part of the action or defining it as avoidance of an additional consequence.

---

# 9. Party synergy and encounter variety

## 9.1 Hero interaction matrix

| | Cleric | Rogue | Witch | Knight |
|---|---|---|---|---|
| **Cleric** | — | Sustains an offensively specialized hero | Absorbs dangerous personal Bleed | Supports extended encounters |
| **Rogue** | Exploits conditions established by support abilities | — | Exploits transferred Bleed | Exploits Stagger and disabled capabilities |
| **Witch** | Supplies optional Burden | Establishes offensive opportunities | — | Reveals dangerous consequences |
| **Knight** | Reduces future pressure on healing | Creates attack openings | Reduces uncertainty surrounding dangerous turns | — |

## 9.2 Potential sources of strategic tension

The party should have opportunities to disagree about the best use of a resource.

| Interaction | Strategic tension |
|---|---|
| Cleric and Witch | Absorbing Bleed protects the Witch but reduces her offensive potential. |
| Cleric and treatment | Removing statuses improves survival but reduces Burden. |
| Witch and Rogue | Transferring Bleed early enables exploitation but sacrifices buildup. |
| Knight and Witch | Removing dangerous outcomes reduces the future value of foresight. |
| Rogue and Knight | Acting before the Knight may prevent exploitation of Stagger. |
| Party and healing | Spending an action on recovery reduces immediate offensive output. |

These relationships are particularly desirable because they provide depth without requiring additional enemies.

## 9.3 Single-target encounter variety

Future bosses can challenge different aspects of the party's established strategies.

| Boss archetype | Primary challenge |
|---|---|
| Attrition | Persistent health loss |
| Executioner | Severe consequences for injured heroes |
| Escalation | Increasing danger over time |
| Corruption | Accumulation of negative statuses |
| Predator | Exploitation of existing vulnerabilities |
| Unpredictable | Diverse Aftermath decks |
| Armored | Limited windows of vulnerability |
| Adaptive | Changes capabilities in response to player behavior |
| Phase-based | Changes the meaning of established strategies |
| Exhaustion | Forces difficult treatment and recovery decisions |

Additional enemies are unnecessary to produce any of these challenges.

---

# 10. Design priorities for the next grilling session

## 10.1 Current status

| Priority | Topic | Status | Remaining issue |
|---:|---|---|---|
| 1 | Dice economy | Established | Assignment and resolution order |
| 2 | Action economy | Mostly established | Decision density and initiative |
| 3 | Ability tiers | Established | Individual tier patterns |
| 4 | Boss structure | Mostly established | Deck architecture |
| 5 | Hidden information | Mostly established | Information accessibility |
| 6 | Status system | Partial | Timing and persistence |
| 7 | Attrition | Partial | Health and healing economy |
| 8 | Treatment | Open | Accessibility and cost |
| 9 | Class identity | Strong direction | Specific mechanics and abilities |
| 10 | Party synergy | Strong direction | Consumption and sequencing |
| 11 | Specialization | Mostly established | Upgrade implementation |
| 12 | Progression | Partial | Acquisition frequency and equipment |
| 13 | Encounter variety | Deferred | Additional bosses |
| 14 | Balance | Deferred | Prototype and playtesting |

---

## 10.2 Questions I would resolve next

### A. Encounter duration

This influences almost every other system.

- How many rounds should an average boss encounter last?
- How long should an individual encounter take in real time?
- How many times should a boss repeat a particular action?
- Should a boss encounter have distinct phases?
- Should there be an inevitable escalation mechanic?
- How many rounds should an unsupported hero survive?

### B. Status resolution

- When does Bleed deal damage?
- When does regeneration restore health?
- Does healing resolve before or after damage-over-time effects?
- Do newly applied statuses resolve immediately?
- Can transferring a status change how often it resolves?
- Can a hero die before receiving their scheduled regeneration?
- Do statuses persist between encounters?

### C. Treatment economy

- Is treatment always available?
- Does treatment require a die?
- How many stacks does treatment remove?
- Is treatment shared?
- Is treatment replenished?
- Can a party survive without a Cleric?
- Should a party without a Cleric need to alter its equipment choices?

### D. Boss information

- Is the composition of an Aftermath deck public knowledge?
- Is its remaining composition public knowledge?
- Is the recipient of each card predetermined?
- Does foresight reveal upcoming cards before dice assignment?
- How frequently do reshuffles occur?
- Can the Knight permanently remove every copy of a harmful outcome?

### E. Hero composition

- Are these four heroes always the party?
- Is the eventual roster larger than four?
- Can the same hero appear multiple times?
- Can the player change heroes during a run?
- Should every combination of four heroes be viable?
- Are encounters balanced around particular class interactions?

---

# 11. Recommended prototype

Before designing a large roster, extensive equipment system or multiple bosses, I would establish the smallest combat environment capable of testing all four identities.

| Component | Initial prototype |
|---|---|
| Heroes | 4 |
| Abilities per hero | 5 |
| Total hero abilities | 20 |
| Tiers per ability | 1–3 |
| Dice per hero | 2d12 |
| Actions per round | 8 hero actions |
| Bosses | 1 |
| Boss actions | 3 |
| Aftermath decks | 1–3, depending on action frequency |
| Deck size | 8–12 cards initially |
| Persistent damaging status | Bleed |
| Persistent beneficial status | Regeneration |
| Dice manipulation | Focus |
| Boss disruption | Stagger and card removal |
| Treatment | One shared method |
| Specializations | 2 proposed per hero, introduced after baseline testing |

## What the prototype needs to demonstrate

1. A player can roll a 1 and still find an interesting use for it.
2. A player cannot rely on the same two abilities every round.
3. The Witch experiences genuine tension between accumulating and transferring Bleed.
4. The Cleric benefits from suffering without making suffering trivial.
5. The Rogue recognizes opportunities created by other heroes.
6. The Knight has a measurable influence on future boss consequences.
7. The Aftermath deck creates uncertainty without routinely invalidating informed decisions.
8. Healing and treatment impose meaningful opportunity costs.
9. A single enemy can sustain an entire encounter.
10. Threshold adjustments produce recognizably different playstyles.

---

## My strongest design takeaway

I think the game has three particularly promising mechanics that deserve protection as development continues.

**1. Mutually exclusive ability tiers**

A die determines which version of an ability is available. This allows progression to change playstyles through probability distribution.

**2. Boss-specific Aftermath decks**

The boss communicates its intention while retaining uncertainty about individual consequences. This gives the Witch and Knight distinct ways to interact with the same source of danger.

**3. Negative statuses as strategically valuable conditions**

The Cleric wants to carry them, the Witch wants to accumulate and transfer them, the Rogue wants to exploit them, and the Knight wants to reduce the recurrence of dangerous consequences.


Together, these mechanics give the game a coherent identity. Each hero participates in the same underlying combat problem while having a fundamentally different reason to care about its outcome.

# IMPORTANT:
Do not minify your game's code, so that it can be easily fixed if necessary. Use TypeScript as your source language.
