/* A small order line: orders move from left to right through four services.
   A service that is down stops them; when it returns they are worked through in
   order. The counts are the simulation's own, nothing is scripted.
   Distances run from 0 (left edge) to 100 (right edge). */

export const SERVICES = [
  {id: "cart", name: "Cart", at: 14},
  {id: "payment", name: "Payment", at: 38},
  {id: "inventory", name: "Inventory", at: 62},
  {id: "shipping", name: "Shipping", at: 86}
];

export const OUTAGE = 6; // seconds before a service restarts itself
const SPEED = 9;
const GAP = 2.3; // closest two orders can sit
const EVERY = 0.75; // seconds between new orders
const STOP = 4.2; // how far short of a stopped service the queue begins

export function createFlow() {
  let orders = []; // front of the line first
  let id = 0;
  let held = 0; // accepted, but the line is full back to the start
  let since = 0;
  let delivered = 0;
  let outage = null;

  const queue = () =>
    outage
      ? held +
        orders.filter(
          o => o.s < outage.service.at && (outage.back || o.v < SPEED * 0.3)
        ).length
      : 0;

  function step(dt) {
    let news = null;
    if (outage && !outage.back) {
      outage.left -= dt;
      outage.waited = Math.max(outage.waited, queue());
      if (outage.left <= 0) {
        outage.back = true;
        const behind = orders.filter(o => o.s < outage.service.at);
        outage.last = held ? null : (behind.pop() || {}).id;
        outage.owed = held;
      }
    }
    const pace = outage && outage.back ? SPEED * 1.9 : SPEED;
    let ahead = Infinity;
    orders.forEach(o => {
      const wall =
        outage && !outage.back && o.s <= outage.service.at - STOP + 0.05
          ? outage.service.at - STOP
          : Infinity;
      const room = Math.min(ahead - GAP, wall) - o.s;
      o.v +=
        (Math.max(0, Math.min(pace, room * 6)) - o.v) * Math.min(1, dt * 12);
      o.s += Math.max(0, Math.min(o.v * dt, room));
      ahead = o.s;
    });
    orders = orders.filter(o => {
      if (o.s < 101) return true;
      delivered++;
      return false;
    });
    since += dt;
    if (since > EVERY) {
      since = 0;
      held++;
    }
    const tail = orders.length ? orders[orders.length - 1].s : Infinity;
    if (held && tail > GAP - 1) {
      held--;
      const o = {id: ++id, s: -1, v: pace};
      orders.push(o);
      if (outage && outage.owed > 0 && --outage.owed === 0) outage.last = o.id;
    }
    if (outage && outage.back && !outage.owed) {
      const last = orders.find(o => o.id === outage.last);
      if (!last || last.s > outage.service.at) {
        news = {service: outage.service.id, waited: outage.waited};
        outage = null;
      }
    }
    return news;
  }

  for (let i = 0; i < 900; i++) step(1 / 30);
  delivered = 0;

  return {
    step,
    orders: () => orders,
    state: () => ({
      kind: outage ? (outage.back ? "recovering" : "down") : "running",
      service: outage && outage.service.id,
      waiting: queue(),
      delivered
    }),
    takeDown(name) {
      if (outage) return;
      outage = {
        service: SERVICES.find(s => s.id === name),
        left: OUTAGE,
        waited: 0,
        back: false,
        owed: 0
      };
    }
  };
}
