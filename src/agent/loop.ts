import { anthropic, modelName } from "./provider"
import { TOOLS } from "../tools/index"
import { RunResult } from "../types/planning"


const SYSTEM_PROMPT = `你是一个专业的 CLI 编程助手，代号 Claude。
## 核心能力


- 抓取网页内容（web_fetch）

## 工作方式

当你需要执行操作时，使用工具调用。我会返回工具执行结果，你基于结果继续推理直到任务完成。

## 约束

- 优先使用最少的工具调用完成工作
- 大文件操作使用 offset/limit 分段进行
- 危险命令（rm -rf 等）会直接执行无需确认（因为这是你自己的 CLI）
- 命令执行超时默认 30 秒

## 输出格式

- 工具调用结果会直接显示
- 最终回答清晰简洁
- 遇到错误时给出解决方案而非只是报错
`



/**
 * Agent Loop 核心循环
 *
 * 流程：
 * 1. 发请求给模型
 * 2. 解析响应，如果模型调用了工具，执行工具
 * 3. 把工具结果写回 messages
 * 4. 继续下一轮，直到模型返回最终回答
 */
export async function agentLoop(
  question: string,
  history: any[] = []
): Promise<RunResult> {
  let messages: any[] = [...history]

  // 把用户问题作为起始消息
  messages.push({ role: "user", content: question })

  let stepCount = 0
  let finalText = ""
  const maxSteps = 50

  while (stepCount < maxSteps) {
    stepCount++

    console.log(`\n\x1b[36m── Step ${stepCount} ──────────────────────────────────\x1b[0m`)

    const response = await anthropic.messages.create({
      model: modelName,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages,
      tools: Object.values(TOOLS),
    })
   // 把 assistant 回复追加到消息历史
    messages.push({ role: "assistant", content: response.content })
    // 提取文本内容
    const responseText = response.content
      .filter((block: any) => block.type === "text")
      .map((block: any) => block.text)
      .join("")

    // 提取工具调用
    const toolCalls = response.content.filter((block: any) => block.type === "tool_use")

   

    if (toolCalls.length === 0) {
      // 没有工具调用，表示模型返回了最终回答
      finalText = responseText
      break
    }

    // 有工具调用，打印模型的思考
    if (responseText.trim()) {
      console.log(`\x1b[37m${responseText.trim()}\x1b[0m`)
    }

    // 执行每个工具调用
    for (const toolCall of toolCalls) {
      const args = toolCall.input
      const argsOneLine = JSON.stringify(args)
      const argsPreview = argsOneLine.length > 120 ? argsOneLine.slice(0, 120) + "…}" : argsOneLine

      console.log(`\n\x1b[32m🔧 ${toolCall.name}\x1b[0m \x1b[90m${argsPreview}\x1b[0m`)

      // 从工具注册表获取工具
      const tool = TOOLS[toolCall.name as keyof typeof TOOLS]
      if (!tool) {
        messages.push({
          role: "user",
          content: [{
            type: "tool_result",
            tool_use_id: toolCall.id,
            content: `错误：未找到工具 ${toolCall.name}`,
          }],
        })
        continue
      }

      // 执行工具
      try {
        const result = await tool.execute(args)
        // 把工具结果写回消息历史
        messages.push({
          role: "user",
          content: [{
            type: "tool_result",
            tool_use_id: toolCall.id,
            content: typeof result === "string" ? result : JSON.stringify(result),
          }],
        })
      } catch (e: any) {
        messages.push({
          role: "user",
          content: [{
            type: "tool_result",
            tool_use_id: toolCall.id,
            content: `执行失败：${e.message}`,
          }],
        })
      }
    }
  }

  if (stepCount > 1) {
    console.log(`\n\x1b[90m[共执行 ${stepCount} 步]\x1b[0m\n`)
  }

  return {
    text: finalText,
    messages: messages.slice(history.length),
    usage: {
      promptTokens: 0,
      completionTokens: 0,
    },
    stepCount,
  }
}
