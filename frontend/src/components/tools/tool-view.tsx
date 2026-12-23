"use client";
import { BvaTool } from "./bva-tool";
import { CurlTool } from "./curl-tool";
import { JsonTool } from "./json-tool";
import { JwtTool } from "./jwt-tool";
import { LocatorTool } from "./locator-tool";
import { PairwiseTool } from "./pairwise-tool";
import { RegexTool } from "./regex-tool";
import { TestDataTool } from "./testdata-tool";

const VIEWS: Record<string, () => React.ReactNode> = {
  "boundary-values": BvaTool, pairwise: PairwiseTool, "locator-tester": LocatorTool, "curl-converter": CurlTool,
  json: JsonTool, jwt: JwtTool, regex: RegexTool, "test-data": TestDataTool,
};

export function ToolView({ slug }: { slug: string }) {
  const View = VIEWS[slug];
  return View ? <View /> : null;
}
