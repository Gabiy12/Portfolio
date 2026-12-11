// Local demo configuration for the Firebase emulator integration suite.
import { spawn } from "node:child_process";
const env = {
  ...process.env,
  FIREBASE_PROJECT_ID: "demo-jght",
  FIREBASE_STORAGE_BUCKET: "demo-jght.appspot.com",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:18080",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:19099",
  FIREBASE_STORAGE_EMULATOR_HOST: "127.0.0.1:19199",
  ADMIN_UID: "qa-admin",
  NEXT_PUBLIC_FIREBASE_API_KEY: "demo",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-jght",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "localhost",
  NEXT_PUBLIC_AUTH_EMULATOR_URL: "http://127.0.0.1:19099",
  AI_API_KEY: "",
  GITHUB_TOKEN: "",
  NOTIFY_EMAIL: "",
  FIREBASE_PRIVATE_KEY: "",
  FIREBASE_CLIENT_EMAIL: "",
};
const child = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3217",
  ],
  { env, stdio: "inherit" },
);
process.on("SIGINT", () => child.kill());
child.on("exit", (code) => {
  process.exitCode = code ?? 0;
});
