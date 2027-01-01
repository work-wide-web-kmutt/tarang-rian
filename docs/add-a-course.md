# Add a course

Students maintain the course list. You add or correct a course by opening a pull request with one small file, and you can do it all on github.com.

## 1. Copy the example

Copy [`example.md`](../apps/web/src/course/example.md) to a new file for your course:

```
apps/web/src/course/<year>/<semester>/<code>.md
```

For example, GEN101 in semester 2 of academic year 2026 is `apps/web/src/course/2026/2/gen101.md`. On github.com, open [`apps/web/src/course`](../apps/web/src/course), choose **Add file → Create new file**, and type `2026/2/gen101.md` as the name to create the folders too.

## 2. Fill it in

Keep the double quotes around every value.

| Field | What to write |
| --- | --- |
| `code` | Course code, such as `"GEN101"`. One file per course in each term. |
| `name` | Course name. |
| `year` | Academic year in CE, such as `"2026"` for 2569. It must match the folder. |
| `semester` | `"1"`, `"2"`, or `"S"` for summer. It must match the folder. |
| `tags` | Optional. Tags from [`tags.ts`](../apps/web/src/course/tags.ts), such as `["GenEd"]`. |
| `class` | One entry per group and day. A group that meets twice a week has two entries. |
| `day` | English day name, such as `"Monday"`. |
| `start`, `end` | 24-hour time, such as `"09:30"`. |
| `instructor` | One or more names, such as `["Name One", "Name Two"]`. |

Below the second `---`, write the course description in Markdown. Use official information only, and leave out anything you cannot confirm.

### Need a new tag?

Add one line to [`tags.ts`](../apps/web/src/course/tags.ts) in the same pull request.

## 3. Open a pull request

Title it like `feat(course): add GEN101 2026/2`. Replace the description with the [course template](../.github/PULL_REQUEST_TEMPLATE/course.md), or add `&template=course.md` to the end of the address of the new pull request page. Tell us where the information comes from so a reviewer can check it.

GitHub then checks the file. If the check fails, open its details: it names the file, what is wrong, and how to fix it.

To run the same check on your computer, follow [Getting Started](../README.md#getting-started), then:

```bash
bun run check
```
