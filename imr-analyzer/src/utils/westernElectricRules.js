/**
 * Western Electric Rules for I-MR Control Charts
 *
 * All rules operate on individual values vs. their control limits.
 * Each returns an array of flagged point indices and a description.
 *
 * Rule 1: 1 point > 3σ from center line
 * Rule 2: 2 of 3 consecutive points > 2σ (same side)
 * Rule 3: 4 of 5 consecutive points > 1σ (same side)
 * Rule 4: 8 consecutive points on same side of center line
 * Rule 5: 6 points in a row steadily increasing or decreasing
 * Rule 6: 15 points in a row within 1σ of center line (either side)
 * Rule 7: 14 points in a row alternating up and down
 * Rule 8: 8 points in a row beyond 1σ (either side)
 */

export const RULE_DEFINITIONS = [
  { id: 1, label: 'Rule 1', description: '1 point beyond ±3σ (control limits)', enabled: true },
  { id: 2, label: 'Rule 2', description: '2 of 3 consecutive points beyond ±2σ (same side)', enabled: true },
  { id: 3, label: 'Rule 3', description: '4 of 5 consecutive points beyond ±1σ (same side)', enabled: true },
  { id: 4, label: 'Rule 4', description: '8 consecutive points on same side of center line', enabled: true },
  { id: 5, label: 'Rule 5', description: '6 points in a row steadily increasing or decreasing', enabled: true },
  { id: 6, label: 'Rule 6', description: '15 points in a row within ±1σ of center line', enabled: false },
  { id: 7, label: 'Rule 7', description: '14 points alternating up and down', enabled: false },
  { id: 8, label: 'Rule 8', description: '8 points in a row beyond ±1σ (either side)', enabled: false },
];

/**
 * Apply enabled Western Electric rules to the analysis result
 * @param {Object} calc - output of calculateIMR
 * @param {number[]} enabledRules - array of rule IDs to apply
 * @returns {Map<number, Set<number>>} map of ruleId → set of flagged point indices
 */
export function applyRules(calc, enabledRules) {
  const { points, xBar, i_UCL, i_LCL, i_UCL1, i_LCL1, i_UCL2, i_LCL2 } = calc;
  const values = points.map((p) => p.value);
  const n = values.length;

  const violations = new Map(); // ruleId → Set of indices

  const addViolation = (ruleId, indices) => {
    if (!violations.has(ruleId)) violations.set(ruleId, new Set());
    const set = violations.get(ruleId);
    indices.forEach((i) => set.add(i));
  };

  // --- Rule 1: Beyond ±3σ ---
  if (enabledRules.includes(1)) {
    for (let i = 0; i < n; i++) {
      if (values[i] > i_UCL || values[i] < i_LCL) {
        addViolation(1, [i]);
      }
    }
  }

  // --- Rule 2: 2 of 3 beyond ±2σ (same side) ---
  if (enabledRules.includes(2)) {
    for (let i = 2; i < n; i++) {
      const window = [i - 2, i - 1, i];
      const aboveCount = window.filter((j) => values[j] > i_UCL2).length;
      const belowCount = window.filter((j) => values[j] < i_LCL2).length;
      if (aboveCount >= 2 || belowCount >= 2) {
        addViolation(2, window.filter((j) =>
          values[j] > i_UCL2 || values[j] < i_LCL2
        ));
      }
    }
  }

  // --- Rule 3: 4 of 5 beyond ±1σ (same side) ---
  if (enabledRules.includes(3)) {
    for (let i = 4; i < n; i++) {
      const window = [i - 4, i - 3, i - 2, i - 1, i];
      const aboveCount = window.filter((j) => values[j] > i_UCL1).length;
      const belowCount = window.filter((j) => values[j] < i_LCL1).length;
      if (aboveCount >= 4 || belowCount >= 4) {
        addViolation(3, window.filter((j) =>
          values[j] > i_UCL1 || values[j] < i_LCL1
        ));
      }
    }
  }

  // --- Rule 4: 8 consecutive points same side of center line ---
  if (enabledRules.includes(4)) {
    for (let i = 7; i < n; i++) {
      const window = [i - 7, i - 6, i - 5, i - 4, i - 3, i - 2, i - 1, i];
      const allAbove = window.every((j) => values[j] > xBar);
      const allBelow = window.every((j) => values[j] < xBar);
      if (allAbove || allBelow) {
        addViolation(4, window);
      }
    }
  }

  // --- Rule 5: 6 points steadily increasing or decreasing ---
  if (enabledRules.includes(5)) {
    for (let i = 5; i < n; i++) {
      const window = [i - 5, i - 4, i - 3, i - 2, i - 1, i];
      let increasing = true, decreasing = true;
      for (let k = 1; k < window.length; k++) {
        if (values[window[k]] <= values[window[k - 1]]) increasing = false;
        if (values[window[k]] >= values[window[k - 1]]) decreasing = false;
      }
      if (increasing || decreasing) {
        addViolation(5, window);
      }
    }
  }

  // --- Rule 6: 15 consecutive points within ±1σ ---
  if (enabledRules.includes(6)) {
    for (let i = 14; i < n; i++) {
      const window = Array.from({ length: 15 }, (_, k) => i - 14 + k);
      const allWithin = window.every(
        (j) => values[j] >= i_LCL1 && values[j] <= i_UCL1
      );
      if (allWithin) addViolation(6, window);
    }
  }

  // --- Rule 7: 14 alternating up and down ---
  if (enabledRules.includes(7)) {
    for (let i = 13; i < n; i++) {
      const window = Array.from({ length: 14 }, (_, k) => i - 13 + k);
      let alternating = true;
      for (let k = 1; k < window.length; k++) {
        const prev = values[window[k - 1]];
        const curr = values[window[k]];
        const prevDir = k >= 2 ? Math.sign(prev - values[window[k - 2]]) : null;
        const currDir = Math.sign(curr - prev);
        if (prevDir !== null && currDir === prevDir) {
          alternating = false;
          break;
        }
      }
      if (alternating) addViolation(7, window);
    }
  }

  // --- Rule 8: 8 points beyond ±1σ either side ---
  if (enabledRules.includes(8)) {
    for (let i = 7; i < n; i++) {
      const window = [i - 7, i - 6, i - 5, i - 4, i - 3, i - 2, i - 1, i];
      const allBeyond = window.every(
        (j) => values[j] > i_UCL1 || values[j] < i_LCL1
      );
      if (allBeyond) addViolation(8, window);
    }
  }

  return violations;
}

/**
 * Merge violations into per-point result
 * @returns {Array} each point with .violations array and .isOutOfControl bool
 */
export function buildOutOfControlPoints(calc, violations) {
  const { points, xBar, i_UCL, i_LCL } = calc;

  return points.map((p, i) => {
    const rulesViolated = [];
    violations.forEach((indices, ruleId) => {
      if (indices.has(i)) rulesViolated.push(ruleId);
    });

    const beyondUCL = p.value > i_UCL;
    const beyondLCL = p.value < i_LCL;
    const limitViolated = beyondUCL ? 'UCL' : beyondLCL ? 'LCL' : null;

    return {
      ...p,
      rulesViolated,
      isOutOfControl: rulesViolated.length > 0,
      limitViolated,
      deviation: p.value - xBar,
    };
  });
}
