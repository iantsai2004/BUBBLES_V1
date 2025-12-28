/**
 * MAP (Motivation-to-Action Pipeline) 引擎
 * 
 * 核心邏輯：
 * 1. 追蹤用戶對標籤的互動分值
 * 2. 當分值超過門檻時，觸發 ThresholdReached 事件
 * 3. 管理用戶狀態流轉：Curious -> Interested -> Action
 * 4. 實作平滑函數，避免頻繁操作造成 UI 卡頓
 */

import { useState, useCallback, useEffect, useRef } from 'react'
import type {
  InteractionType,
  SignalRecord,
  ThresholdEvent,
  UserState,
  Tag,
  MapEngineConfig,
} from '@/types'

const DEFAULT_CONFIG: MapEngineConfig = {
  threshold: 50,
  smoothingEnabled: true,
  smoothingFactor: 0.3,
}

/**
 * 平滑函數
 * 使用指數移動平均 (EMA) 來平滑分數變化
 * 確保用戶頻繁重複操作時，UI 有順滑的連鎖反應而非卡頓
 */
function smoothScore(
  currentScore: number,
  newScore: number,
  factor: number = 0.3
): number {
  return currentScore * (1 - factor) + newScore * factor
}

/**
 * MAP 引擎 Hook
 * 
 * @param config MAP 引擎配置
 * @returns MAP 引擎狀態與方法
 */
export function useMapEngine(config: MapEngineConfig = DEFAULT_CONFIG) {
  const [signals, setSignals] = useState<Map<string, SignalRecord>>(new Map())
  const [userState, setUserState] = useState<UserState>('curious')
  const [thresholdEvents, setThresholdEvents] = useState<ThresholdEvent[]>([])
  const smoothingQueueRef = useRef<Map<string, number>>(new Map())

  /**
   * 記錄用戶互動
   * 商用級：添加參數驗證和錯誤處理
   * 
   * @param tagId 標籤 ID
   * @param interactionType 互動類型 (blow/cut/poke)
   * @param tagName 標籤名稱（用於門檻事件）
   */
  const recordInteraction = useCallback(
    (
      tagId: string,
      interactionType: InteractionType,
      tagName: string
    ) => {
      // 參數驗證
      if (!tagId || !tagName) {
        console.warn('MAP引擎: 缺少必要的參數', { tagId, tagName })
        return
      }
      
      if (!['blow', 'cut', 'poke'].includes(interactionType)) {
        console.warn('MAP引擎: 無效的互動類型', interactionType)
        return
      }

      try {
        const scoreDelta =
          interactionType === 'blow'
            ? 5
            : interactionType === 'cut'
            ? -10
            : 2

        setSignals((prev) => {
          const current = prev.get(tagId)
          const now = Date.now()

          // 計算新分數
          let newScore = (current?.score || 0) + scoreDelta

          // 應用平滑函數（如果啟用）
          if (config.smoothingEnabled && current) {
            const queuedScore = smoothingQueueRef.current.get(tagId) || current.score
            newScore = smoothScore(
              queuedScore,
              newScore,
              config.smoothingFactor || 0.3
            )
            smoothingQueueRef.current.set(tagId, newScore)
          }

          // 建立新的訊號記錄
          const newRecord: SignalRecord = {
            tagId,
            score: newScore,
            interactions: [
              ...(current?.interactions || []),
              {
                type: interactionType,
                timestamp: now,
                score: scoreDelta,
              },
            ],
            lastInteractionAt: now,
          }

          const updated = new Map(prev)
          updated.set(tagId, newRecord)

          // 檢查是否觸發門檻（商用級：確保狀態轉換正確）
          const previousScore = current?.score || 0
          if (newScore >= config.threshold && previousScore < config.threshold) {
            const thresholdEvent: ThresholdEvent = {
              tagId,
              tagName,
              score: newScore,
              timestamp: now,
              partnerCount: Math.floor(Math.random() * 20) + 10, // 模擬夥伴數量
            }

            setThresholdEvents((prevEvents) => [...prevEvents, thresholdEvent])

            // 更新用戶狀態：Curious -> Interested（符合計畫書要求）
            if (userState === 'curious') {
              setUserState('interested')
            }
          }

          return updated
        })
      } catch (error) {
        console.error('MAP引擎: 記錄互動失敗', error, { tagId, interactionType, tagName })
      }
    },
    [config, userState]
  )

  /**
   * 取得標籤的當前分數
   */
  const getTagScore = useCallback((tagId: string): number => {
    return signals.get(tagId)?.score || 0
  }, [signals])

  /**
   * 取得所有訊號記錄
   */
  const getAllSignals = useCallback((): SignalRecord[] => {
    return Array.from(signals.values())
  }, [signals])

  /**
   * 清除門檻事件（用於模態框關閉後）
   */
  const clearThresholdEvent = useCallback((tagId: string) => {
    setThresholdEvents((prev) => prev.filter((e) => e.tagId !== tagId))
  }, [])

  /**
   * 將用戶狀態推進到 Action（進入社群/執行里程碑）
   * 商用級：確保狀態轉換符合計畫書要求（Interested -> Action）
   */
  const transitionToAction = useCallback(() => {
    setUserState((prevState) => {
      // 只有當狀態為 'interested' 時才能轉換為 'action'
      // 符合計畫書中的狀態流轉：Curious -> Interested -> Action
      if (prevState === 'interested') {
        return 'action'
      }
      // 如果已經是 action，保持不變
      if (prevState === 'action') {
        return prevState
      }
      // 如果還是 curious，先轉為 interested
      console.warn('MAP引擎: 狀態轉換不正確，當前狀態為', prevState)
      return 'interested'
    })
  }, [])

  /**
   * 重置所有訊號（用於測試或重置功能）
   */
  const resetSignals = useCallback(() => {
    setSignals(new Map())
    setThresholdEvents([])
    setUserState('curious')
    smoothingQueueRef.current.clear()
  }, [])

  // 定期清理平滑佇列（避免記憶體洩漏）
  useEffect(() => {
    const interval = setInterval(() => {
      smoothingQueueRef.current.clear()
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return {
    signals: getAllSignals(),
    userState,
    thresholdEvents,
    recordInteraction,
    getTagScore,
    clearThresholdEvent,
    transitionToAction,
    resetSignals,
  }
}
