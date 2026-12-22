import { execSync } from "node:child_process";
import { APP_INFO } from "./app-info.js";

export const DEFAULT_ROLL_NUMBER = "2500320100907";

export function resolveCommitHash() {
  const fromEnv =
    process.env.VERCEL_GIT_COMMIT_SHA?.trim() ||
    process.env.GIT_COMMIT_SHA?.trim() ||
    process.env.CLOUDWISE_COMMIT_HASH?.trim();

  if (fromEnv) return fromEnv;

  try {
    const sha = execSync("git rev-parse HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    if (sha) return sha;
  } catch {
    // Git CLI unavailable in serverless runtime
  }

  return "unknown";
}

export function getHealthPayload() {
  const rollNumber = String(
    process.env.CLOUDWISE_ROLL_NUMBER?.trim() || DEFAULT_ROLL_NUMBER
  );
  const problemNumber = Number(APP_INFO.problemNumber);
  const commitHash = resolveCommitHash();

  return {
    status: "ok",
    service: APP_INFO.name,
    roll_no: rollNumber,
    problem: problemNumber,
    commit: commitHash,
    rollNumber,
    problemNumber,
    commitHash,
    timestamp: new Date().toISOString(),
  };
}
