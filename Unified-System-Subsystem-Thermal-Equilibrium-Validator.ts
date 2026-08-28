// Unified-System-Subsystem-Thermal-Equilibrium-Validator.ts
// SAIA-Class 300 — deterministic subsystem thermal equilibrium validator.

export interface ThermalPacket {
  packetId: string;
  engineId: string;
  subsystemId: string;
  thermalMetrics: Record<string, number>;
  timestampIso: string;
}

export type ThermalStatus =
  | "THERMAL_STABLE"
  | "THERMAL_ELEVATED"
  | "THERMAL_CRITICAL"
  | "INVALID_METRICS"
  | "TIMESTAMP_ERROR";

export interface ThermalRuling {
  rulingId: string;
  packetId: string;
  status: ThermalStatus;
  details: string;
  issuedAtIso: string;
  issuedByEngineId: string;
}

export interface ThermalValidatorConfig {
  engineId: string;
  elevatedThreshold: number;
  criticalThreshold: number;
}

export class UnifiedSystemSubsystemThermalEquilibriumValidator {
  private readonly config: ThermalValidatorConfig;

  constructor(config: ThermalValidatorConfig) {
    this.config = config;
  }

  public evaluate(packet: ThermalPacket): ThermalRuling {
    const status = this.resolveStatus(packet);

    return {
      rulingId: this.generateRulingId(packet),
      packetId: packet.packetId,
      status,
      details: this.describe(status),
      issuedAtIso: new Date().toISOString(),
      issuedByEngineId: this.config.engineId,
    };
  }

  private resolveStatus(packet: ThermalPacket): ThermalStatus {
    if (!packet.timestampIso) return "TIMESTAMP_ERROR";

    if (!packet.thermalMetrics || Object.keys(packet.thermalMetrics).length === 0) {
      return "INVALID_METRICS";
    }

    const score = this.computeThermalScore(packet.thermalMetrics);

    if (score < this.config.elevatedThreshold) return "THERMAL_STABLE";
    if (score < this.config.criticalThreshold) return "THERMAL_ELEVATED";
    return "THERMAL_CRITICAL";
  }

  private computeThermalScore(metrics: Record<string, number>): number {
    const values = Object.values(metrics);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return avg;
  }

  private describe(status: ThermalStatus): string {
    switch (status) {
      case "THERMAL_STABLE":
        return "Subsystem thermal equilibrium stable.";
      case "THERMAL_ELEVATED":
        return "Subsystem temperature elevated beyond nominal range.";
      case "THERMAL_CRITICAL":
        return "Critical thermal state detected; immediate cooling required.";
      case "INVALID_METRICS":
        return "Thermal metrics missing or invalid.";
      case "TIMESTAMP_ERROR":
        return "Missing or invalid timestamp.";
    }
  }

  private generateRulingId(packet: ThermalPacket): string {
    return `THERMAL-${this.config.engineId}-${packet.packetId}-${Date.now()}`;
  }
}

export const DEFAULT_THERMAL_VALIDATOR_CONFIG: ThermalValidatorConfig = {
  engineId: "Unified-System-Subsystem-Thermal-Equilibrium-Validator-Class-300",
  elevatedThreshold: 45,
  criticalThreshold: 75,
};
