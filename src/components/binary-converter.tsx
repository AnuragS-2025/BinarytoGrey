"use client";

import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Binary <-> Gray conversion helpers
function binaryToGray(bin: string) {
  let result = "";
  for (let i = 0; i < bin.length; i++) {
    const b = Number(bin[i]);
    const prev = i === 0 ? 0 : Number(bin[i - 1]);
    result += (b ^ prev).toString();
  }
  return result;
}

function grayToBinary(gray: string) {
  let b = "";
  for (let i = 0; i < gray.length; i++) {
    const g = Number(gray[i]);
    if (i === 0) b += g.toString();
    else b += ((Number(b[i - 1]) ^ g) & 1).toString();
  }
  return b;
}

function sanitizeInput(s: string) {
  return s.replace(/[^01]/g, "").replace(/^0+(?!$)/, (m) => m);
}

export default function BinaryConverter() {
  const [input, setInput] = useState("1011");
  const [direction, setDirection] = useState("bin2gray");
  const [bitGroup, setBitGroup] = useState(4);
  const [showSpaces, setShowSpaces] = useState(true);
  const [animateKey, setAnimateKey] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");

  const sanitized = useMemo(() => sanitizeInput(input), [input]);

  const output = useMemo(() => {
    if (!sanitized) return "";
    return direction === "bin2gray" ? binaryToGray(sanitized) : grayToBinary(sanitized);
  }, [sanitized, direction]);

  useEffect(() => {
    if (!copyStatus) return;
    const t = setTimeout(() => setCopyStatus(""), 2200);
    return () => clearTimeout(t);
  }, [copyStatus]);

  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const raw = e.target.value;
    const cleaned = raw.replace(/[^01\s]/g, "");
    setInput(cleaned);
  }

  function toggleDirection() {
    setDirection((d) => (d === "bin2gray" ? "gray2bin" : "bin2gray"));
    setAnimateKey((k) => k + 1);
  }

  function prettyBits(s: string) {
    if (!s) return [];
    if (!showSpaces) return s.split("").map((b, i) => ({ bit: b, idx: i }));

    const arr = s.split("");
    const groups = [];
    for (let i = 0; i < arr.length; i += bitGroup) {
      const slice = arr.slice(i, i + bitGroup).join("");
      for (let j = 0; j < slice.length; j++) {
        groups.push({ bit: slice[j], idx: i + j, group: Math.floor(i / bitGroup) });
      }
    }
    return groups;
  }

  async function copyToClipboard(text: string) {
    if (!text) {
      setCopyStatus("Nothing to copy");
      return;
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setCopyStatus("Copied to clipboard");
        return;
      }
    } catch {}

    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.top = "0";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (successful) {
        setCopyStatus("Copied (fallback)");
        return;
      }
    } catch {}

    setCopyStatus("Copy failed — select & press Ctrl/Cmd+C");
  }

  return (
    <div className="max-w-3xl mx-auto p-0 sm:p-6 w-full">
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 rounded-none sm:rounded-2xl shadow-xl text-slate-100">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-semibold">Binary ↔ Gray Converter</h1>
            <p className="text-sm text-slate-300">Convert between binary and Gray code with live visualization.</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleDirection}
              className="px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 transition"
            >
              {direction === "bin2gray" ? "Binary → Gray" : "Gray → Binary"}
            </button>

            <button
              onClick={() => {
                setInput("");
                setAnimateKey((k) => k + 1);
              }}
              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 transition"
            >
              Clear
            </button>
          </div>
        </div>

        <label className="block mb-2 text-sm text-slate-300">Input ({direction === "bin2gray" ? "Binary" : "Gray"})</label>
        <textarea
          rows={2}
          value={input}
          onChange={handleInputChange}
          placeholder={direction === "bin2gray" ? "e.g. 1101 0011" : "e.g. 1010"}
          className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-lg font-mono text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-slate-600"
        />

        <div className="flex flex-wrap gap-3 items-center mt-3">
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-300">Group</label>
            <select
              className="bg-slate-700 text-slate-100 rounded-md px-2 py-1"
              value={bitGroup}
              onChange={(e) => setBitGroup(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 8].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={showSpaces} onChange={() => setShowSpaces((s) => !s)} />
            Show groups
          </label>

          <button onClick={() => copyToClipboard(output)} className="ml-auto bg-slate-700 px-3 py-1 rounded-md hover:bg-slate-600">
            Copy output
          </button>
        </div>

        <div className="mt-6 bg-slate-900/50 p-4 rounded-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-slate-300">Input bits</div>
                <div className="text-xs text-slate-400">Length: {sanitized.length}</div>
              </div>
              <div className="overflow-x-auto py-2">
                <div className="flex items-center gap-2">
                  <AnimatePresence mode="popLayout">
                    {prettyBits(sanitized).map(({ bit, idx, group }) => (
                      <motion.div
                        key={`in-${idx}-${animateKey}`}
                        initial={{ y: -8, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className={`min-w-[44px] h-12 rounded-lg flex items-center justify-center font-mono font-semibold text-sm shadow-inner select-none ${
                          bit === "1"
                            ? "bg-gradient-to-br from-emerald-400/20 to-emerald-300/10 text-emerald-300"
                            : "bg-slate-700/60 text-slate-300"
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <div className="text-lg">{bit}</div>
                          {typeof group !== "undefined" && <div className="text-[10px] text-slate-400 mt-1">g{group}</div>}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-slate-300">Output bits</div>
                <div className="text-xs text-slate-400">Length: {output.length}</div>
              </div>
              <div className="overflow-x-auto py-2">
                <div className="flex items-center gap-2">
                  <AnimatePresence mode="popLayout">
                    {prettyBits(output).map(({ bit, idx, group }) => (
                      <motion.div
                        key={`out-${idx}-${animateKey}`}
                        initial={{ y: -6, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 6, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 22 }}
                        className={`min-w-[44px] h-12 rounded-lg flex items-center justify-center font-mono font-semibold text-sm shadow-inner select-none ${
                          bit === "1"
                            ? "bg-gradient-to-br from-sky-400/20 to-sky-300/10 text-sky-300"
                            : "bg-slate-700/60 text-slate-300"
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          <div className="text-lg">{bit}</div>
                          {typeof group !== "undefined" && <div className="text-[10px] text-slate-400 mt-1">g{group}</div>}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 bg-slate-800/40 p-3 rounded-md text-slate-300 text-sm">
            <div className="mb-2 font-medium">How it works</div>
            <ul className="list-disc ml-5 space-y-1">
              <li><span className="font-semibold">Binary → Gray:</span> each Gray bit = XOR of current binary bit and previous binary bit (MSB's previous is 0).</li>
              <li><span className="font-semibold">Gray → Binary:</span> reconstruct binary by XORing previous computed binary bit with current Gray bit.</li>
            </ul>
          </div>

          <div className="mt-4 flex gap-3 items-center">
            <div className="flex-1 bg-slate-800/50 p-3 rounded-md">
              <div className="text-xs text-slate-400">Input (compact)</div>
              <div className="font-mono mt-1 text-lg text-slate-100 break-all">{sanitized || "—"}</div>
            </div>

            <div className="flex-1 bg-slate-800/50 p-3 rounded-md">
              <div className="text-xs text-slate-400">Output (compact)</div>
              <div className="font-mono mt-1 text-lg text-slate-100 break-all">{output || "—"}</div>
            </div>

            <div className="w-36 flex-shrink-0">
              <button
                onClick={() =>
                  copyToClipboard(
                    `${direction === 'bin2gray' ? 'Binary -> Gray' : 'Gray -> Binary'}\nInput: ${sanitized}\nOutput: ${output}`
                  )
                }
                className="w-full bg-emerald-600 rounded-md px-3 py-2 hover:bg-emerald-500"
              >
                Copy all
              </button>
            </div>
          </div>

          <div className="mt-3 text-sm text-center text-slate-300 h-6">
            {copyStatus && (
              <span className="inline-block bg-slate-800/50 px-3 py-1 rounded">
                {copyStatus}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-400 text-center mt-3">
        Tip: paste binary or Gray code, use Clear to reset, toggle to switch direction.
      </div>
    </div>
  );
}
