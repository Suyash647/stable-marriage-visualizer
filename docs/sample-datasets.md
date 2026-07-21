# Sample Datasets

## Classic 3x3 example

```json
{
  "men_preferences": {"A": ["X","Y","Z"], "B": ["Y","X","Z"], "C": ["Z","X","Y"]},
  "women_preferences": {"X": ["B","C","A"], "Y": ["A","B","C"], "Z": ["C","A","B"]}
}
```

## Case where man-optimal ≠ woman-optimal

```json
{
  "men_preferences": {"A": ["X","Y"], "B": ["Y","X"]},
  "women_preferences": {"X": ["B","A"], "Y": ["A","B"]}
}
```
Man-optimal: A-X, B-Y. Woman-optimal: A-Y, B-X. Both are stable.

## 4x4 example

```json
{
  "men_preferences": {
    "A": ["W","X","Y","Z"], "B": ["X","W","Z","Y"],
    "C": ["Y","Z","W","X"], "D": ["Z","Y","X","W"]
  },
  "women_preferences": {
    "W": ["A","B","C","D"], "X": ["B","A","D","C"],
    "Y": ["C","D","A","B"], "Z": ["D","C","B","A"]
  }
}
```
