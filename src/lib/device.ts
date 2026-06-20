export interface DeviceInfo {
  brand: string | null;
  model: string | null;
  platform: string;
  uaFullVersion: string | null;
  architecture: string | null;
  deviceClass: string | null;
  browserName: string | null;
  browserVersion: string | null;
  engineName: string | null;
  engineVersion: string | null;
  ipAddress: string | null;
  timestamp: number;
}

export async function getDeviceInfo(): Promise<DeviceInfo> {
  const nav = navigator as Navigator & {
    userAgentData?: {
      getHighEntropyValues: (hints: string[]) => Promise<{
        brand?: string;
        model?: string;
        platform?: string;
        uaFullVersion?: string;
        architecture?: string;
        deviceClass?: string;
        brands?: Array<{ brand: string; version: string }>;
      }>;
      brands?: Array<{ brand: string; version: string }>;
      platform?: string;
    };
  };

  let lowEntropyData = {
    brands: nav.userAgentData?.brands,
    platform: nav.userAgentData?.platform,
  };

  let highEntropyData = {
    brand: null as string | null,
    model: null as string | null,
    platform: lowEntropyData.platform ?? "unknown",
    uaFullVersion: null as string | null,
    architecture: null as string | null,
    deviceClass: null as string | null,
  };

  if (nav.userAgentData?.getHighEntropyValues) {
    try {
      const hints = [
        "platform",
        "uaFullVersion",
        "architecture",
        "model",
        "brand",
        "deviceClass",
      ];
      const hintsResult = await nav.userAgentData.getHighEntropyValues(hints);
      highEntropyData = {
        brand: hintsResult.brand ?? null,
        model: hintsResult.model ?? null,
        platform: hintsResult.platform ?? highEntropyData.platform,
        uaFullVersion: hintsResult.uaFullVersion ?? null,
        architecture: hintsResult.architecture ?? null,
        deviceClass: hintsResult.deviceClass ?? null,
      };
    } catch {
      // Silently fall back to low entropy if high entropy fails
    }
  }

  let browserName: string | null = null;
  let browserVersion: string | null = null;

  if (lowEntropyData.brands && lowEntropyData.brands.length > 0) {
    const chromeBrand = lowEntropyData.brands.find((b) =>
      b.brand.includes("Chrome")
    );
    if (chromeBrand) {
      browserName = "Chrome";
      browserVersion = chromeBrand.version;
    } else {
      browserName = lowEntropyData.brands[0].brand;
      browserVersion = lowEntropyData.brands[0].version;
    }
  }

  return {
    ...highEntropyData,
    browserName,
    browserVersion,
    engineName: "Blink",
    engineVersion: browserVersion ?? null,
    ipAddress: null,
    timestamp: Date.now(),
  };
}

export function storeDeviceInfo(info: DeviceInfo): void {
  if (typeof window !== "undefined") {
    sessionStorage.setItem("deviceInfo", JSON.stringify(info));
  }
}

export function getStoredDeviceInfo(): DeviceInfo | null {
  if (typeof window === "undefined") return null;
  const stored = sessionStorage.getItem("deviceInfo");
  if (!stored) return null;
  try {
    return JSON.parse(stored) as DeviceInfo;
  } catch {
    return null;
  }
}
