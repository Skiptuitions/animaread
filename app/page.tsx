"use client";

import { useState } from "react";
import {
  BookOpen, Upload, ChevronLeft, ChevronRight,
  Headphones, Sparkles
} from "lucide-react";

type Chapter = {
  id: number;
  title: string;
  content: string;
};

export default function Home() {
  const [book, setBook] = useState("");
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function uploadBook(file?: File) {
    if (!file) return;
    setLoading(true);
    setError("");
    setChapters([]);

    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/parse", {
        method: "POST",
        body: form
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed");

      setBook(result.book);
      setChapters(result.chapters);
      setCurrent(0);
      if (!result.chapters.length) setError("No readable chapters were found.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const chapter = chapters[current];

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand"><Sparkles size={21} /><span>ANIMA PRIVATE</span></div>
        <div className="status">PERSONAL LIBRARY</div>
      </header>

      {!chapter ? (
        <section className="library">
          <div className="intro">
            <span className="eyebrow">YOUR PERSONAL READING SPACE</span>
            <h1>Stories deserve<br />to be experienced.</h1>
            <p>Turn your favourite books into immersive reading experiences.</p>
          </div>

          <label className="upload">
            <Upload size={30} />
            <h2>{loading ? "Processing your book..." : "Import a book"}</h2>
            <p>Upload an EPUB file (maximum 15 MB for this prototype)</p>
            <input
              type="file"
              accept=".epub,application/epub+zip"
              disabled={loading}
              onChange={(e) => uploadBook(e.target.files?.[0])}
              hidden
            />
          </label>
          {error && <p className="error">{error}</p>}
        </section>
      ) : (
        <section className="reader">
          <div className="reader-heading"><BookOpen size={20} /><span>{book}</span></div>
          <div className="chapter-content">
            <span className="eyebrow">CHAPTER {current + 1} OF {chapters.length}</span>
            <h1>{chapter.title}</h1>
            <div className="story">{chapter.content}</div>
          </div>
          <div className="controls">
            <button onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}>
              <ChevronLeft /> Previous
            </button>
            <span>{current + 1} / {chapters.length}</span>
            <button onClick={() => setCurrent(Math.min(chapters.length - 1, current + 1))} disabled={current === chapters.length - 1}>
              Next <ChevronRight />
            </button>
          </div>
          <div className="coming">
            <Headphones size={18} /><span>Narration</span>
            <Sparkles size={18} /><span>AI scene generation</span>
            <small>Next development stage</small>
          </div>
          <button className="back-button" onClick={() => { setBook(""); setChapters([]); setCurrent(0); }}>
            Back to library
          </button>
        </section>
      )}
    </main>
  );
}