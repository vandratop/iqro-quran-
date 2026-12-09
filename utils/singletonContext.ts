import React, { createContext } from 'react';

export function getSingletonContext<T>(
  key: string,
  defaultValue: T
): React.Context<T> {
  const globalStore = globalThis as unknown as Record<string, unknown>;
  const propName = `__iqro_ctx_${key}__`;
  if (!globalStore[propName]) {
    globalStore[propName] = createContext<T>(defaultValue);
  }
  return globalStore[propName] as React.Context<T>;
}
