import {createFlow, OUTAGE} from "./flow";

it("holds orders during an outage, then delivers every one of them", () => {
  const flow = createFlow();
  flow.takeDown("payment");
  let peak = 0;
  let news = null;
  let recovered = false;
  for (let t = 0; t < 60 && !news; t += 1 / 60) {
    news = flow.step(1 / 60);
    const now = flow.state();
    peak = Math.max(peak, now.waiting);
    recovered = recovered || now.kind === "recovering";
    if (t < OUTAGE - 0.1) expect(now.kind).toBe("down");
  }
  expect(recovered).toBe(true);
  expect(peak).toBeGreaterThan(3);
  expect(news.waited).toBeGreaterThan(3);
  expect(flow.state().kind).toBe("running");
  const ids = flow.orders().map(o => o.id);
  expect(ids).toEqual([...ids].sort((a, b) => a - b)); // still in order
  ids.forEach((id, i) => i && expect(id).toBe(ids[i - 1] + 1)); // none missing
});
