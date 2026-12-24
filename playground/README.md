# Playground and data annotation

English | [简体中文](./README.zh-CN.md)

## Install dependencies

Use Node.js 24 or later and the pnpm version specified in the repository. Run all commands from the project root.

```sh
pnpm install --frozen-lockfile
```

## Run and build

```sh
pnpm run play:dev
```

The playground is a separate pnpm workspace package built with Vite, React TSX, Tailwind CSS, and shadcn/ui. It loads the local extractor source directly. Run `pnpm run play:build` to build the static site in `playground/dist`.

UI components live in `src/components/ui/`. The shadcn/ui Neutral theme is defined in `src/assets/style.css`. The shared `IconButton` shows the action name on hover and keyboard focus.

Sonner shows the latest save, import, export, or review result. Validation errors and browser storage warnings stay visible inline.

## Debug extraction

Select the sliders icon in the annotation or review toolbar to open **提取配置** (extraction settings). The panel previews the current post and score as you edit. Both the panel and workbench show a Chinese explanation and the API reason code on fallback. For example, enable **要求季数** (require season) for `《末日求生》第12集` to see `missing-season`.

- Adjust confidence, score gap, video count per post, length limits, season and episode requirements, ranges and parts. Lengths count UTF-16 code units.
- Enter one exact series name per line. Blank lists impose no restriction. Exclusions take precedence.
- The `preprocess` rule removes one literal prefix before normalization. The `accept` rule rejects titles containing a literal keyword.
- Choose **应用** (apply) to update the workbench, imported queue and review list. Cancel or press Esc to discard edits. Choose **恢复默认** (restore defaults) and apply to reset.

Settings reset on reload. Applying them preserves saved annotations and workbench drafts. Review mode prompts you to handle unsaved edits first. Exported JSONL omits settings and fallback reasons. See [extraction options](../README.md#extraction-options).

## Annotate posts

Paste a post or import a JSONL file with a `text` field on each line. Review the prediction, edit it as needed, and save the annotation or mark the post for fallback. For identical text, the last saved annotation wins.

After importing a file, choose **保存并下一条** (Save and next) to save the form or **回退并下一条** (Fallback and next) to mark a fallback without entering a title. Both actions advance after a successful save and stay on the last item when the queue ends. **保存标注** (Save annotation) and **标为回退** (Mark as fallback) always keep the current item open. On narrow screens, open **回退** (Fallback) in the bottom toolbar to choose either fallback action.

The playground saves annotations, the import queue, your position, the post text, and the form draft in the browser's `localStorage`. Refreshing or reopening the same URL in the same browser restores your progress. JSONL exports include only saved annotations.

When the form has unsaved changes, the playground asks for confirmation before you edit or clear the post text, switch examples, open a history entry, switch queue items, or import a valid JSONL file. Choose **保存并继续** (Save and continue) to validate and save the annotation locally before proceeding. If the import contains the same text, the newly saved annotation takes precedence. Discarding changes proceeds immediately. Choose **取消** (Cancel) or press Esc to keep your draft and position.

To remove one annotation, click the delete button to its right, check the post text, and choose **确认删除** (Confirm deletion). The queue, position, and draft remain intact. Choosing **清空全部标注和进度** (Clear all) and confirming deletes local annotations and progress and restores the initial example.

Clearing site data removes local progress. If the browser blocks storage or runs out of space, the playground displays a warning. Export a JSONL backup promptly.

```jsonl
{"text":"《星河》第二季第1至12集","series":"星河","season":2,"episode":1,"episodeEnd":12}
{"text":"第十集来了","series":null}
```

See the [annotation guidelines](../training/README.md#annotation-guidelines) for rules on titles, episode numbers, and fallback decisions.
