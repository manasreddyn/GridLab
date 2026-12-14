import React, { useState, useEffect } from "react";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
export default function PDF() {
  const [url, U] = useState(""),
    [pages, P] = useState<string[]>([]),
    [q, Q] = useState(""),
    [status, S] = useState(""),
    [name, F] = useState("");
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function open(f: File) {
    P([]);
    U("");
    F(f.name);
    S("Reading…");
    try {
      const pdf = await import("pdfjs-dist");
      pdf.GlobalWorkerOptions.workerSrc = worker;
      const task = pdf.getDocument({
        data: await f.arrayBuffer(),
        isEvalSupported: false,
      } as any);
      const doc = await task.promise;
      const a = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        a.push(
          (await page.getTextContent()).items
            .map((v) => ("str" in v ? v.str : ""))
            .join(" "),
        );
        page.cleanup();
      }
      await task.destroy();
      U(URL.createObjectURL(f));
      P(a);
      S(
        a.join("").trim()
          ? a.length + " pages"
          : "No searchable text. Scans require OCR.",
      );
    } catch (e) {
      console.error(e);
      S("Cannot open this PDF. Choose an unlocked document.");
    }
  }
  return (
    <section>
      <p>
        Search a text PDF locally. The file is released when you leave this
        page.
      </p>
      <label className="btn">
        Choose PDF
        <input
          className="file"
          type="file"
          disabled={status === "Reading…"}
          accept="application/pdf"
          onChange={(e) => {
            if (e.target.files?.[0]) open(e.target.files[0]);
          }}
        />
      </label>
      <p>
        {name} {status}
      </p>
      {!!pages.length && (
        <input
          type="search"
          placeholder="Search this PDF…"
          onChange={(e) => Q(e.target.value)}
        />
      )}
      {q.trim() &&
        pages.map((p, i) => {
          const k = p.toLowerCase().indexOf(q.toLowerCase());
          return (
            k >= 0 && (
              <a
                className="row"
                key={i}
                href={url + "#page=" + (i + 1)}
                target="_blank"
                rel="noopener"
              >
                Page {i + 1} · …
                {p.slice(Math.max(0, k - 45), k + q.length + 70)}…
              </a>
            )
          );
        })}
      {q.trim() &&
        !pages.some((p) => p.toLowerCase().includes(q.toLowerCase())) && (
          <p>No matches</p>
        )}
    </section>
  );
}
