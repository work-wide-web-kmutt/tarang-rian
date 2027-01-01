import path from "node:path";

import { createBuilder, isSingleton } from "@content-collections/core";

const configPath = path.resolve(process.argv[2] ?? "content-collections.ts");
const builder = await createBuilder(configPath);

// Content Collections skips an invalid file and carries on, so collect every
// problem and fail the command.
const problems: string[] = [];

builder.on("collector:read-error", ({ error, filePath }) => {
  problems.push(`${filePath}\n- ${error.message}`);
});

builder.on("collector:parse-error", ({ error, filePath }) => {
  problems.push(`${filePath}\n- ${error.message}`);
});

builder.on("transformer:validation-error", ({ collection, error, file }) => {
  const filePath = isSingleton(collection)
    ? collection.filePath
    : path.join(collection.directory, file.path);

  problems.push(`${filePath}\n${error.message}`);
});

builder.on("transformer:error", ({ error }) => {
  problems.push(error.message);
});

builder.on("transformer:result-error", ({ error }) => {
  problems.push(error.message);
});

await builder.build();

if (problems.length > 0) {
  console.error(
    [
      "Some course files need fixing:",
      ...problems,
      "Counting starts at 0, so class,0 is the first class. See docs/add-a-course.md for the format.",
    ].join("\n\n")
  );
  process.exitCode = 1;
}
