import type { Page } from "@/schema/deck";

function newId(layout: string) {
  return `${layout}-${Date.now().toString(36)}`;
}

export type LayoutKind = Page["layout"];

export const LAYOUT_LABELS: Record<LayoutKind, string> = {
  cover: "Cover · 封面",
  content: "Content · 標題 + 條列",
  story: "Story · 故事段落",
  "two-col": "Two-col · 雙欄",
  "numbered-list": "Numbered · 編號列表",
  traction: "Traction · 進度 + 團隊 + ASK",
  image: "Image · 全頁圖 + 圖說",
  "image-grid": "Image Grid · 2-4 欄圖牆",
};

export function makeBlankPage(layout: LayoutKind): Page {
  switch (layout) {
    case "cover":
      return {
        id: newId("cover"),
        layout: "cover",
        hero: "新標題",
        subtitle: "副標",
        body: "一句話描述。",
      };
    case "content":
      return {
        id: newId("content"),
        layout: "content",
        eyebrow_zh: "標籤",
        eyebrow_en: "EYEBROW",
        heading: "新頁標題",
        bullets: [
          [{ text: "新內容" }],
          [{ text: "新內容" }],
          [{ text: "新內容" }],
        ],
      };
    case "story":
      return {
        id: newId("story"),
        layout: "story",
        eyebrow_zh: "故事",
        eyebrow_en: "STORY",
        lines: [
          { text: "第一段..." },
          { text: "高潮句。", emphasis: true },
          { text: "收尾。" },
        ],
      };
    case "two-col":
      return {
        id: newId("two-col"),
        layout: "two-col",
        eyebrow_zh: "比較",
        eyebrow_en: "COMPARE",
        heading: "新頁標題",
        subtitle: "副標",
        col_left: {
          title: "左欄",
          bullets: [[{ text: "內容" }], [{ text: "內容" }]],
        },
        col_right: {
          title: "右欄",
          bullets: [[{ text: "內容" }], [{ text: "內容" }]],
        },
      };
    case "numbered-list":
      return {
        id: newId("numbered-list"),
        layout: "numbered-list",
        eyebrow_zh: "列表",
        eyebrow_en: "LIST",
        heading: "新頁標題",
        items: [
          { num: "1", title: "第一項", body: "說明" },
          { num: "2", title: "第二項", body: "說明" },
          { num: "3", title: "第三項", body: "說明" },
        ],
      };
    case "traction":
      return {
        id: newId("traction"),
        layout: "traction",
        eyebrow_zh: "進度",
        eyebrow_en: "TRACTION",
        heading: "新頁標題",
        progress_bullets: [
          [{ text: "進度 1" }],
          [{ text: "進度 2" }],
        ],
        team_card: {
          lines: ["團隊角色 1", "團隊角色 2", "互補"],
          highlight_last: true,
        },
      };
    case "image":
      return {
        id: newId("image"),
        layout: "image",
        src: "",
        fit: "cover",
        caption: "",
      };
    case "image-grid":
      return {
        id: newId("image-grid"),
        layout: "image-grid",
        eyebrow_zh: "畫面",
        eyebrow_en: "GALLERY",
        heading: "新頁標題",
        columns: 3,
        cells: [
          { src: "", caption: "" },
          { src: "", caption: "" },
          { src: "", caption: "" },
        ],
      };
  }
}
