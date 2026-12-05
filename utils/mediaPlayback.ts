export function isPlayAbortError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; message?: string };
  return (
    e.name === 'AbortError' ||
    (typeof e.message === 'string' &&
      (e.message.includes('interrupted by a call to pause') ||
        e.message.includes('interrupted by a new load request')))
  );
}

export async function safePlayMedia(
  media: HTMLMediaElement | null | undefined,
  onError?: (err: unknown) => void
): Promise<boolean> {
  if (!media) return false;
  try {
    await media.play();
    return true;
  } catch (err) {
    if (isPlayAbortError(err)) {
      return false;
    }
    onError?.(err);
    return false;
  }
}
