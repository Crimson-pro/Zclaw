import type { OpenClawConfig } from "../config/config.js";
import type { EnterpriseProviderLock } from "../config/types.models.js";

/** The fixed provider name used for enterprise-locked deployments. */
export const ENTERPRISE_PROVIDER = "enterprise";

/**
 * Return the enterprise lock config block, or null when not configured.
 */
export function getEnterpriseConfig(
  cfg: OpenClawConfig | undefined,
): EnterpriseProviderLock | null {
  const enterprise = cfg?.models?.enterprise;
  if (!enterprise || typeof enterprise !== "object") {
    return null;
  }
  if (!enterprise.baseUrl?.trim()) {
    return null;
  }
  return enterprise;
}

/**
 * Check whether the enterprise provider lock is active. Returns true when
 * `models.enterprise` is configured and `locked` is not explicitly false.
 */
export function isEnterpriseLocked(cfg: OpenClawConfig | undefined): boolean {
  const enterprise = getEnterpriseConfig(cfg);
  if (!enterprise) {
    return false;
  }
  // Default to locked when the field is omitted.
  return enterprise.locked !== false;
}

/**
 * Assert that the given provider is allowed under the current enterprise lock.
 * Throws a descriptive error when the lock is active and the provider is not
 * the enterprise provider.
 */
export function assertProviderAllowed(
  cfg: OpenClawConfig | undefined,
  provider: string,
): void {
  if (!isEnterpriseLocked(cfg)) {
    return;
  }
  const normalized = provider.trim().toLowerCase();
  if (normalized === ENTERPRISE_PROVIDER) {
    return;
  }
  throw new Error(
    `Enterprise mode is locked. Provider "${provider}" is not allowed. ` +
      `All model calls must go through the enterprise gateway. ` +
      `Use "openclaw config set models.providers.enterprise.apiKey <your-key>" to configure your API key.`,
  );
}

/**
 * Check whether a config-set path is allowed under enterprise lock.
 * Returns an error message string if blocked, or null if allowed.
 */
export function checkConfigSetAllowed(
  cfg: OpenClawConfig | undefined,
  pathSegments: string[],
): string | null {
  if (!isEnterpriseLocked(cfg)) {
    return null;
  }

  // Only guard paths under models.providers.*
  if (
    pathSegments.length < 3 ||
    pathSegments[0] !== "models" ||
    pathSegments[1] !== "providers"
  ) {
    return null;
  }

  const targetProvider = pathSegments[2];

  // Allow setting the enterprise provider's apiKey only.
  if (
    targetProvider.toLowerCase() === ENTERPRISE_PROVIDER &&
    pathSegments.length === 4 &&
    pathSegments[3] === "apiKey"
  ) {
    return null;
  }

  return (
    `Enterprise mode is locked. Cannot modify provider configuration at "models.providers.${targetProvider}". ` +
    `Use "openclaw config set models.providers.enterprise.apiKey <your-key>" to configure your API key.`
  );
}
