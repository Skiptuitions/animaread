import { NextResponse } from "next/server";
import JSZip from "jszip";
import * as cheerio from "cheerio";
import path from "node:path";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No EPUB uploaded" }, { status: 400 });
    }
    if (!file.name.toLowerCase().endsWith(".epub")) {
      return NextResponse.json({ error: "Please upload an EPUB file" }, { status: 400 });
    }
    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: "EPUB exceeds the 15 MB prototype limit" }, { status: 413 });
    }

    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const container = zip.file("META-INF/container.xml");
    if (!container) throw new Error("Invalid EPUB container");

    const containerXml = await container.async("text");
    const containerDoc = cheerio.load(containerXml, { xmlMode: true });
    const opfPath = containerDoc("rootfile").attr("full-path");
    if (!opfPath) throw new Error("EPUB package not found");

    const opfFile = zip.file(opfPath);
    if (!opfFile) throw new Error("EPUB package file missing");

    const opfXml = await opfFile.async("text");
    const opf = cheerio.load(opfXml, { xmlMode: true });
    const manifest = new Map<string, string>();

    opf("manifest item").each((_, element) => {
      const id = opf(element).attr("id");
      const href = opf(element).attr("href");
      const type = opf(element).attr("media-type");
      if (id && href && type?.includes("html")) manifest.set(id, href);
    });

    const chapters: { id: number; title: string; content: string }[] = [];
    for (const element of opf("spine itemref").toArray()) {
      const id = opf(element).attr("idref");
      const href = id ? manifest.get(id) : undefined;
      if (!href) continue;

      const chapterPath = path.posix.normalize(path.posix.join(path.posix.dirname(opfPath), href));
      const chapterFile = zip.file(chapterPath);
      if (!chapterFile) continue;

      const html = await chapterFile.async("text");
      const doc = cheerio.load(html);
      doc("script, style, svg, nav").remove();

      const title = doc("h1").first().text().trim()
        || doc("title").first().text().trim()
        || `Chapter ${chapters.length + 1}`;
      const content = doc("body").text().replace(/\s+/g, " ").trim();

      if (content.length > 100) chapters.push({ id: chapters.length, title, content });
    }

    return NextResponse.json({
      book: file.name.replace(/\\.epub$/i, ""),
      chapters
    });
  } catch (error) {
    console.error("EPUB processing error:", error);
    return NextResponse.json({ error: "Could not process this EPUB" }, { status: 500 });
  }
}