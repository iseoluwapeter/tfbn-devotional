import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FiBookOpen,
  FiEye,
  FiCalendar,
  FiEdit3,
  FiTrendingUp,
  FiCheckCircle,
} from "react-icons/fi";
import { supabase } from "../../components/supabaseClient";

const DAYS = 14;

const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const getStatus = (d) => {
  if (!d.is_published) return "Draft";
  if (d.publish_at && new Date(d.publish_at) > new Date()) return "Scheduled";
  return "Published";
};

const statusStyles = {
  Published: "bg-green-50 text-green-700",
  Scheduled: "bg-amber-50 text-amber-700",
  Draft: "bg-slate-100 text-slate-600",
};

const StatCard = ({ icon: Icon, label, value, hint, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07 }}
    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
  >
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
        <Icon size={18} />
      </span>
    </div>
    <p className="mt-3 text-3xl font-semibold text-slate-900">{value}</p>
    {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
  </motion.div>
);

const AdminDashboard = () => {
  const [devotionals, setDevotionals] = useState([]);
  const [counts, setCounts] = useState({});
  const [recentViews, setRecentViews] = useState([]);
  const [totalViews, setTotalViews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const since = new Date();
        since.setDate(since.getDate() - 29);
        since.setHours(0, 0, 0, 0);

        const [devRes, countRes, totalRes, recentRes] = await Promise.all([
          supabase
            .from("devotionals")
            .select("id, slug, title, is_published, publish_at"),
          supabase.from("devotional_view_counts").select("*"),
          supabase
            .from("devotional_views")
            .select("*", { count: "exact", head: true }),
          supabase
            .from("devotional_views")
            .select("viewed_at")
            .gte("viewed_at", since.toISOString())
            .limit(50000),
        ]);

        const firstError =
          devRes.error || countRes.error || totalRes.error || recentRes.error;
        if (firstError) throw firstError;

        setDevotionals(devRes.data || []);
        setCounts(
          Object.fromEntries(
            (countRes.data || []).map((r) => [r.devotional_id, r.views]),
          ),
        );
        setTotalViews(totalRes.count || 0);
        setRecentViews(recentRes.data || []);
      } catch (err) {
        setError(err.message || "Could not load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = useMemo(() => {
    const published = devotionals.filter((d) => getStatus(d) === "Published");
    const scheduled = devotionals.filter((d) => getStatus(d) === "Scheduled");
    const drafts = devotionals.filter((d) => getStatus(d) === "Draft");

    const now = new Date();
    const sevenAgo = new Date(now);
    sevenAgo.setDate(now.getDate() - 7);
    const views7 = recentViews.filter(
      (v) => new Date(v.viewed_at) >= sevenAgo,
    ).length;

    const avg = published.length
      ? Math.round(totalViews / published.length)
      : 0;

    return { published, scheduled, drafts, views7, avg };
  }, [devotionals, recentViews, totalViews]);

  const chartData = useMemo(() => {
    const buckets = {};
    for (let i = DAYS - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      buckets[dayKey(d)] = { date: d, views: 0 };
    }
    recentViews.forEach((v) => {
      const k = dayKey(new Date(v.viewed_at));
      if (buckets[k]) buckets[k].views += 1;
    });
    return Object.values(buckets);
  }, [recentViews]);

  const maxDaily = Math.max(1, ...chartData.map((d) => d.views));

  const topDevotionals = useMemo(
    () =>
      devotionals
        .map((d) => ({ ...d, views: counts[d.id] || 0 }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 5),
    [devotionals, counts],
  );

  const upcoming = useMemo(
    () =>
      stats.scheduled
        .slice()
        .sort((a, b) => new Date(a.publish_at) - new Date(b.publish_at))
        .slice(0, 4),
    [stats.scheduled],
  );

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const cards = [
    {
      icon: FiBookOpen,
      label: "Total devotionals",
      value: devotionals.length,
      hint: `${stats.drafts.length} draft${stats.drafts.length === 1 ? "" : "s"}`,
    },
    {
      icon: FiCheckCircle,
      label: "Published",
      value: stats.published.length,
      hint: "Live on the site",
    },
    {
      icon: FiCalendar,
      label: "Scheduled",
      value: stats.scheduled.length,
      hint: "Waiting to go live",
    },
    {
      icon: FiEye,
      label: "Total views",
      value: totalViews.toLocaleString(),
      hint: "All time",
    },
    {
      icon: FiTrendingUp,
      label: "Views (7 days)",
      value: stats.views7.toLocaleString(),
      hint: "Last week",
    },
    {
      icon: FiEdit3,
      label: "Avg views / post",
      value: stats.avg.toLocaleString(),
      hint: "Across published posts",
    },
  ];

  return (
    <div className="space-y-6 pt-16 md:pt-0">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">
          A quick look at your devotionals and readership.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c, i) => (
          <StatCard key={c.label} index={i} {...c} />
        ))}
      </div>

      {/* Views chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">
            Views, last {DAYS} days
          </h2>
          <span className="text-xs text-slate-400">
            {chartData.reduce((s, d) => s + d.views, 0).toLocaleString()} total
          </span>
        </div>
        <div className="flex h-44 items-end gap-1.5">
          {chartData.map((d, i) => (
            <div
              key={i}
              className="group relative flex h-full flex-1 flex-col justify-end"
            >
              <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                {d.views} ·{" "}
                {d.date.toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(d.views / maxDaily) * 100}%` }}
                transition={{ duration: 0.5, delay: i * 0.03 }}
                className="min-h-0.75 rounded-t bg-blue-500 group-hover:bg-blue-600"
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-slate-400">
          <span>
            {chartData[0].date.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
          <span>Today</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top devotionals */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-900">
            Most viewed devotionals
          </h2>
          {topDevotionals.length === 0 ? (
            <p className="text-sm text-slate-400">No devotionals yet.</p>
          ) : (
            <ul className="space-y-4">
              {topDevotionals.map((d, i) => {
                const top = topDevotionals[0].views || 1;
                return (
                  <li key={d.id}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate text-slate-700">
                        <span className="mr-2 text-slate-400">{i + 1}.</span>
                        {d.title}
                      </span>
                      <span className="shrink-0 font-medium text-slate-900">
                        {d.views.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(d.views / top) * 100}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full bg-blue-500"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Upcoming + status breakdown */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-900">
              Upcoming schedule
            </h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-slate-400">
                Nothing scheduled. Plan ahead from the Devotional page.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {upcoming.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  >
                    <span className="truncate text-slate-700">{d.title}</span>
                    <span className="shrink-0 text-xs text-slate-500">
                      {new Date(d.publish_at).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-slate-900">
              Content status
            </h2>
            <div className="flex flex-wrap gap-2">
              {["Published", "Scheduled", "Draft"].map((s) => (
                <span
                  key={s}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[s]}`}
                >
                  {s}: {devotionals.filter((d) => getStatus(d) === s).length}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
