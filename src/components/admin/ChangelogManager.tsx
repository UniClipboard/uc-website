"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { ReleaseProduct } from "@/db/schema";
import type { ProductSyncResult, SyncResult } from "@/lib/changelog-sync";

type Row = {
  id: string;
  product: ReleaseProduct;
  version: string;
  pubDate: string;
  manualOverride: boolean;
  updatedAt: string;
};

const formatDate = (iso: string) => iso.slice(0, 10);

const productLabel = (product: ReleaseProduct) => {
  if (product === "android") return "Android";
  if (product === "ios") return "iOS";
  return "Desktop";
};

const publicHref = (row: Pick<Row, "product" | "version">) => {
  if (row.product === "android") return `/changelog/android/${row.version}`;
  if (row.product === "ios") return `/changelog/ios/${row.version}`;
  return `/changelog/${row.version}`;
};

const formatProductResult = (label: string, r: ProductSyncResult): string => {
  switch (r.status) {
    case "inserted":
      return `${label}: 已新增 v${r.version}`;
    case "updated":
      return `${label}: 已更新 v${r.version}`;
    case "unchanged":
      return `${label}: v${r.version} 已是最新`;
    case "not_published":
      return `${label}: 尚未发布 (${r.reason})`;
    case "skipped":
      return `${label}: 失败 (${r.reason})`;
  }
};

const statusMessage = (r: SyncResult): string => {
  const details = `${formatProductResult("Desktop", r.desktop)}；${formatProductResult("Android", r.android)}；${formatProductResult("iOS", r.ios)}`;
  return r.status === "skipped" ? `同步部分或全部失败 — ${details}` : details;
};

export function ChangelogManager({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<{
    tone: "ok" | "err";
    text: string;
  } | null>(null);

  const triggerSync = () => {
    setNotice(null);
    startTransition(async () => {
      const res = await fetch("/api/admin/releases/sync", { method: "POST" });
      const body = (await res.json().catch(() => null)) as SyncResult | null;
      if (!body) {
        setNotice({ tone: "err", text: `同步请求失败：${res.status}` });
        return;
      }
      setNotice({
        tone: body.status === "skipped" ? "err" : "ok",
        text: statusMessage(body),
      });
      router.refresh();
    });
  };

  const remove = (row: Row) => {
    if (
      !confirm(
        `确定删除 ${productLabel(row.product)} v${row.version}？\n如果它仍是 FlareRelease 的${productLabel(row.product)}稳定版，下次同步会重新添加。`,
      )
    )
      return;
    setNotice(null);
    startTransition(async () => {
      const res = await fetch(`/api/admin/releases/${row.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setNotice({
          tone: "err",
          text: `删除失败：${body?.error ?? res.status}`,
        });
        return;
      }
      setNotice({ tone: "ok", text: `已删除 v${row.version}` });
      router.refresh();
    });
  };

  const resetOverride = (row: Row) => {
    if (
      !confirm(
        `重置 ${productLabel(row.product)} v${row.version} 的手动编辑标记？\n如果它仍是 FlareRelease 的${productLabel(row.product)}稳定版，下次同步会覆盖发布说明。`,
      )
    )
      return;
    setNotice(null);
    startTransition(async () => {
      const res = await fetch(`/api/admin/releases/${row.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ manualOverride: false }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setNotice({
          tone: "err",
          text: `重置失败：${body?.error ?? res.status}`,
        });
        return;
      }
      setNotice({ tone: "ok", text: `已重置 v${row.version}` });
      router.refresh();
    });
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-semibold">Changelog</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            共 {initial.length} 个版本 · 从 FlareRelease 同步 Desktop、Android
            与 iOS 稳定版。标记为「手动覆盖」的发布说明会保留。
          </p>
        </div>
        <button
          type="button"
          onClick={triggerSync}
          disabled={pending}
          className="bg-foreground text-background hover:bg-foreground/90 inline-flex items-center rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        >
          {pending ? "同步中..." : "立即同步"}
        </button>
      </div>

      {notice && (
        <div
          className={`mb-4 rounded-md border px-3 py-2 text-xs ${
            notice.tone === "ok"
              ? "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400"
              : "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
          }`}
        >
          {notice.text}
        </div>
      )}

      {initial.length === 0 ? (
        <div className="border-border text-muted-foreground rounded-lg border p-12 text-center text-sm">
          还没有同步任何版本。点击「立即同步」获取 Desktop、Android 与 iOS
          稳定版。
        </div>
      ) : (
        <div className="border-border overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="border-border bg-bg2 border-b">
              <tr>
                <th className="px-4 py-3 font-medium">产品</th>
                <th className="px-4 py-3 font-medium">版本</th>
                <th className="px-4 py-3 font-medium">发布日期</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">最近更新</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {initial.map((row) => (
                <tr
                  key={row.id}
                  className="border-border border-b last:border-b-0"
                >
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        row.product === "android"
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : row.product === "ios"
                            ? "bg-sky-500/15 text-sky-700 dark:text-sky-400"
                            : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400"
                      }`}
                    >
                      {productLabel(row.product)}
                    </span>
                  </td>
                  <td className="text-foreground px-4 py-3 font-mono text-sm font-medium">
                    v{row.version}
                  </td>
                  <td className="text-muted-foreground px-4 py-3 text-xs">
                    {formatDate(row.pubDate)}
                  </td>
                  <td className="px-4 py-3">
                    {row.manualOverride ? (
                      <span className="inline-flex rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                        手动覆盖
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-sky-500/15 px-2 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-400">
                        自动同步
                      </span>
                    )}
                  </td>
                  <td className="text-muted-foreground px-4 py-3 text-xs">
                    {formatDate(row.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/changelog/${row.id}/edit`}
                        className="text-foreground hover:underline"
                      >
                        编辑
                      </Link>
                      <Link
                        href={publicHref(row)}
                        target="_blank"
                        className="hover:text-foreground"
                      >
                        查看
                      </Link>
                      {row.manualOverride && (
                        <button
                          type="button"
                          onClick={() => resetOverride(row)}
                          disabled={pending}
                          className="text-muted-foreground hover:text-foreground disabled:opacity-50"
                          title="清除手动覆盖标记"
                        >
                          重置
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => remove(row)}
                        disabled={pending}
                        className="text-red-500 hover:text-red-400 disabled:opacity-50"
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
