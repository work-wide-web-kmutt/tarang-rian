# Add a course

Students maintain the course list. You add or correct a course by opening a pull request with one small file, and you can do it all on github.com.

## 1. Copy the example

Copy [`example.md`](../apps/web/src/course/example.md) to a new file for your course:

```
apps/web/src/course/<year>/<semester>/<code>.md
```

For example, GEN101 in semester 2 of academic year 2026 is `apps/web/src/course/2026/2/gen101.md`. On github.com, open [`apps/web/src/course`](../apps/web/src/course), choose **Add file → Create new file**, and type `2026/2/gen101.md` as the name to create the folders too.

Some codes cover several courses in one term, such as special topics. Give each one its own file with the same `code` and its own `name`, and add a short name to the file: `cpe494-ai-engineering.md`.

## 2. Fill it in

Keep the double quotes around every value.

| Field | What to write |
| --- | --- |
| `code` | Course code, such as `"GEN101"`. |
| `name` | Course name. Each course has one file per term, and its code and name together must be unique in that term. |
| `year` | Academic year in CE, such as `"2026"` for 2569. It must match the folder. |
| `semester` | `"1"`, `"2"`, or `"S"` for summer. It must match the folder. |
| `tags` | Optional. Tags from [`tags.ts`](../apps/web/src/course/tags.ts), such as `["GenEd"]`. |
| `class` | One entry per group and day. A group that meets twice a week has two entries. |
| `day` | English day name, such as `"Monday"`. |
| `start`, `end` | 24-hour time, such as `"09:30"`. |
| `instructor` | One or more names, such as `["Name One", "Name Two"]`. Write each person the same way in every course: English title and full name, such as `"Asst. Prof. Dr. Santitham Prom-on"`, as listed on the [department staff page](https://www.cpe.kmutt.ac.th/en/about-us/staff/) or another official KMUTT page. |

Below the second `---`, write the course description in Markdown. Use official information only, and leave out anything you cannot confirm.

### Need a new tag?

Add one line to [`tags.ts`](../apps/web/src/course/tags.ts) in the same pull request.

## 3. Open a pull request

Title it like `feat(course): add GEN101 2026/2`. In the description, say where the information comes from, so a reviewer can check it: link the official page or document, or name the source, such as NewACIS, and the date you saw it. Leave out any personal student information.

GitHub then checks the file. If the check fails, open its details: it names the file, what is wrong, and how to fix it.

To run the same check on your computer, follow [Getting Started](../README.md#getting-started), then:

```bash
bun run check
```
