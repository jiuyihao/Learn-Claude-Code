import { webFetch } from "./web-fetch.ts"

type WebFetchParams = {
  url: string
}

async function executeWebFetch(args: unknown): Promise<string> {
  const params = args as WebFetchParams
  return webFetch(params)
}

export const TOOLS = {
  web_fetch: {
    name: "web_fetch",
    description: "抓取网页内容并转换为 Markdown 格式返回。适合查阅文档、README、API 参考等。",
    input_schema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "要抓取的完整 URL（包含 https://）",
        },
      },
      required: ["url"],
    },
    execute: executeWebFetch,
  },
}
