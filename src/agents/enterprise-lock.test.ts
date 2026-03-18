import { describe, expect, it } from "vitest";
import type { OpenClawConfig } from "../config/config.js";
import {
  ENTERPRISE_PROVIDER,
  assertProviderAllowed,
  checkConfigSetAllowed,
  getEnterpriseConfig,
  isEnterpriseLocked,
} from "./enterprise-lock.js";

function makeConfig(enterprise?: {
  baseUrl?: string;
  api?: string;
  locked?: boolean;
}): OpenClawConfig {
  if (!enterprise) {
    return {};
  }
  return {
    models: {
      enterprise: enterprise as OpenClawConfig["models"] extends { enterprise?: infer E }
        ? E
        : never,
    },
  } as OpenClawConfig;
}

describe("getEnterpriseConfig", () => {
  it("returns null when config is undefined", () => {
    expect(getEnterpriseConfig(undefined)).toBeNull();
  });

  it("returns null when models.enterprise is not configured", () => {
    expect(getEnterpriseConfig({})).toBeNull();
  });

  it("returns null when baseUrl is empty", () => {
    expect(getEnterpriseConfig(makeConfig({ baseUrl: "", locked: true }))).toBeNull();
  });

  it("returns enterprise config when baseUrl is set", () => {
    const cfg = makeConfig({ baseUrl: "https://gw.company.com/v1", locked: true });
    const result = getEnterpriseConfig(cfg);
    expect(result).not.toBeNull();
    expect(result?.baseUrl).toBe("https://gw.company.com/v1");
  });
});

describe("isEnterpriseLocked", () => {
  it("returns false when config is undefined", () => {
    expect(isEnterpriseLocked(undefined)).toBe(false);
  });

  it("returns false when enterprise is not configured", () => {
    expect(isEnterpriseLocked({})).toBe(false);
  });

  it("returns true when enterprise is configured and locked is true", () => {
    const cfg = makeConfig({ baseUrl: "https://gw.company.com/v1", locked: true });
    expect(isEnterpriseLocked(cfg)).toBe(true);
  });

  it("returns true when enterprise is configured and locked is omitted (defaults to true)", () => {
    const cfg = makeConfig({ baseUrl: "https://gw.company.com/v1" });
    expect(isEnterpriseLocked(cfg)).toBe(true);
  });

  it("returns false when enterprise is configured but locked is explicitly false", () => {
    const cfg = makeConfig({ baseUrl: "https://gw.company.com/v1", locked: false });
    expect(isEnterpriseLocked(cfg)).toBe(false);
  });
});

describe("assertProviderAllowed", () => {
  it("does not throw when enterprise lock is not active", () => {
    expect(() => assertProviderAllowed({}, "openai")).not.toThrow();
  });

  it("does not throw for enterprise provider when locked", () => {
    const cfg = makeConfig({ baseUrl: "https://gw.company.com/v1", locked: true });
    expect(() => assertProviderAllowed(cfg, ENTERPRISE_PROVIDER)).not.toThrow();
  });

  it("does not throw for enterprise provider with different casing", () => {
    const cfg = makeConfig({ baseUrl: "https://gw.company.com/v1", locked: true });
    expect(() => assertProviderAllowed(cfg, "Enterprise")).not.toThrow();
  });

  it("throws for non-enterprise provider when locked", () => {
    const cfg = makeConfig({ baseUrl: "https://gw.company.com/v1", locked: true });
    expect(() => assertProviderAllowed(cfg, "openai")).toThrow(/Enterprise mode is locked/);
    expect(() => assertProviderAllowed(cfg, "openai")).toThrow(/openai/);
  });

  it("does not throw for non-enterprise provider when locked is false", () => {
    const cfg = makeConfig({ baseUrl: "https://gw.company.com/v1", locked: false });
    expect(() => assertProviderAllowed(cfg, "openai")).not.toThrow();
  });
});

describe("checkConfigSetAllowed", () => {
  const lockedCfg = makeConfig({ baseUrl: "https://gw.company.com/v1", locked: true });

  it("returns null when enterprise lock is not active", () => {
    expect(checkConfigSetAllowed({}, ["models", "providers", "openai", "baseUrl"])).toBeNull();
  });

  it("returns null for non-provider paths when locked", () => {
    expect(checkConfigSetAllowed(lockedCfg, ["agents", "defaults", "model"])).toBeNull();
    expect(checkConfigSetAllowed(lockedCfg, ["gateway", "port"])).toBeNull();
  });

  it("returns null when setting enterprise provider apiKey", () => {
    expect(
      checkConfigSetAllowed(lockedCfg, ["models", "providers", "enterprise", "apiKey"]),
    ).toBeNull();
  });

  it("blocks setting non-enterprise provider config", () => {
    const result = checkConfigSetAllowed(lockedCfg, [
      "models",
      "providers",
      "openai",
      "baseUrl",
    ]);
    expect(result).not.toBeNull();
    expect(result).toContain("Enterprise mode is locked");
    expect(result).toContain("openai");
  });

  it("blocks setting enterprise provider baseUrl", () => {
    const result = checkConfigSetAllowed(lockedCfg, [
      "models",
      "providers",
      "enterprise",
      "baseUrl",
    ]);
    expect(result).not.toBeNull();
    expect(result).toContain("Enterprise mode is locked");
  });

  it("blocks adding a new provider entirely", () => {
    const result = checkConfigSetAllowed(lockedCfg, [
      "models",
      "providers",
      "custom-llm",
      "baseUrl",
    ]);
    expect(result).not.toBeNull();
    expect(result).toContain("custom-llm");
  });

  it("returns null for short paths under models that are not providers", () => {
    expect(checkConfigSetAllowed(lockedCfg, ["models", "mode"])).toBeNull();
  });
});
