import type { Connect } from 'vite';
export function createClassifier(options: { apiKey?: string }): Connect.NextHandleFunction;
export function createCompletionVerifier(options: { apiKey?: string }): Connect.NextHandleFunction;
