import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.gale_shapley import (
    run_gale_shapley,
    validate_preferences,
    check_stability,
    InvalidPreferenceError,
)


# ---------- Shared sample data ----------
MEN = {
    "A": ["X", "Y", "Z"],
    "B": ["Y", "X", "Z"],
    "C": ["Z", "X", "Y"],
}
WOMEN = {
    "X": ["B", "C", "A"],
    "Y": ["A", "B", "C"],
    "Z": ["C", "A", "B"],
}


class TestValidCases(unittest.TestCase):
    """10 valid test cases."""

    def test_01_classic_3x3_example(self):
        result = run_gale_shapley(MEN, WOMEN)
        self.assertTrue(result["is_stable"])
        self.assertEqual(len(result["man_optimal_matching"]), 3)

    def test_02_matching_is_bijection(self):
        result = run_gale_shapley(MEN, WOMEN)
        matched_women = list(result["man_optimal_matching"].values())
        self.assertEqual(len(matched_women), len(set(matched_women)))

    def test_03_single_pair(self):
        men = {"A": ["X"]}
        women = {"X": ["A"]}
        result = run_gale_shapley(men, women)
        self.assertEqual(result["man_optimal_matching"], {"A": "X"})
        self.assertTrue(result["is_stable"])

    def test_04_two_pairs_no_conflict(self):
        men = {"A": ["X", "Y"], "B": ["Y", "X"]}
        women = {"X": ["A", "B"], "Y": ["B", "A"]}
        result = run_gale_shapley(men, women)
        self.assertEqual(result["man_optimal_matching"], {"A": "X", "B": "Y"})
        self.assertTrue(result["is_stable"])

    def test_05_identical_preferences_all_men(self):
        men = {"A": ["X", "Y", "Z"], "B": ["X", "Y", "Z"], "C": ["X", "Y", "Z"]}
        women = {"X": ["A", "B", "C"], "Y": ["A", "B", "C"], "Z": ["A", "B", "C"]}
        result = run_gale_shapley(men, women)
        self.assertTrue(result["is_stable"])
        self.assertEqual(result["man_optimal_matching"]["A"], "X")

    def test_06_man_optimal_and_woman_optimal_both_stable(self):
        result = run_gale_shapley(MEN, WOMEN)
        stable_mo, blocking_mo = check_stability(MEN, WOMEN, result["man_optimal_matching"])
        stable_wo, blocking_wo = check_stability(MEN, WOMEN, result["woman_optimal_matching"])
        self.assertTrue(stable_mo)
        self.assertTrue(stable_wo)

    def test_07_steps_are_generated(self):
        result = run_gale_shapley(MEN, WOMEN)
        self.assertGreater(len(result["steps"]), 0)
        for step in result["steps"]:
            self.assertIn(step["action"], {"propose", "accept", "reject", "replace"})

    def test_08_complexities_present(self):
        result = run_gale_shapley(MEN, WOMEN)
        self.assertEqual(result["complexities"]["time"], "O(n^2)")
        self.assertEqual(result["complexities"]["space"], "O(n^2)")

    def test_09_four_by_four(self):
        men = {
            "A": ["W", "X", "Y", "Z"],
            "B": ["X", "W", "Z", "Y"],
            "C": ["Y", "Z", "W", "X"],
            "D": ["Z", "Y", "X", "W"],
        }
        women = {
            "W": ["A", "B", "C", "D"],
            "X": ["B", "A", "D", "C"],
            "Y": ["C", "D", "A", "B"],
            "Z": ["D", "C", "B", "A"],
        }
        result = run_gale_shapley(men, women)
        self.assertTrue(result["is_stable"])
        self.assertEqual(len(result["man_optimal_matching"]), 4)

    def test_10_no_blocking_pairs_on_stable_matching(self):
        result = run_gale_shapley(MEN, WOMEN)
        self.assertEqual(result["blocking_pairs"], [])


class TestEdgeCases(unittest.TestCase):
    """5 edge cases."""

    def test_edge_01_single_man_single_woman(self):
        result = run_gale_shapley({"A": ["X"]}, {"X": ["A"]})
        self.assertEqual(result["man_optimal_matching"], {"A": "X"})

    def test_edge_02_reverse_preferences_everyone_last_choice(self):
        men = {"A": ["Y", "Z", "X"], "B": ["Z", "X", "Y"], "C": ["X", "Y", "Z"]}
        women = {"X": ["A", "B", "C"], "Y": ["B", "C", "A"], "Z": ["C", "A", "B"]}
        result = run_gale_shapley(men, women)
        self.assertTrue(result["is_stable"])

    def test_edge_03_man_optimal_differs_from_woman_optimal(self):
        # Classic example where the two optimal matchings genuinely differ
        men = {"A": ["X", "Y"], "B": ["Y", "X"]}
        women = {"X": ["B", "A"], "Y": ["A", "B"]}
        result = run_gale_shapley(men, women)
        self.assertTrue(result["is_stable"])
        # man-optimal: A-X, B-Y ; woman-optimal: A-Y, B-X
        self.assertNotEqual(result["man_optimal_matching"], result["woman_optimal_matching"])

    def test_edge_04_large_uniform_ring_preferences(self):
        n = 6
        names_m = [f"M{i}" for i in range(n)]
        names_w = [f"W{i}" for i in range(n)]
        men = {m: names_w[:] for m in names_m}
        women = {w: names_m[:] for w in names_w}
        result = run_gale_shapley(men, women)
        self.assertTrue(result["is_stable"])
        self.assertEqual(len(result["man_optimal_matching"]), n)

    def test_edge_05_all_women_agree_all_men_agree_order(self):
        # Everyone ranks the same way -> unique stable matching, deterministic
        men = {"A": ["X", "Y"], "B": ["X", "Y"]}
        women = {"X": ["A", "B"], "Y": ["A", "B"]}
        result = run_gale_shapley(men, women)
        self.assertEqual(result["man_optimal_matching"]["X" if False else "A"], "X")
        self.assertTrue(result["is_stable"])


class TestInvalidInputs(unittest.TestCase):
    """5 invalid input cases."""

    def test_invalid_01_mismatched_group_sizes(self):
        men = {"A": ["X"], "B": ["X"]}
        women = {"X": ["A", "B"]}
        with self.assertRaises(InvalidPreferenceError):
            validate_preferences(men, women)

    def test_invalid_02_empty_preferences(self):
        with self.assertRaises(InvalidPreferenceError):
            validate_preferences({}, {})

    def test_invalid_03_incomplete_preference_list(self):
        men = {"A": ["X"], "B": ["X", "Y"]}
        women = {"X": ["A", "B"], "Y": ["A", "B"]}
        with self.assertRaises(InvalidPreferenceError):
            validate_preferences(men, women)

    def test_invalid_04_duplicate_entries_in_preference_list(self):
        men = {"A": ["X", "X"], "B": ["X", "Y"]}
        women = {"X": ["A", "B"], "Y": ["A", "B"]}
        with self.assertRaises(InvalidPreferenceError):
            validate_preferences(men, women)

    def test_invalid_05_unknown_name_in_preference_list(self):
        men = {"A": ["X", "Q"], "B": ["X", "Y"]}
        women = {"X": ["A", "B"], "Y": ["A", "B"]}
        with self.assertRaises(InvalidPreferenceError):
            validate_preferences(men, women)


if __name__ == "__main__":
    unittest.main(verbosity=2)
