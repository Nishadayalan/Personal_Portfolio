"use client";
/**
 * Departures board: links as "trains". The email is decoded client-side only
 * (never present as plain text in the HTML) and revealed on request.
 */
import { useState } from "react";
import { profile, decodeEmail, RESUME_FILENAME } from "@/content/profile";

interface Row {
  time: string;
  dest: string;
  platform: string;
  status: string;
  href: string | null;
  external?: boolean;
  download?: boolean;
}

export function Departures() {
  const [email, setEmail] = useState<string | null>(null);
  const rows: Row[] = [
    {
      time: "09:00",
      dest: "GitHub",
      platform: "1",
      status: "On time",
      href: profile.links.github.href,
      external: true,
    },
    {
      time: "09:15",
      dest: "LinkedIn",
      platform: "2",
      status: "On time",
      href: profile.links.linkedin.href,
      external: true,
    },
    {
      time: "09:30",
      dest: "Resume",
      platform: "3",
      status: profile.links.resume.href ? "Boarding" : "Delayed",
      href: profile.links.resume.href,
      download: true,
    },
  ];

  return (
    <div className="board" role="region" aria-labelledby="board-title">
      <div className="board__head">
        <p id="board-title" className="board__title">
          <span className="jp" lang="ja">
            発車案内
          </span>{" "}
          Departures
        </p>
      </div>
      <table className="board__table">
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">For</th>
            <th scope="col" className="board__plat">
              Plat.
            </th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.dest}>
              <td className="board__time">{r.time}</td>
              <td>
                {r.href ? (
                  <a
                    href={r.href}
                    {...(r.external ? { target: "_blank", rel: "noopener noreferrer me" } : {})}
                    {...(r.download ? { download: RESUME_FILENAME } : {})}
                  >
                    {r.dest}
                    {r.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
                  </a>
                ) : (
                  <span>
                    {r.dest} <span className="board__note">· coming soon</span>
                  </span>
                )}
              </td>
              <td className="board__plat">{r.platform}</td>
              <td className={`board__status ${r.status === "Delayed" ? "is-late" : ""}`}>{r.status}</td>
            </tr>
          ))}
          <tr>
            <td className="board__time">09:45</td>
            <td>
              {email ? (
                <a href={`mailto:${email}`}>{email}</a>
              ) : (
                <button
                  type="button"
                  className="board__reveal"
                  onClick={() => setEmail(decodeEmail(profile.emailEncoded))}
                >
                  Email · show address
                </button>
              )}
            </td>
            <td className="board__plat">4</td>
            <td className="board__status">{email ? "Boarding" : "On request"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
