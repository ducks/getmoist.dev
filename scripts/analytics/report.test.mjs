import { test } from "node:test";
import assert from "node:assert/strict";
import { range, report } from "./report.mjs";
test("compare complete UTC days with inclusive hours", () => {
  assert.deepEqual(range("7d", Date.parse("2026-12-29T09:00:00Z")), {
    start: "2026-12-22T00:00:00.000Z",
    end: "2026-12-28T23:00:00.000Z",
  });
  assert.throws(() => range("0d"));
});
test("paginate normalized paths and per-project referrals", async () => {
  const data = await report({}, null, true, async (route, q) => {
    if (route !== "hits")
      return { refs: [{ name: "release", count: 2 }], more: q.offset === 0 };
    if (!q.exclude_paths)
      return {
        hits: [{ path_id: 1, path: "/getmoist.dev", count: 4 }],
        more: true,
      };
    assert.equal(q.exclude_paths, "1");
    return {
      hits: [
        { path_id: 2, path: "/berth.getmoist.dev/docs", count: 8 },
        { path_id: 3, path: "/example.org", count: 4 },
      ],
      more: false,
    };
  });
  assert.equal(data.views, 12);
  assert.deepEqual(data.projects[0], ["berth.getmoist.dev", 8]);
  assert.equal(data.referrals.length, 2);
  assert.equal(data.referrals[0][1], 4);
});
test("project filters keep the same page on two domains separate", async () => {
  const get = async () => ({
    hits: [
      { path_id: 10, path: "/getmoist.dev/docs", count: 3 },
      { path_id: 11, path: "/berth.getmoist.dev/docs", count: 5 },
      {
        path_id: 12,
        path: "/berth.getmoist.dev/action",
        event: true,
        count: 6,
      },
    ],
  });
  const data = await report({}, "berth.getmoist.dev", false, get);
  assert.equal(data.views, 5);
  assert.deepEqual(data.pages, [["/berth.getmoist.dev/docs", 5]]);
});
