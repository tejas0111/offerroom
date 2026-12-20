import http from "node:http";

// Minimal Monid-shaped gateway for integration tests:
//   MONID_BASE_URL=http://localhost:4100 MONID_API_KEY=test
// Implements /v1/run, /v1/discover/endpoints, /v1/inspect and /v1/wallet/balance.
const PORT = 4100;

const compPayload = {
  results: [
    { company: "Linear", level: "L5", title: "Senior Product Engineer", location: "San Francisco, CA", baseSalary: 210000, annualBonus: 31500, equityValue: 45000 },
    { company: "Figma", level: "L5", title: "Senior Product Engineer", location: "San Francisco, CA", baseSalary: 215000, annualBonus: 21500, equityValue: 70000 },
    { company: "Notion", level: "L5", title: "Senior Product Engineer", location: "San Francisco, CA", baseSalary: 205000, annualBonus: 20000, equityValue: 60000 },
  ],
};

http
  .createServer((req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET" && req.url === "/v1/wallet/balance") {
      return send(200, { balance: { value: 9.5, currency: "USD" }, held: { value: 0, currency: "USD" } });
    }
    if (req.method === "POST" && req.url === "/v1/discover/endpoints") {
      return send(200, { items: [{ provider: "levels.fyi", endpoint: "/get_salary_data", displayName: "Salary data" }], total: 1 });
    }
    if (req.method === "POST" && req.url === "/v1/inspect") {
      return send(200, { provider: "levels.fyi", endpoint: "/get_salary_data", price: "$0.01", input: { body: {} } });
    }
    if (req.method === "POST" && req.url === "/v1/run") {
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", () => {
        const body = JSON.parse(raw || "{}");
        send(200, {
          runId: "run_mock_1",
          provider: body.provider,
          endpoint: body.endpoint,
          status: "COMPLETED",
          output: compPayload,
          price: { amount: 0.01, currency: "USD" },
          cost: 0.01,
          resultCount: 3,
          createdAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
        });
      });
      return;
    }
    send(404, { error: { message: `no mock for ${req.method} ${req.url}`, code: "NOT_FOUND" } });
  })
  .listen(PORT, () => console.log(`mock monid on :${PORT}`));
