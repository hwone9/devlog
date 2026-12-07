import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { notes } from "./src/data/notes";
import { categories } from "./src/data/categories";

let command: "build" | "serve";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "validate-notes",
      configResolved(config) {
        command = config.command;
      },
      buildStart() {
        const errors: string[] = [];
        const titlesById = new Map<string, string>();
        const categoryIds = new Set(categories.map(({ id }) => id));

        for (const { id, title, categoryId } of notes) {
          if (!/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(id)) {
            errors.push(`"${title}"의 ID "${id}" 형식이 잘못됐습니다.`);
          }

          const previousTitle = titlesById.get(id);
          if (previousTitle !== undefined) {
            errors.push(
              `"${previousTitle}"와 "${title}"의 ID "${id}"가 중복됩니다.`,
            );
          } else {
            titlesById.set(id, title);
          }

          if (!categoryIds.has(categoryId)) {
            errors.push(
              `"${title}"의 카테고리 "${categoryId}"가 존재하지 않습니다.`,
            );
          }
        }

        if (errors.length > 0) {
          const message = `노트 데이터 검사 실패\n- ${errors.join("\n- ")}`;
          if (command === "build") {
            this.error(message);
          } else {
            this.warn(message);
          }
        }
      },
    },
  ],
});
