export function analyzePaymentScreenshot(
  width: number,
  height: number,
  fileSize: number
): { ok: boolean; reason: 'low-resolution' | 'wrong-shape' | 'too-small' | null } {
  if (fileSize < 35 * 1024) {
    return { ok: false, reason: 'too-small' };
  }

  if (width < 480 || height < 480) {
    return { ok: false, reason: 'low-resolution' };
  }

  const aspect = width / height;
  if (aspect > 2.2 || aspect < 0.35) {
    return { ok: false, reason: 'wrong-shape' };
  }

  return { ok: true, reason: null };
}
