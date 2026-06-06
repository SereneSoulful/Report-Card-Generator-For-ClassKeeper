"use client";

import { useCallback } from "react";
import { useAuth } from "./use-auth";

export function useApi() {
  const { token, logout } = useAuth();

  const request = useCallback(
    async <T = unknown>(
      url: string,
      options?: RequestInit
    ): Promise<{ ok: boolean; data?: T; error?: string }> => {
      try {
        const res = await fetch(url, {
          ...options,
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options?.headers,
          },
        });
        if (res.status === 401) {
          logout();
          return { ok: false, error: "登录已过期" };
        }
        const contentType = res.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const data = await res.json();
          if (!res.ok) {
            return { ok: false, error: data.error || "请求失败" };
          }
          return { ok: true, data: data as T };
        }
        return { ok: true };
      } catch {
        return { ok: false, error: "网络错误" };
      }
    },
    [token, logout]
  );

  const download = useCallback(
    async (url: string) => {
      try {
        const res = await fetch(url, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("Download failed");
        const blob = await res.blob();
        const disposition = res.headers.get("Content-Disposition");
        let filename = "download.xlsx";
        if (disposition) {
          const match = disposition.match(/filename\*=UTF-8''(.+)/);
          if (match) {
            filename = decodeURIComponent(match[1]);
          }
        }
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(downloadUrl);
        return { ok: true };
      } catch {
        return { ok: false, error: "下载失败" };
      }
    },
    [token]
  );

  return { request, download };
}
