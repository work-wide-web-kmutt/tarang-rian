import { toJpeg, toPng } from "html-to-image";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { exportAsImage, exportAsPdf } from "@/components/schedule/export/utils";

vi.mock(import("html-to-image"));

const EMPTY_IMAGE = "data:,";

describe("schedule image export", () => {
  beforeEach(() => {
    vi.stubGlobal("document", {
      querySelector: () => ({ scrollHeight: 574, scrollWidth: 1190 }),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it("returns the image the browser encoded", async () => {
    vi.mocked(toPng).mockResolvedValue("data:image/png;base64,AAAA");

    await expect(exportAsImage("target", "png")).resolves.toBe(
      "data:image/png;base64,AAAA"
    );
  });

  it("rejects an empty PNG", async () => {
    vi.mocked(toPng).mockResolvedValue(EMPTY_IMAGE);

    await expect(exportAsImage("target", "png")).rejects.toThrow("empty image");
  });

  it("rejects an empty JPG", async () => {
    vi.mocked(toJpeg).mockResolvedValue(EMPTY_IMAGE);

    await expect(exportAsImage("target", "jpg")).rejects.toThrow("empty image");
  });

  it("rejects a PDF built from an empty image", async () => {
    vi.mocked(toPng).mockResolvedValue(EMPTY_IMAGE);

    await expect(exportAsPdf("target")).rejects.toThrow("empty image");
  });
});
