/**
 * The injection scope a decorator declares for its class:
 * - `default`: no scope, or `Scope.DEFAULT`;
 * - `request`: `Scope.REQUEST`;
 * - `transient`: `Scope.TRANSIENT`;
 * - `unknown`: the options, or the scope, cannot be read from the decorator.
 */
export type InjectionScope = "default" | "request" | "transient" | "unknown";
