// Keeps builds and checks out of your way: half the cores, below normal priority.
// Programs started afterwards (the compiler, Chrome) inherit both. FULL_SPEED=1 turns it off.
import os from "node:os";
import { execFileSync } from "node:child_process";

if (!process.env.FULL_SPEED) {
  try {
    os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    if (process.platform === "win32") {
      const mask = 2 ** Math.max(1, Math.min(30, Math.floor(os.cpus().length / 2))) - 1;
      execFileSync("powershell", ["-NoProfile", "-Command", `(Get-Process -Id ${process.pid}).ProcessorAffinity=${mask}`], { stdio: "ignore" });
    }
  } catch { /* Being polite is optional; the work still has to run. */ }
}
