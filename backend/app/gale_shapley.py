"""
Gale-Shapley Stable Marriage Algorithm implementation.

Supports:
- Man-optimal matching (men propose)
- Woman-optimal matching (women propose)
- Full step-by-step trace of proposals/rejections/engagements
- Stability verification
"""
from dataclasses import dataclass, field
from typing import Dict, List, Tuple


class InvalidPreferenceError(ValueError):
    pass


@dataclass
class Step:
    round: int
    proposer: str
    proposed_to: str
    action: str  # "propose", "accept", "reject", "replace"
    detail: str


@dataclass
class AlgorithmResult:
    steps: List[Step] = field(default_factory=list)
    matching: Dict[str, str] = field(default_factory=dict)  # proposer_group -> partner
    is_stable: bool = False
    blocking_pairs: List[Tuple[str, str]] = field(default_factory=list)


def validate_preferences(men_prefs: Dict[str, List[str]], women_prefs: Dict[str, List[str]]) -> None:
    men = set(men_prefs.keys())
    women = set(women_prefs.keys())

    if len(men) != len(women):
        raise InvalidPreferenceError(
            f"Number of men ({len(men)}) must equal number of women ({len(women)})."
        )
    if not men or not women:
        raise InvalidPreferenceError("Preference lists cannot be empty.")

    for m, prefs in men_prefs.items():
        if set(prefs) != women:
            raise InvalidPreferenceError(
                f"Man '{m}' preference list {prefs} must be a permutation of all women {sorted(women)}."
            )
        if len(prefs) != len(set(prefs)):
            raise InvalidPreferenceError(f"Man '{m}' has duplicate entries in preference list.")

    for w, prefs in women_prefs.items():
        if set(prefs) != men:
            raise InvalidPreferenceError(
                f"Woman '{w}' preference list {prefs} must be a permutation of all men {sorted(men)}."
            )
        if len(prefs) != len(set(prefs)):
            raise InvalidPreferenceError(f"Woman '{w}' has duplicate entries in preference list.")


def _run(proposer_prefs: Dict[str, List[str]], receiver_prefs: Dict[str, List[str]]) -> AlgorithmResult:
    """
    Generic Gale-Shapley: `proposer_prefs` group proposes to `receiver_prefs` group.
    Calling with (men, women) gives the proposer-optimal (here: man-optimal) matching.
    Calling with (women, men) gives the woman-optimal matching.
    """
    validate_preferences(proposer_prefs, receiver_prefs) if False else None  # validated by caller

    free_proposers = list(proposer_prefs.keys())
    next_proposal_index = {p: 0 for p in proposer_prefs}
    receiver_partner: Dict[str, str] = {}
    receiver_rank = {
        r: {name: idx for idx, name in enumerate(prefs)} for r, prefs in receiver_prefs.items()
    }

    steps: List[Step] = []
    round_no = 0

    while free_proposers:
        round_no += 1
        proposer = free_proposers.pop(0)
        prefs = proposer_prefs[proposer]

        if next_proposal_index[proposer] >= len(prefs):
            # Should not happen if preference lists are complete permutations
            continue

        target = prefs[next_proposal_index[proposer]]
        next_proposal_index[proposer] += 1

        steps.append(Step(round_no, proposer, target, "propose", f"{proposer} proposes to {target}"))

        if target not in receiver_partner:
            receiver_partner[target] = proposer
            steps.append(Step(round_no, proposer, target, "accept", f"{target} accepts {proposer} (was free)"))
        else:
            current = receiver_partner[target]
            if receiver_rank[target][proposer] < receiver_rank[target][current]:
                receiver_partner[target] = proposer
                steps.append(Step(round_no, proposer, target, "replace",
                                   f"{target} prefers {proposer} over {current}; {current} is now free"))
                free_proposers.append(current)
            else:
                steps.append(Step(round_no, proposer, target, "reject",
                                   f"{target} rejects {proposer} (prefers current partner {current})"))
                free_proposers.append(proposer)

    matching = {partner: receiver for receiver, partner in receiver_partner.items()}
    result = AlgorithmResult(steps=steps, matching=matching)
    return result


def check_stability(men_prefs: Dict[str, List[str]], women_prefs: Dict[str, List[str]],
                     matching: Dict[str, str]) -> Tuple[bool, List[Tuple[str, str]]]:
    """matching maps man -> woman."""
    woman_partner = {w: m for m, w in matching.items()}
    men_rank = {m: {w: i for i, w in enumerate(prefs)} for m, prefs in men_prefs.items()}
    women_rank = {w: {m: i for i, m in enumerate(prefs)} for w, prefs in women_prefs.items()}

    blocking_pairs = []
    for m, w in matching.items():
        m_rank_current = men_rank[m][w]
        for other_w in men_prefs[m][:m_rank_current]:  # women m prefers over his match
            other_m = woman_partner[other_w]
            if women_rank[other_w][m] < women_rank[other_w][other_m]:
                blocking_pairs.append((m, other_w))

    return (len(blocking_pairs) == 0, blocking_pairs)


def run_gale_shapley(men_prefs: Dict[str, List[str]], women_prefs: Dict[str, List[str]]) -> Dict:
    """
    Runs both man-optimal and woman-optimal versions, verifies stability,
    and returns a full result dict suitable for JSON serialization.
    """
    validate_preferences(men_prefs, women_prefs)

    man_optimal = _run(men_prefs, women_prefs)  # men propose
    woman_optimal_raw = _run(women_prefs, men_prefs)  # women propose
    # woman_optimal_raw.matching maps woman -> man; invert to man -> woman for consistency
    woman_optimal_matching = {m: w for w, m in woman_optimal_raw.matching.items()}

    stable, blocking = check_stability(men_prefs, women_prefs, man_optimal.matching)

    return {
        "steps": [s.__dict__ for s in man_optimal.steps],
        "man_optimal_matching": man_optimal.matching,
        "woman_optimal_matching": woman_optimal_matching,
        "is_stable": stable,
        "blocking_pairs": blocking,
        "complexities": {
            "time": "O(n^2)",
            "space": "O(n^2)",
            "note": "n = number of men = number of women; each of the n^2 possible "
                    "proposals happens at most once."
        }
    }
