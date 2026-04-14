import * as readline from "node:readline"
import { agentLoop } from "./agent/loop"



// 创建交互式 readline 接口
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, resolve)
  })
}

// 消息历史（用于多轮对话）
const history: any[] = []

async function main() {
  console.log("\x1b[33m┌─────────────────────────────────────────┐\x1b[0m")
  console.log("\x1b[33m│         Claude Agent CLI                 │\x1b[0m")
  console.log("\x1b[33m│  输入任务，我会帮你完成                 │\x1b[0m")
  console.log("\x1b[33m│  /exit - 退出  /reset - 清空历史        │\x1b[0m")
  console.log("\x1b[33m└─────────────────────────────────────────┘\x1b[0m")
  console.log()

  while (true) {
    const input = await question("\x1b[36m❯\x1b[0m ")

    const trimmed = input.trim()

    if (!trimmed) continue

    // 处理内置命令
    if (trimmed === "/exit") {
      console.log("再见！")
      rl.close()
      process.exit(0)
    }



    if (trimmed === "/help") {
      console.log(`
\x1b[1m可用命令：\x1b[0m
  /exit   - 退出程序
  /reset  - 清空对话历史，开始新对话
  /help   - 显示帮助信息

\x1b[1m可用工具：\x1b[0m
  read_file  - 读取文件（支持 offset/limit 分段）
  write_file - 写入文件（自动创建父目录）
  edit_file  - 局部替换（old_string 必须唯一）
  bash       - 执行 Shell 命令
  echo       - 测试用回显工具
  todo       - 任务规划工具（show/update/complete）
`)
      continue
    }

    try {
      const result = await agentLoop(trimmed, history)

      // 把本次对话的消息追加到历史
      history.push(...result.messages)

      // 打印最终回答
      if (result.text) {
        console.log(`\n\x1b[1m${result.text}\x1b[0m`)
      }
      console.log()
    } catch (e: any) {
      console.error(`\n\x1b[31m错误：${e.message}\x1b[0m\n`)
    }
  }
}

main()
