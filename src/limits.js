// Spending rules. `sql` is anything with exec(query, ...values) that returns rows, so tests run the same code.
const DAY = 86_400_000;
const WORST = 0.05; // US$ kept aside for each answer still on its way

export class Limits {
  constructor(sql, config) {
    this.sql = sql;
    this.rules = config.limits;
    this.budget = config.dailyBudget;
    sql.exec("CREATE TABLE IF NOT EXISTS hits (at INTEGER NOT NULL, visitor TEXT NOT NULL)");
    sql.exec("CREATE TABLE IF NOT EXISTS spent (day INTEGER PRIMARY KEY, usd REAL NOT NULL)");
  }

  count(where, ...values) {
    return [...this.sql.exec(`SELECT COUNT(*) AS n FROM hits WHERE ${where}`, ...values)][0].n;
  }

  // Counts the message before the model is called, so parallel requests cannot slip through together.
  take(visitor, now = Date.now()) {
    const day = Math.floor(now / DAY);
    const minute = now - 60_000;
    this.sql.exec("DELETE FROM hits WHERE at < ?", day * DAY);
    this.sql.exec("DELETE FROM spent WHERE day < ?", day - 40);
    const recent = this.count("at > ?", minute);
    const usd = [...this.sql.exec("SELECT usd FROM spent WHERE day = ?", day)][0]?.usd ?? 0;
    if (this.count("1") >= this.rules.everyonePerDay || usd + (recent + 1) * WORST > this.budget) return "day";
    if (this.count("visitor = ?", visitor) >= this.rules.visitorPerDay) return "visitor";
    if (recent >= this.rules.everyonePerMinute) return "slow";
    if (this.count("visitor = ? AND at > ?", visitor, minute) >= this.rules.visitorPerMinute) return "slow";
    this.sql.exec("INSERT INTO hits (at, visitor) VALUES (?, ?)", now, visitor);
    return "";
  }

  spend(usd, now = Date.now()) {
    const query = "INSERT INTO spent (day, usd) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET usd = usd + excluded.usd";
    this.sql.exec(query, Math.floor(now / DAY), usd);
  }
}

// A home has a whole /64 of IPv6 addresses, so the visitor is the network, not the address.
export function network(ip) {
  if (!ip.includes(":")) return ip;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const gap = ip.includes("::") ? Array(Math.max(0, 8 - left.length - right.length)).fill("0") : [];
  return [...left, ...gap, ...right].slice(0, 4).map((p) => p.replace(/^0+(?=.)/, "")).join(":");
}
