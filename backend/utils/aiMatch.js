/**
 * utils/aiMatch.js - AI Match Score Engine
 * Skill overlap 60% + Branch 25% + Year 15% - CGPA penalty
 */
function normalise(s) {
  return s.toLowerCase().trim().replace(/[^a-z0-9+#\.]/g, "");
}

function computeMatchScore(user, opportunity) {
  const userSkills = (user.skills || []).map(normalise);
  const reqSkills  = (opportunity.skillsRequired || []).map(normalise);
  const elig       = opportunity.eligibility || {};

  // 1. Skill overlap (60%)
  let skillScore = reqSkills.length === 0 ? 100
    : (reqSkills.filter(rs => userSkills.some(us => us.includes(rs) || rs.includes(us))).length / reqSkills.length) * 100;

  // 2. Branch match (25%)
  const allowed = (elig.branches || []).map(b => b.toUpperCase());
  const branchScore = allowed.length === 0 ? 100
    : (allowed.includes((user.branch || "").toUpperCase()) ? 100 : 20);

  // 3. Year eligibility (15%)
  const yr = user.year || 1;
  const yearScore = ((elig.minYear && yr < elig.minYear) || (elig.maxYear && yr > elig.maxYear)) ? 30 : 100;

  // 4. CGPA hard penalty
  const cgpaPenalty = (elig.minCgpa && user.cgpa && user.cgpa < elig.minCgpa) ? 15 : 0;

  const raw = (skillScore * 0.60) + (branchScore * 0.25) + (yearScore * 0.15) - cgpaPenalty;
  return Math.min(100, Math.max(0, Math.round(raw)));
}

function rankOpportunities(user, opportunities) {
  return opportunities
    .map(opp => ({ ...(opp.toObject ? opp.toObject() : opp), matchScore: computeMatchScore(user, opp) }))
    .sort((a, b) => b.matchScore - a.matchScore);
}

module.exports = { computeMatchScore, rankOpportunities };
