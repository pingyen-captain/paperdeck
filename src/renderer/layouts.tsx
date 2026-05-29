import type { Page, Design } from "@/schema/deck";
import {
  BarBullet,
  Eyebrow,
  FooterBandRender,
  Rich,
  fill,
} from "./primitives";
import { EditableText } from "@/editor/EditableText";
import { EditableList } from "@/editor/EditableList";
import { InlineImageSlot } from "./InlineImageSlot";
import {
  SCALE,
  alignToFlex,
  getTextAlign,
  ts,
} from "./designTokens";
import { useEditor } from "@/editor/EditorContext";

type Path = (string | number)[];

// ─── 1. Cover ─────────────────────────────────────────────────────────────

export function CoverLayout({
  page,
  pageIdx,
  design,
}: {
  page: Extract<Page, { layout: "cover" }>;
  pageIdx: number;
  design: Design;
}) {
  const p = design.palette;
  const pp: Path = ["pages", pageIdx];
  const align = getTextAlign(design);
  const alignItems = alignToFlex(align);
  return (
    <div
      style={{
        ...fill(p.bg, design.fonts.body),
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems,
        padding: "0 160px",
        position: "relative",
        textAlign: align,
      }}
    >
      <span
        style={{
          display: "inline-block",
          width: 96,
          height: 4,
          background: p.accent,
          marginBottom: 56,
        }}
      />
      <h1
        style={{
          fontFamily: design.fonts.display,
          fontSize: ts(design, "hero") * SCALE.coverHero,
          fontWeight: 900,
          margin: 0,
          lineHeight: 1.0,
          letterSpacing: "0.02em",
        }}
      >
        <EditableText path={[...pp, "hero"]} value={page.hero} />
      </h1>
      {page.subtitle != null && (
        <div
          style={{
            fontSize: ts(design, "subhead") * SCALE.coverSubtitle,
            color: p.accent,
            fontWeight: 700,
            marginTop: 56,
            letterSpacing: "0.04em",
          }}
        >
          <EditableText path={[...pp, "subtitle"]} value={page.subtitle} />
        </div>
      )}
      {page.body != null && (
        <div
          style={{
            fontSize: ts(design, "body") * SCALE.coverBody,
            color: "#3A3A3A",
            marginTop: 32,
          }}
        >
          <EditableText path={[...pp, "body"]} value={page.body} />
        </div>
      )}
      {(page.footer_left || page.footer_right) && (
        <div
          style={{
            position: "absolute",
            left: 160,
            right: 160,
            bottom: 80,
            display: "flex",
            alignItems: "center",
            gap: 36,
            color: p.muted ?? "#8A8A8A",
            fontSize: 24,
            letterSpacing: "0.05em",
          }}
        >
          {page.footer_left != null && (
            <span>
              <EditableText
                path={[...pp, "footer_left"]}
                value={page.footer_left}
              />
            </span>
          )}
          {page.footer_left && page.footer_right && (
            <span style={{ color: p.subtle ?? "#C7CCC1" }}>│</span>
          )}
          {page.footer_right != null && (
            <span>
              <EditableText
                path={[...pp, "footer_right"]}
                value={page.footer_right}
              />
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ─── 2. Content ───────────────────────────────────────────────────────────

export function ContentLayout({
  page,
  pageIdx,
  design,
}: {
  page: Extract<Page, { layout: "content" }>;
  pageIdx: number;
  design: Design;
}) {
  const p = design.palette;
  const pp: Path = ["pages", pageIdx];
  const imagePosition = page.image?.position ?? "right";
  const imageWidthPct = page.image?.widthPct ?? 40;

  return (
    <div
      style={{
        ...fill(p.bg, design.fonts.body),
        padding: "90px 160px 80px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Eyebrow
        zh={page.eyebrow_zh}
        en={page.eyebrow_en}
        accent={p.accent}
        pagePath={pp}
      />
      <h2
        style={{
          fontFamily: design.fonts.display,
          fontSize: ts(design, "heading"),
          fontWeight: 900,
          margin: "52px 0 0",
          lineHeight: 1.3,
          whiteSpace: "pre-line",
          textAlign: getTextAlign(design),
        }}
      >
        <EditableText path={[...pp, "heading"]} value={page.heading} />
      </h2>

      <div
        style={{
          marginTop: 56,
          flex: 1,
          display: "flex",
          flexDirection: imagePosition === "left" ? "row-reverse" : "row",
          gap: page.image ? 60 : 0,
        }}
      >
        <div
          className="paperdeck-editable-list-host"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 26,
          }}
        >
          <EditableList
            arrayPath={[...pp, "bullets"]}
            items={page.bullets}
            makeNew={() => [{ text: "新內容" }]}
            addLabel="+ 新增條目"
            renderItem={(b, i) => (
              <BarBullet accent={p.accent}>
                <Rich
                  runs={b}
                  accent={p.accent}
                  pathPrefix={[...pp, "bullets", i]}
                />
              </BarBullet>
            )}
          />
        </div>

        <ContentImageSlot
          page={page}
          pp={pp}
          widthPct={imageWidthPct}
        />
      </div>

      {page.footer_band && (
        <FooterBandRender
          band={page.footer_band}
          design={design}
          pagePath={pp}
        />
      )}
    </div>
  );
}

function ContentImageSlot({
  page,
  pp,
  widthPct,
}: {
  page: Extract<Page, { layout: "content" }>;
  pp: Path;
  widthPct: number;
}) {
  const { update } = useEditor();

  // No image → no slot at all (page collapses to single column).
  // User can re-add via Toolbar → 插入 → 側圖到當前頁.
  if (!page.image) return null;

  return (
    <div style={{ width: `${widthPct}%`, minHeight: 360 }}>
      <InlineImageSlot
        image={page.image}
        imagePath={[...pp, "image"]}
        onAdd={() =>
          update([...pp, "image"], {
            src: "",
            position: "right",
            widthPct: 40,
            fit: "cover",
          })
        }
        onRemove={() => update([...pp, "image"], undefined)}
      />
    </div>
  );
}

// ─── 3. Story ─────────────────────────────────────────────────────────────

export function StoryLayout({
  page,
  pageIdx,
  design,
}: {
  page: Extract<Page, { layout: "story" }>;
  pageIdx: number;
  design: Design;
}) {
  const p = design.palette;
  const pp: Path = ["pages", pageIdx];
  return (
    <div
      style={{
        ...fill(p.bg, design.fonts.body),
        padding: "90px 160px 80px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Eyebrow
        zh={page.eyebrow_zh}
        en={page.eyebrow_en}
        accent={p.accent}
        pagePath={pp}
      />
      <div
        className="paperdeck-editable-list-host"
        style={{
          marginTop: 80,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <EditableList
          arrayPath={[...pp, "lines"]}
          items={page.lines}
          makeNew={() => ({ text: "新一段" })}
          addLabel="+ 新增段落"
          renderItem={(line, i) => (
            <p
              style={{
                margin: 0,
                fontSize: ts(design, "subhead") * SCALE.storyLine,
                lineHeight: 1.65,
                color: line.emphasis ? p.accent : "#1B1B1B",
                fontWeight: line.emphasis ? 800 : 500,
                textAlign: getTextAlign(design),
              }}
            >
              <EditableText
                path={[...pp, "lines", i, "text"]}
                value={line.text}
              />
            </p>
          )}
        />
      </div>
      <div style={{ flex: 1 }} />
      {page.footnote != null && (
        <div
          style={{
            borderTop: `1px solid ${p.subtle ?? "#C7CCC1"}`,
            paddingTop: 28,
            fontSize: 22,
            color: p.muted ?? "#8A8A8A",
            lineHeight: 1.5,
          }}
        >
          <EditableText path={[...pp, "footnote"]} value={page.footnote} />
        </div>
      )}
    </div>
  );
}

// ─── 4. Two-Column ────────────────────────────────────────────────────────

export function TwoColLayout({
  page,
  pageIdx,
  design,
}: {
  page: Extract<Page, { layout: "two-col" }>;
  pageIdx: number;
  design: Design;
}) {
  const p = design.palette;
  const pp: Path = ["pages", pageIdx];
  const gold = p.gold ?? "#C99A3F";
  return (
    <div
      style={{
        ...fill(p.bg, design.fonts.body),
        padding: "80px 140px 60px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Eyebrow
        zh={page.eyebrow_zh}
        en={page.eyebrow_en}
        accent={p.accent}
        pagePath={pp}
      />
      <h2
        style={{
          fontFamily: design.fonts.display,
          fontSize: ts(design, "heading") * SCALE.twoColHeading,
          fontWeight: 900,
          margin: "28px 0 8px",
          lineHeight: 1.15,
          textAlign: getTextAlign(design),
        }}
      >
        <EditableText path={[...pp, "heading"]} value={page.heading} />
      </h2>
      {page.subtitle != null && (
        <div
          style={{
            fontSize: 28,
            color: p.muted ?? "#8A8A8A",
            marginBottom: 56,
          }}
        >
          <EditableText path={[...pp, "subtitle"]} value={page.subtitle} />
        </div>
      )}
      <div style={{ display: "flex", gap: 100, flex: 1 }}>
        <Col
          title={page.col_left.title}
          bullets={page.col_left.bullets}
          accent={p.accent}
          font={design.fonts.display}
          colPath={[...pp, "col_left"]}
        />
        <Col
          title={page.col_right.title}
          bullets={page.col_right.bullets}
          accent={p.accent}
          font={design.fonts.display}
          star={page.col_right.star}
          gold={gold}
          colPath={[...pp, "col_right"]}
        />
      </div>
      {page.footer_band && (
        <div style={{ marginTop: 40 }}>
          <FooterBandRender
            band={page.footer_band}
            design={design}
            pagePath={pp}
          />
        </div>
      )}
    </div>
  );
}

function Col({
  title,
  bullets,
  accent,
  font,
  star,
  gold,
  colPath,
}: {
  title: string;
  bullets: import("@/schema/deck").RichText[];
  accent: string;
  font: string;
  star?: boolean;
  gold?: string;
  colPath: Path;
}) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <div
        style={{
          fontFamily: font,
          fontSize: 40,
          fontWeight: 900,
          marginBottom: 26,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span>
          <EditableText path={[...colPath, "title"]} value={title} />
        </span>
        {star && gold && <span style={{ color: gold, fontSize: 32 }}>★</span>}
      </div>
      <div
        className="paperdeck-editable-list-host"
        style={{ display: "flex", flexDirection: "column", gap: 22 }}
      >
        <EditableList
          arrayPath={[...colPath, "bullets"]}
          items={bullets}
          makeNew={() => [{ text: "新內容" }]}
          addLabel="+ 條目"
          renderItem={(b, i) => (
            <BarBullet accent={accent} size={28}>
              <Rich
                runs={b}
                accent={accent}
                pathPrefix={[...colPath, "bullets", i]}
              />
            </BarBullet>
          )}
        />
      </div>
    </div>
  );
}

// ─── 5. Numbered List ─────────────────────────────────────────────────────

export function NumberedListLayout({
  page,
  pageIdx,
  design,
}: {
  page: Extract<Page, { layout: "numbered-list" }>;
  pageIdx: number;
  design: Design;
}) {
  const p = design.palette;
  const pp: Path = ["pages", pageIdx];
  const muted = p.muted ?? "#8A8A8A";
  const subtle = p.subtle ?? "#C7CCC1";
  return (
    <div
      style={{
        ...fill(p.bg, design.fonts.body),
        padding: "80px 160px 60px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Eyebrow
        zh={page.eyebrow_zh}
        en={page.eyebrow_en}
        accent={p.accent}
        pagePath={pp}
      />
      <h2
        style={{
          fontFamily: design.fonts.display,
          fontSize: ts(design, "heading") * SCALE.numberedHeading,
          fontWeight: 900,
          margin: "24px 0 32px",
          lineHeight: 1.15,
          textAlign: getTextAlign(design),
        }}
      >
        <EditableText path={[...pp, "heading"]} value={page.heading} />
      </h2>
      <div
        className="paperdeck-editable-list-host"
        style={{ flex: 1, display: "flex", flexDirection: "column" }}
      >
        <EditableList
          arrayPath={[...pp, "items"]}
          items={page.items}
          makeNew={() => ({
            num: String(page.items.length + 1),
            title: "新項目",
            body: "說明文字",
          })}
          addLabel="+ 新增主軸"
          renderItem={(it, i) => (
            <div
              style={{
                display: "flex",
                gap: 32,
                alignItems: "flex-start",
                padding: "14px 0",
                borderBottom: `1px solid ${subtle}`,
              }}
            >
              <div
                style={{
                  fontFamily: design.fonts.display,
                  fontSize: 32,
                  fontWeight: 900,
                  color: p.accent,
                  width: 44,
                }}
              >
                <EditableText
                  path={[...pp, "items", i, "num"]}
                  value={it.num}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 800,
                    marginBottom: 4,
                  }}
                >
                  <EditableText
                    path={[...pp, "items", i, "title"]}
                    value={it.title}
                  />
                </div>
                <div
                  style={{ fontSize: 22, color: muted, lineHeight: 1.45 }}
                >
                  <EditableText
                    path={[...pp, "items", i, "body"]}
                    value={it.body}
                  />
                </div>
              </div>
            </div>
          )}
        />
      </div>
      {page.footer_band && (
        <FooterBandRender
          band={page.footer_band}
          design={design}
          pagePath={pp}
        />
      )}
    </div>
  );
}

// ─── 6. Traction ──────────────────────────────────────────────────────────

export function TractionLayout({
  page,
  pageIdx,
  design,
}: {
  page: Extract<Page, { layout: "traction" }>;
  pageIdx: number;
  design: Design;
}) {
  const p = design.palette;
  const pp: Path = ["pages", pageIdx];
  const softBox = p.softBox ?? "#E5EAE0";
  return (
    <div
      style={{
        ...fill(p.bg, design.fonts.body),
        padding: "80px 160px 60px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Eyebrow
        zh={page.eyebrow_zh}
        en={page.eyebrow_en}
        accent={p.accent}
        pagePath={pp}
      />
      <h2
        style={{
          fontFamily: design.fonts.display,
          fontSize: ts(design, "heading") * SCALE.tractionHeading,
          fontWeight: 900,
          margin: "24px 0 44px",
          lineHeight: 1.2,
          textAlign: getTextAlign(design),
        }}
      >
        <EditableText path={[...pp, "heading"]} value={page.heading} />
      </h2>
      <div style={{ display: "flex", gap: 80 }}>
        <div style={{ flex: 1.4, display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: p.accent,
              fontWeight: 700,
              fontSize: 28,
              marginBottom: 22,
            }}
          >
            進度
          </div>
          <div
            className="paperdeck-editable-list-host"
            style={{ display: "flex", flexDirection: "column", gap: 18 }}
          >
            <EditableList
              arrayPath={[...pp, "progress_bullets"]}
              items={page.progress_bullets}
              makeNew={() => [{ text: "新進度" }]}
              addLabel="+ 條目"
              renderItem={(b, i) => (
                <BarBullet accent={p.accent} size={28}>
                  <Rich
                    runs={b}
                    accent={p.accent}
                    pathPrefix={[...pp, "progress_bullets", i]}
                  />
                </BarBullet>
              )}
            />
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: p.accent,
              fontWeight: 700,
              fontSize: 28,
              marginBottom: 22,
            }}
          >
            團隊
          </div>
          <div
            className="paperdeck-editable-list-host"
            style={{
              background: softBox,
              borderRadius: 6,
              padding: "48px 32px",
              textAlign: "center",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 12,
            }}
          >
            <EditableList
              arrayPath={[...pp, "team_card", "lines"]}
              items={page.team_card.lines}
              makeNew={() => "新一行"}
              addLabel="+ 加一行"
              renderItem={(l, i) => {
                const isLast = i === page.team_card.lines.length - 1;
                const highlight = isLast && page.team_card.highlight_last;
                return (
                  <div
                    style={{
                      fontSize: highlight ? 30 : i === 0 ? 30 : 26,
                      fontWeight: highlight ? 800 : i === 0 ? 700 : 500,
                      color: highlight ? p.accent : "#3A3A3A",
                      marginTop: highlight ? 12 : 0,
                    }}
                  >
                    <EditableText
                      path={[...pp, "team_card", "lines", i]}
                      value={l}
                    />
                  </div>
                );
              }}
            />
          </div>
        </div>
      </div>
      {page.footer_band && (
        <div style={{ marginTop: 36 }}>
          <FooterBandRender
            band={page.footer_band}
            design={design}
            pagePath={pp}
          />
        </div>
      )}
      <div style={{ flex: 1 }} />
      {page.vision && (
        <div
          style={{
            fontFamily: design.fonts.display,
            fontSize: ts(design, "subhead") * SCALE.visionTagline,
            fontWeight: 900,
            textAlign: "center",
            marginTop: 12,
          }}
        >
          <Rich
            runs={page.vision}
            accent={p.accent}
            pathPrefix={[...pp, "vision"]}
          />
        </div>
      )}
    </div>
  );
}
