import Anthropic from "@anthropic-ai/sdk"

if (!process.env.QINIU_API_KEY) {
  throw new Error("缺少环境变量 QINIU_API_KEY，请参考 .env.example 配置")
}

if (!process.env.BASE_URL) {
  throw new Error("缺少环境变量 BASE_URL，请参考 .env.example 配置")
}

export const anthropic = new Anthropic({
  apiKey: process.env.QINIU_API_KEY,
  baseURL: process.env.BASE_URL,
})

export const modelName = process.env.QINIU_MODEL ?? "MiniMax-M2.7"
