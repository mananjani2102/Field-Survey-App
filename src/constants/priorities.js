export const PRIORITIES = ["Low", "Medium", "High"];

export function getPriorityColor(priority, colors) {
  const mapping = {
    Low: colors.success,
    Medium: colors.primary,
    High: colors.warning,
  };
  return mapping[priority];
}
