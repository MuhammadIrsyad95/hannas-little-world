"use client";

import { useState } from "react";

const makeQuestion = () => {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 4 + Math.floor(Math.random() * 6);
  return { a, b };
};

/** A grown-up check (not a security boundary): a multiplication a toddler cannot read. */
export function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel?: () => void }) {
  const [q, setQ] = useState(makeQuestion);
  const [value, setValue] = useState("");
  return (
    <form
      className="card gate"
      onSubmit={(e) => {
        e.preventDefault();
        if (Number(value) === q.a * q.b) onPass();
        else {
          setValue("");
          setQ(makeQuestion());
        }
      }}
    >
      <h2>Untuk orang tua</h2>
      <label>
        Berapa {q.a} × {q.b}?
        <input inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <div className="actions">
        <button type="submit" className="big-btn">
          Masuk
        </button>
        {onCancel && (
          <button type="button" className="big-btn alt" onClick={onCancel}>
            Batal
          </button>
        )}
      </div>
    </form>
  );
}
