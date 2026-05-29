/**
 * Client-side PPTX exporter — walks a paperdeck JSON and emits an editable
 * .pptx (text shapes you can re-edit in PowerPoint / Keynote).
 *
 * Coordinates: PPT WIDE layout = 13.333 × 7.5 inches @ 72pt per inch.
 * We design in 1920×1080 px and scale linearly.
 */

import PptxGenJS from "pptxgenjs";
import type {
  Deck,
  Page,
  RichText,
  FooterBand,
  Design,
} from "@/schema/deck";

// 1920 px → 13.333 in (PPT WIDE)
const PX_TO_IN = 13.333 / 1920;
const inn = (px: number): number => +(px * PX_TO_IN).toFixed(3);

// Font scale: keep visual proportion between 1920×1080 design and PPT WIDE slide.
// PT_PER_PX = (slideWidthInches × 72 pt/in) / canvasWidthPx = (13.333 × 72) / 1920 = 0.5
const PX_TO_PT = (13.333 * 72) / 1920;
const pt = (px: number): number => Math.max(1, Math.round(px * PX_TO_PT));

// Drop the leading '#' for pptxgenjs colors
const hex = (color: string | undefined, fallback = "1B1B1B"): string => {
  if (!color) return fallback;
  return color.replace("#", "").toUpperCase();
};

function richToTextRuns(
  rich: RichText,
  accentHex: string,
  bold = true,
): PptxGenJS.TextProps[] {
  return rich.map((run) => ({
    text: run.text,
    options: run.emphasis
      ? {
          color: accentHex,
          bold,
        }
      : undefined,
  }));
}

/** Split a heading string on \n so pptxgenjs renders real line breaks. */
function multiline(text: string): PptxGenJS.TextProps[] {
  const lines = text.split("\n");
  return lines.map((line, i) => ({
    text: line,
    options: i < lines.length - 1 ? { breakLine: true } : undefined,
  }));
}

function ensureRoom(slide: PptxGenJS.Slide) {
  // hook for any per-slide cleanup; placeholder for future
  void slide;
}

// ─── per-layout exporters ────────────────────────────────────────────────

function exportCover(
  slide: PptxGenJS.Slide,
  page: Extract<Page, { layout: "cover" }>,
  design: Design,
) {
  const accent = hex(design.palette.accent, "1F4D3D");
  const text = hex(design.palette.text, "1B1B1B");
  const muted = hex(design.palette.muted, "8A8A8A");

  // Top accent bar
  slide.addShape("rect", {
    x: inn(160),
    y: inn(380),
    w: inn(96),
    h: inn(4),
    fill: { color: accent },
    line: { color: accent },
  });

  // Hero
  slide.addText(page.hero, {
    x: inn(160),
    y: inn(420),
    w: inn(1600),
    h: inn(280),
    fontSize: pt(240),
    fontFace: "Songti TC",
    bold: true,
    color: text,
    align: "left",
    valign: "middle",
  });

  if (page.subtitle) {
    slide.addText(page.subtitle, {
      x: inn(160),
      y: inn(720),
      w: inn(1600),
      h: inn(80),
      fontSize: pt(56),
      fontFace: "Songti TC",
      bold: true,
      color: accent,
      align: "left",
      valign: "middle",
    });
  }

  if (page.body) {
    slide.addText(page.body, {
      x: inn(160),
      y: inn(810),
      w: inn(1600),
      h: inn(60),
      fontSize: pt(36),
      fontFace: "Songti TC",
      color: "3A3A3A",
      align: "left",
      valign: "middle",
    });
  }

  // Footer info
  if (page.footer_left || page.footer_right) {
    const footerText = [page.footer_left, page.footer_right]
      .filter(Boolean)
      .join("  |  ");
    slide.addText(footerText, {
      x: inn(160),
      y: inn(1000),
      w: inn(1600),
      h: inn(40),
      fontSize: pt(24),
      fontFace: "Songti TC",
      color: muted,
      align: "left",
    });
  }
}

function addEyebrow(
  slide: PptxGenJS.Slide,
  zh: string | undefined,
  en: string | undefined,
  accentHex: string,
  y = 90,
) {
  if (!zh && !en) return;
  slide.addShape("rect", {
    x: inn(160),
    y: inn(y + 12),
    w: inn(72),
    h: inn(3),
    fill: { color: accentHex },
    line: { color: accentHex },
  });
  const text = [zh, en].filter(Boolean).join("  ·  ");
  slide.addText(text, {
    x: inn(260),
    y: inn(y),
    w: inn(1500),
    h: inn(30),
    fontSize: pt(24),
    fontFace: "Songti TC",
    bold: true,
    color: accentHex,
    align: "left",
  });
}

function addBarBullet(
  slide: PptxGenJS.Slide,
  runs: RichText,
  x: number,
  y: number,
  w: number,
  fontSize: number,
  accentHex: string,
) {
  // Bar
  slide.addShape("rect", {
    x: inn(x),
    y: inn(y + 6),
    w: inn(5),
    h: inn(fontSize * 1.2),
    fill: { color: accentHex },
    line: { color: accentHex },
  });
  // Text
  slide.addText(richToTextRuns(runs, accentHex), {
    x: inn(x + 22),
    y: inn(y),
    w: inn(w - 22),
    h: inn(fontSize * 1.6),
    fontSize: pt(fontSize),
    fontFace: "Songti TC",
    color: hex(undefined, "1B1B1B"),
    align: "left",
    valign: "top",
  });
}

function exportContent(
  slide: PptxGenJS.Slide,
  page: Extract<Page, { layout: "content" }>,
  design: Design,
) {
  const accent = hex(design.palette.accent, "1F4D3D");
  addEyebrow(slide, page.eyebrow_zh, page.eyebrow_en, accent);

  slide.addText(multiline(page.heading), {
    x: inn(160),
    y: inn(160),
    w: inn(1600),
    h: inn(180),
    fontSize: pt(76),
    fontFace: "Songti TC",
    bold: true,
    color: "1B1B1B",
    valign: "top",
  });

  // Bullets
  let cursor = 380;
  const bulletFontSize = 36;
  page.bullets.forEach((b) => {
    addBarBullet(slide, b, 160, cursor, 1600, bulletFontSize, accent);
    cursor += bulletFontSize * 1.6 + 16;
  });

  // Footer band
  if (page.footer_band) {
    addFooterBand(slide, page.footer_band, design);
  }
}

function exportStory(
  slide: PptxGenJS.Slide,
  page: Extract<Page, { layout: "story" }>,
  design: Design,
) {
  const accent = hex(design.palette.accent, "1F4D3D");
  const muted = hex(design.palette.muted, "8A8A8A");
  addEyebrow(slide, page.eyebrow_zh, page.eyebrow_en, accent);

  let cursor = 220;
  const lineFontSize = 40;
  page.lines.forEach((line) => {
    slide.addText(line.text, {
      x: inn(160),
      y: inn(cursor),
      w: inn(1600),
      h: inn(lineFontSize * 1.8),
      fontSize: pt(lineFontSize),
      fontFace: "Songti TC",
      color: line.emphasis ? accent : "1B1B1B",
      bold: line.emphasis,
      valign: "top",
    });
    cursor += lineFontSize * 1.65 + 18;
  });

  if (page.footnote) {
    slide.addText(page.footnote, {
      x: inn(160),
      y: inn(960),
      w: inn(1600),
      h: inn(70),
      fontSize: pt(22),
      fontFace: "Songti TC",
      color: muted,
    });
  }
}

function exportTwoCol(
  slide: PptxGenJS.Slide,
  page: Extract<Page, { layout: "two-col" }>,
  design: Design,
) {
  const accent = hex(design.palette.accent, "1F4D3D");
  const muted = hex(design.palette.muted, "8A8A8A");
  addEyebrow(slide, page.eyebrow_zh, page.eyebrow_en, accent, 80);

  slide.addText(multiline(page.heading), {
    x: inn(140),
    y: inn(130),
    w: inn(1640),
    h: inn(110),
    fontSize: pt(84),
    fontFace: "Songti TC",
    bold: true,
    color: "1B1B1B",
  });

  if (page.subtitle) {
    slide.addText(page.subtitle, {
      x: inn(140),
      y: inn(250),
      w: inn(1640),
      h: inn(50),
      fontSize: pt(28),
      fontFace: "Songti TC",
      color: muted,
    });
  }

  const colY = 340;
  const colTitleSize = 40;
  const colBulletSize = 28;

  // Left column
  slide.addText(page.col_left.title, {
    x: inn(140),
    y: inn(colY),
    w: inn(740),
    h: inn(60),
    fontSize: pt(colTitleSize),
    fontFace: "Songti TC",
    bold: true,
    color: "1B1B1B",
  });
  let leftCursor = colY + 70;
  page.col_left.bullets.forEach((b) => {
    addBarBullet(slide, b, 140, leftCursor, 740, colBulletSize, accent);
    leftCursor += colBulletSize * 1.6 + 18;
  });

  // Right column
  const rightX = 940;
  const rightTitle = page.col_right.star
    ? `${page.col_right.title}  ★`
    : page.col_right.title;
  slide.addText(rightTitle, {
    x: inn(rightX),
    y: inn(colY),
    w: inn(740),
    h: inn(60),
    fontSize: pt(colTitleSize),
    fontFace: "Songti TC",
    bold: true,
    color: "1B1B1B",
  });
  let rightCursor = colY + 70;
  page.col_right.bullets.forEach((b) => {
    addBarBullet(slide, b, rightX, rightCursor, 740, colBulletSize, accent);
    rightCursor += colBulletSize * 1.6 + 18;
  });

  if (page.footer_band) {
    addFooterBand(slide, page.footer_band, design);
  }
}

function exportNumberedList(
  slide: PptxGenJS.Slide,
  page: Extract<Page, { layout: "numbered-list" }>,
  design: Design,
) {
  const accent = hex(design.palette.accent, "1F4D3D");
  const muted = hex(design.palette.muted, "8A8A8A");
  const subtle = hex(design.palette.subtle, "C7CCC1");

  addEyebrow(slide, page.eyebrow_zh, page.eyebrow_en, accent, 80);

  slide.addText(multiline(page.heading), {
    x: inn(160),
    y: inn(140),
    w: inn(1600),
    h: inn(120),
    fontSize: pt(80),
    fontFace: "Songti TC",
    bold: true,
    color: "1B1B1B",
  });

  let cursor = 290;
  const itemH = 90;
  page.items.forEach((item) => {
    // Number
    slide.addText(item.num, {
      x: inn(160),
      y: inn(cursor),
      w: inn(60),
      h: inn(itemH),
      fontSize: pt(32),
      fontFace: "Songti TC",
      bold: true,
      color: accent,
    });
    // Title
    slide.addText(item.title, {
      x: inn(240),
      y: inn(cursor),
      w: inn(1520),
      h: inn(40),
      fontSize: pt(28),
      fontFace: "Songti TC",
      bold: true,
      color: "1B1B1B",
    });
    // Body
    slide.addText(item.body, {
      x: inn(240),
      y: inn(cursor + 40),
      w: inn(1520),
      h: inn(40),
      fontSize: pt(22),
      fontFace: "Songti TC",
      color: muted,
    });
    // Divider
    slide.addShape("line", {
      x: inn(160),
      y: inn(cursor + itemH),
      w: inn(1600),
      h: 0,
      line: { color: subtle, width: 0.5 },
    });
    cursor += itemH + 14;
  });

  if (page.footer_band) {
    addFooterBand(slide, page.footer_band, design);
  }
}

function exportTraction(
  slide: PptxGenJS.Slide,
  page: Extract<Page, { layout: "traction" }>,
  design: Design,
) {
  const accent = hex(design.palette.accent, "1F4D3D");
  const softBox = hex(design.palette.softBox, "E5EAE0");

  addEyebrow(slide, page.eyebrow_zh, page.eyebrow_en, accent, 80);

  slide.addText(multiline(page.heading), {
    x: inn(160),
    y: inn(140),
    w: inn(1600),
    h: inn(110),
    fontSize: pt(72),
    fontFace: "Songti TC",
    bold: true,
    color: "1B1B1B",
  });

  // Left column header
  slide.addText("進度", {
    x: inn(160),
    y: inn(280),
    w: inn(900),
    h: inn(50),
    fontSize: pt(28),
    fontFace: "Songti TC",
    bold: true,
    color: accent,
  });

  let cursor = 340;
  const bulletSize = 28;
  page.progress_bullets.forEach((b) => {
    addBarBullet(slide, b, 160, cursor, 900, bulletSize, accent);
    cursor += bulletSize * 1.6 + 18;
  });

  // Right column: team card
  slide.addText("團隊", {
    x: inn(1140),
    y: inn(280),
    w: inn(620),
    h: inn(50),
    fontSize: pt(28),
    fontFace: "Songti TC",
    bold: true,
    color: accent,
  });
  slide.addShape("roundRect", {
    x: inn(1140),
    y: inn(340),
    w: inn(620),
    h: inn(280),
    fill: { color: softBox },
    line: { color: softBox },
    rectRadius: 0.06,
  });
  page.team_card.lines.forEach((line, i) => {
    const isLast = i === page.team_card.lines.length - 1;
    const highlight = isLast && page.team_card.highlight_last;
    const size = highlight ? 30 : i === 0 ? 30 : 26;
    slide.addText(line, {
      x: inn(1140),
      y: inn(360 + i * 60),
      w: inn(620),
      h: inn(50),
      fontSize: pt(size),
      fontFace: "Songti TC",
      bold: highlight || i === 0,
      color: highlight ? accent : "3A3A3A",
      align: "center",
    });
  });

  if (page.footer_band) {
    addFooterBand(slide, page.footer_band, design);
  }

  if (page.vision) {
    slide.addText(richToTextRuns(page.vision, accent), {
      x: inn(160),
      y: inn(960),
      w: inn(1600),
      h: inn(80),
      fontSize: pt(56),
      fontFace: "Songti TC",
      bold: true,
      align: "center",
      color: "1B1B1B",
    });
  }
}

function exportImage(
  slide: PptxGenJS.Slide,
  page: Extract<Page, { layout: "image" }>,
  design: Design,
) {
  void design;
  if (page.src) {
    slide.addImage({
      data: page.src.startsWith("data:") ? page.src : undefined,
      path: page.src.startsWith("data:") ? undefined : page.src,
      x: 0,
      y: 0,
      w: inn(1920),
      h: inn(page.caption ? 980 : 1080),
      sizing: { type: "cover", w: inn(1920), h: inn(page.caption ? 980 : 1080) },
    });
  }
  if (page.caption) {
    slide.addText(page.caption, {
      x: inn(80),
      y: inn(990),
      w: inn(1760),
      h: inn(80),
      fontSize: pt(26),
      fontFace: "Songti TC",
      color: "1B1B1B",
      align: "right",
    });
  }
}

function exportImageGrid(
  slide: PptxGenJS.Slide,
  page: Extract<Page, { layout: "image-grid" }>,
  design: Design,
) {
  const accent = hex(design.palette.accent, "1F4D3D");
  let top = 60;
  addEyebrow(slide, page.eyebrow_zh, page.eyebrow_en, accent, top);
  if (page.heading) {
    top = 130;
    slide.addText(multiline(page.heading), {
      x: inn(80),
      y: inn(top),
      w: inn(1760),
      h: inn(90),
      fontSize: pt(52),
      fontFace: "Songti TC",
      bold: true,
      color: "1B1B1B",
    });
    top += 130;
  } else {
    top = 200;
  }

  const cols = page.columns;
  const cellW = (1760 - 24 * (cols - 1)) / cols;
  const gridH = 1080 - top - 80;
  const rows = Math.ceil(page.cells.length / cols);
  const cellH = gridH / rows - 24;

  page.cells.forEach((cell, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 80 + col * (cellW + 24);
    const y = top + row * (cellH + 24);
    if (cell.src) {
      slide.addImage({
        data: cell.src.startsWith("data:") ? cell.src : undefined,
        path: cell.src.startsWith("data:") ? undefined : cell.src,
        x: inn(x),
        y: inn(y),
        w: inn(cellW),
        h: inn(cellH - (cell.caption ? 40 : 0)),
        sizing: {
          type: "cover",
          w: inn(cellW),
          h: inn(cellH - (cell.caption ? 40 : 0)),
        },
      });
    }
    if (cell.caption) {
      slide.addText(cell.caption, {
        x: inn(x),
        y: inn(y + cellH - 36),
        w: inn(cellW),
        h: inn(36),
        fontSize: pt(18),
        fontFace: "Songti TC",
        color: "3A3A3A",
        align: "center",
      });
    }
  });
}

// ─── footer bands ────────────────────────────────────────────────────────

function addFooterBand(
  slide: PptxGenJS.Slide,
  band: FooterBand,
  design: Design,
) {
  const accent = hex(design.palette.accent, "1F4D3D");
  const gold = hex(design.palette.gold, "C99A3F");
  const muted = hex(design.palette.muted, "8A8A8A");
  const darkBand = hex(design.palette.darkBand, "0E2820");
  const greenBand = hex(design.palette.greenBand, "1F4D3D");
  const softBox = hex(design.palette.softBox, "E5EAE0");

  if (band.variant === "why-now") {
    slide.addShape("roundRect", {
      x: inn(160),
      y: inn(960),
      w: inn(1600),
      h: inn(80),
      fill: { color: softBox },
      line: { color: softBox },
      rectRadius: 0.05,
    });
    slide.addText(
      [
        { text: "⚡  ", options: { color: gold, bold: true } },
        { text: band.eyebrow + "  ", options: { bold: true } },
        { text: "—— ", options: { color: muted } },
        ...richToTextRuns(band.body, accent),
      ],
      {
        x: inn(180),
        y: inn(970),
        w: inn(1560),
        h: inn(60),
        fontSize: pt(30),
        fontFace: "Songti TC",
        color: "1B1B1B",
        valign: "middle",
      },
    );
  } else if (band.variant === "red-line") {
    slide.addShape("roundRect", {
      x: inn(140),
      y: inn(880),
      w: inn(1640),
      h: inn(160),
      fill: { color: darkBand },
      line: { color: darkBand },
      rectRadius: 0.05,
    });
    slide.addText(band.title, {
      x: inn(170),
      y: inn(900),
      w: inn(280),
      h: inn(40),
      fontSize: pt(26),
      fontFace: "Songti TC",
      bold: true,
      color: gold,
    });
    slide.addText(band.subtitle, {
      x: inn(170),
      y: inn(945),
      w: inn(280),
      h: inn(40),
      fontSize: pt(20),
      fontFace: "Songti TC",
      color: "D9D3C0",
    });
    band.cells.forEach((c, i) => {
      const cx = 480 + i * 330;
      slide.addText(c.label, {
        x: inn(cx),
        y: inn(900),
        w: inn(300),
        h: inn(36),
        fontSize: pt(24),
        fontFace: "Songti TC",
        bold: true,
        color: gold,
      });
      slide.addText(c.body, {
        x: inn(cx),
        y: inn(945),
        w: inn(300),
        h: inn(70),
        fontSize: pt(24),
        fontFace: "Songti TC",
        color: "E8E4D6",
      });
    });
  } else if (band.variant === "stats") {
    slide.addShape("roundRect", {
      x: inn(160),
      y: inn(880),
      w: inn(1600),
      h: inn(140),
      fill: { color: greenBand },
      line: { color: greenBand },
      rectRadius: 0.05,
    });
    const cellW = 1600 / band.cells.length;
    band.cells.forEach((c, i) => {
      const cx = 160 + i * cellW;
      slide.addText(c.big, {
        x: inn(cx),
        y: inn(895),
        w: inn(cellW),
        h: inn(80),
        fontSize: pt(72),
        fontFace: "Songti TC",
        bold: true,
        color: "FFFDF6",
        align: "center",
      });
      slide.addText(c.label, {
        x: inn(cx),
        y: inn(975),
        w: inn(cellW),
        h: inn(40),
        fontSize: pt(22),
        fontFace: "Songti TC",
        color: "E8EFE5",
        align: "center",
      });
    });
    if (band.footnote) {
      slide.addText(band.footnote, {
        x: inn(160),
        y: inn(1030),
        w: inn(1600),
        h: inn(30),
        fontSize: pt(18),
        fontFace: "Songti TC",
        color: muted,
      });
    }
  } else if (band.variant === "ask") {
    slide.addShape("roundRect", {
      x: inn(160),
      y: inn(880),
      w: inn(1600),
      h: inn(80),
      fill: { color: greenBand },
      line: { color: greenBand },
      rectRadius: 0.05,
    });
    slide.addText(
      [
        { text: "★  ", options: { color: gold, bold: true } },
        { text: band.label, options: { bold: true } },
        { text: "    " + band.amount, options: { bold: true } },
      ],
      {
        x: inn(180),
        y: inn(890),
        w: inn(1100),
        h: inn(60),
        fontSize: pt(28),
        fontFace: "Songti TC",
        color: "FFFDF6",
        valign: "middle",
      },
    );
    slide.addText(band.breakdown, {
      x: inn(1300),
      y: inn(890),
      w: inn(440),
      h: inn(60),
      fontSize: pt(22),
      fontFace: "Songti TC",
      color: "D5E0D6",
      align: "right",
      valign: "middle",
    });
  }
}

// ─── public API ──────────────────────────────────────────────────────────

export async function exportDeckToPptx(deck: Deck): Promise<void> {
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE";
  pres.title = deck.meta.title;

  const bgColor = hex(deck.design.palette.bg, "F2F4EE");

  for (const page of deck.pages) {
    const slide = pres.addSlide();
    slide.background = { color: bgColor };
    ensureRoom(slide);

    switch (page.layout) {
      case "cover":
        exportCover(slide, page, deck.design);
        break;
      case "content":
        exportContent(slide, page, deck.design);
        break;
      case "story":
        exportStory(slide, page, deck.design);
        break;
      case "two-col":
        exportTwoCol(slide, page, deck.design);
        break;
      case "numbered-list":
        exportNumberedList(slide, page, deck.design);
        break;
      case "traction":
        exportTraction(slide, page, deck.design);
        break;
      case "image":
        exportImage(slide, page, deck.design);
        break;
      case "image-grid":
        exportImageGrid(slide, page, deck.design);
        break;
    }
  }

  await pres.writeFile({ fileName: `${deck.id}.pptx` });
}
