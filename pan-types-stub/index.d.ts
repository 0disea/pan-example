export type Network = "mainnet" | "testnet";

export interface PanConfig {
  apiKey: string;
  baseURL?: string;
  debug?: boolean;
  network?: Network;
}

export interface LendIntentParams {
  walletId: string;
  amount: number;
  network?: Network;
}

export interface TransferIntentParams {
  walletId: string;
  to: string;
  amount: number;
  asset?: string;
  chain?: string;
  network?: Network;
}

export interface WithdrawIntentParams {
  walletId: string;
  amount: number;
  asset?: string;
  chain?: string;
  network?: Network;
}

export interface BridgeIntentParams {
  walletId: string;
  amount: number;
  asset?: string;
  fromChain: string;
  toChain: string;
  network?: Network;
}

export type ExecutionStepType = "deposit" | "swap" | "bridge" | "consolidate";

export interface ExecutionStep {
  type: ExecutionStepType;
}

export interface ExecutionPlan {
  steps: ExecutionStep[];
  estimatedGas?: number;
  estimatedTime?: number;
  strategy: "simple" | "swap" | "multi-asset" | "consolidate";
  reasoning: string;
}

export interface ExecutionResult {
  status: "completed" | "failed";
  txHash?: string;
  gasUsed?: number;
  outputData?: Record<string, unknown>;
  error?: string;
}

export interface CreateIntentResponse {
  id: string;
  status: string;
  executionPlan: ExecutionPlan;
  estimatedGas?: number;
  txHash?: string;
  gasUsed?: number;
  gasCostUsd?: number;
  error?: string;
}

export interface Intent {
  id: string;
  developerId: string;
  walletId: string;
  action: string;
  status: "pending" | "planning" | "executing" | "completed" | "failed";
  amount: number;
  executionPlan?: ExecutionPlan;
  results?: ExecutionResult[];
  totalGasUsed?: number;
  totalGasCostUsd?: number;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}
