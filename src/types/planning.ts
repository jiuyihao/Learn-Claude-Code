export type PlanStatus = "pending" | "in_progress" | "completed"

export interface PlanItem {
  id: string
  content: string
  status: PlanStatus
  activeForm?: string
}

export interface PlanningState {
  items: PlanItem[]
  roundsSinceUpdate: number
}
export interface RunResult {
  text: string
  messages: any[]
  usage: { promptTokens: number; completionTokens: number }
  stepCount: number
}