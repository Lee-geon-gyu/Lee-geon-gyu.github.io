export const diamondSlotWidth = 1.74;

export function measureStoneFrame(width, height) {
  const compact = width <= 700;
  return {
    x: compact ? 0 : width * .006,
    y: height * (compact ? .04 : -.032),
    scale: compact ? Math.min(width * .304, height * .24) : Math.min(width * .151, height * .365),
  };
}
