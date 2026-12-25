export type HealthFacts = {
  dbOk: boolean;
  jupiterHttp: number | null;
  workerRows: number;
  commit: string | null;
  ref: string | null;
  signedIn: boolean;
};

export function classifyHealth(facts: HealthFacts) {
  return {
    database: facts.dbOk ? ("UP" as const) : ("DOWN" as const),
    jupiterRead: facts.jupiterHttp,
    worker: "BLOCKED" as const,
    workerDetail:
      facts.workerRows > 0
        ? "A heartbeat row exists, but no durable worker is attached to this process."
        : "No worker heartbeat. Scanning stops when this screen closes.",
    auth: facts.signedIn ? ("SIGNED_IN" as const) : ("SIGNED_OUT" as const),
    paper: "RUNNING" as const,
    testnet: "BLOCKED" as const,
    mainnet: "BLOCKED" as const,
    commit: facts.commit,
    ref: facts.ref,
    signer: "ABSENT" as const,
  };
}

export type HealthReport = ReturnType<typeof classifyHealth>;
