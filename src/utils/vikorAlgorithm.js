/**
 * VIKOR Algorithm Implementation for Task Prioritization
 * VIseKriterijumska Optimizacija I Kompromisno Resenje
 * (Multi-Criteria Optimization and Compromise Solution)
 */

/**
 * Calculate urgency score based on due date
 * @param {string|null} dueDate - ISO date string
 * @returns {number} Score from 0-1 (higher = more urgent)
 */
const calculateUrgencyScore = (dueDate) => {
  if (!dueDate) return 0.3; // No due date = low urgency

  const now = new Date();
  const due = new Date(dueDate);
  const daysUntilDue = (due - now) / (1000 * 60 * 60 * 24);

  if (daysUntilDue < 0) return 1.0; // Overdue = highest urgency
  if (daysUntilDue <= 1) return 0.9;
  if (daysUntilDue <= 3) return 0.7;
  if (daysUntilDue <= 7) return 0.5;
  if (daysUntilDue <= 14) return 0.4;
  return 0.3; // 14+ days = low urgency
};

/**
 * Calculate priority weight
 * @param {string} priority - 'low', 'medium', or 'high'
 * @returns {number} Weight from 0-1
 */
const calculatePriorityWeight = (priority) => {
  const weights = {
    high: 1.0,
    medium: 0.6,
    low: 0.3,
  };
  return weights[priority] || 0.6;
};

/**
 * Calculate status weight
 * @param {string} status - Task status
 * @returns {number} Weight from 0-1
 */
const calculateStatusWeight = (status) => {
  const weights = {
    todo: 1.0,
    "in-progress": 0.8,
    review: 0.5,
    done: 0.0, // Completed tasks shouldn't be prioritized
  };
  return weights[status] || 0.5;
};

/**
 * Normalize complexity score (1-10 scale to 0-1)
 * @param {number} complexity - Complexity value (1-10)
 * @returns {number} Normalized score
 */
const normalizeComplexity = (complexity) => {
  return (complexity || 5) / 10;
};

/**
 * Calculate dependency score
 * @param {number} dependencyCount - Number of tasks depending on this
 * @param {number} maxDependencies - Maximum dependencies in the dataset
 * @returns {number} Score from 0-1
 */
const calculateDependencyScore = (dependencyCount, maxDependencies) => {
  if (maxDependencies === 0) return 0;
  return dependencyCount / maxDependencies;
};

/**
 * Calculate checklist completion ratio
 * @param {Array} checklist - Array of checklist items
 * @returns {number} Completion ratio from 0-1 (inverted for VIKOR - incomplete = higher priority)
 */
const calculateChecklistIncompleteness = (checklist) => {
  if (!checklist || checklist.length === 0) return 0.5; // Default if no checklist

  const completed = checklist.filter((item) => item.completed).length;
  const total = checklist.length;

  // Return incompleteness ratio (1 - completion)
  return 1 - completed / total;
};

/**
 * Main VIKOR algorithm implementation
 * @param {Array} tasks - Array of task objects
 * @param {Object} weights - Criteria weights (should sum to 1)
 * @returns {Array} Sorted tasks with VIKOR scores
 */
export const calculateVikorScores = (tasks, weights = {}) => {
  // Default weights for each criterion (sum = 1.0)
  const defaultWeights = {
    urgency: 0.25,
    priority: 0.2,
    complexity: 0.2,
    dependencies: 0.15,
    status: 0.15,
    checklist: 0.05,
  };

  const w = { ...defaultWeights, ...weights };

  // Filter out completed tasks
  const activeTasks = tasks.filter((task) => task.status !== "done");

  if (activeTasks.length === 0) {
    return [];
  }

  // Calculate max dependencies for normalization
  const maxDependencies = Math.max(
    ...activeTasks.map((t) => (t.dependencies || []).length),
    1,
  );

  // Step 1: Build decision matrix with all criteria
  const decisionMatrix = activeTasks.map((task) => ({
    task,
    criteria: {
      urgency: calculateUrgencyScore(task.dueDate),
      priority: calculatePriorityWeight(task.priority),
      complexity: normalizeComplexity(task.complexity),
      dependencies: calculateDependencyScore(
        (task.dependencies || []).length,
        maxDependencies,
      ),
      status: calculateStatusWeight(task.status),
      checklist: calculateChecklistIncompleteness(task.checklist),
    },
  }));

  // Step 2: Determine best and worst values for each criterion
  const criteriaKeys = Object.keys(decisionMatrix[0].criteria);
  const bestWorst = {};

  criteriaKeys.forEach((key) => {
    const values = decisionMatrix.map((d) => d.criteria[key]);
    // For VIKOR, we want to maximize all criteria (higher is better)
    bestWorst[key] = {
      best: Math.max(...values),
      worst: Math.min(...values),
    };
  });

  // Step 3: Calculate S and R values
  const results = decisionMatrix.map(({ task, criteria }) => {
    let S = 0; // Group utility (sum of weighted normalized distances)
    let R = 0; // Individual regret (max weighted normalized distance)

    criteriaKeys.forEach((key) => {
      const { best, worst } = bestWorst[key];
      const range = best - worst;

      // Avoid division by zero
      const normalizedDistance =
        range !== 0 ? ((best - criteria[key]) / range) * w[key] : 0;

      S += normalizedDistance;
      R = Math.max(R, normalizedDistance);
    });

    return { task, S, R, criteria };
  });

  // Step 4: Calculate best and worst S and R
  const S_values = results.map((r) => r.S);
  const R_values = results.map((r) => r.R);

  const S_best = Math.min(...S_values);
  const S_worst = Math.max(...S_values);
  const R_best = Math.min(...R_values);
  const R_worst = Math.max(...R_values);

  // Step 5: Calculate Q values (v = 0.5 for balanced strategy)
  const v = 0.5;
  const resultsWithQ = results.map(({ task, S, R, criteria }) => {
    const S_normalized =
      S_worst !== S_best ? (S - S_best) / (S_worst - S_best) : 0;

    const R_normalized =
      R_worst !== R_best ? (R - R_best) / (R_worst - R_best) : 0;

    const Q = v * S_normalized + (1 - v) * R_normalized;

    return {
      task,
      vikorScore: {
        Q,
        S,
        R,
        criteria,
      },
    };
  });

  // Step 6: Sort by Q value (lower is better)
  resultsWithQ.sort((a, b) => a.vikorScore.Q - b.vikorScore.Q);

  // Step 7: Add rank and recommendation level
  return resultsWithQ.map((item, index) => ({
    ...item.task,
    vikorScore: {
      ...item.vikorScore,
      rank: index + 1,
      recommendationLevel:
        index === 0 ? "top" : index < 3 ? "high" : index < 5 ? "medium" : "low",
    },
  }));
};

/**
 * Get human-readable explanation for why a task is prioritized
 * @param {Object} task - Task with vikorScore
 * @returns {string} Explanation text
 */
export const getRecommendationReasoning = (task) => {
  if (!task.vikorScore) return "";

  const { criteria } = task.vikorScore;
  const reasons = [];

  // Check each criterion
  if (criteria.urgency >= 0.7) {
    if (criteria.urgency === 1.0) {
      reasons.push("⏰ Overdue");
    } else {
      reasons.push("⏰ Due soon");
    }
  }

  if (criteria.priority >= 0.8) {
    reasons.push("🔴 High priority");
  }

  if (criteria.complexity >= 0.7) {
    reasons.push("🧩 Complex task");
  }

  if (criteria.dependencies >= 0.5) {
    reasons.push("🔗 Blocks other tasks");
  }

  if (criteria.status === 1.0) {
    reasons.push("📋 Not started");
  } else if (criteria.status === 0.8) {
    reasons.push("🚀 In progress");
  }

  if (criteria.checklist >= 0.7) {
    reasons.push("✓ Incomplete checklist");
  }

  if (reasons.length === 0) {
    return "Standard priority task";
  }

  return reasons.join(" • ");
};
