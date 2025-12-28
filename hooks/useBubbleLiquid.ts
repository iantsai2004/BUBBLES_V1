/**
 * useBubbleLiquid - 泡泡液管理 Hook
 * 
 * 功能：
 * 1. 追蹤泡泡液消耗
 * 2. 每次 Blow 互動消耗泡泡液
 * 3. 顯示當前泡泡液量
 * 4. 泡泡液不足時提示
 */

import { useState, useCallback, useEffect } from 'react'
import type { BubbleLiquid } from '@/types'

const INITIAL_LIQUID: BubbleLiquid = {
  current: 80, // 初始 80mL
  max: 100, // 最大 100mL
  lastRefill: Date.now(),
}

// 每次 Blow 消耗的泡泡液量
const BLOW_COST = 10 // mL

export function useBubbleLiquid() {
  const [bubbleLiquid, setBubbleLiquid] = useState<BubbleLiquid>(INITIAL_LIQUID)

  /**
   * 消耗泡泡液（Blow 互動時）
   * 商用級：添加錯誤處理和狀態驗證
   */
  const consumeLiquid = useCallback((amount: number = BLOW_COST): boolean => {
    if (amount <= 0) {
      console.warn('消耗量必須大於0')
      return false
    }
    
    let success = false
    setBubbleLiquid((prev) => {
      if (prev.current >= amount) {
        success = true
        const newAmount = Math.max(0, prev.current - amount)
        return {
          ...prev,
          current: newAmount,
        }
      }
      return prev
    })
    return success
  }, [])

  /**
   * 補充泡泡液（完成里程碑時獲得獎勵）
   * 商用級：添加參數驗證和日誌記錄
   */
  const refillLiquid = useCallback((amount: number) => {
    if (amount <= 0) {
      console.warn('補充量必須大於0')
      return
    }
    
    setBubbleLiquid((prev) => {
      const newAmount = Math.min(prev.max, prev.current + amount)
      const actualRefill = newAmount - prev.current
      
      if (actualRefill > 0) {
        // 記錄補充事件（商用級：可用於分析）
        console.log(`泡泡液補充: +${actualRefill}mL (${prev.current}mL -> ${newAmount}mL)`)
      }
      
      return {
        ...prev,
        current: newAmount,
        lastRefill: Date.now(),
      }
    })
  }, [])

  /**
   * 檢查是否有足夠的泡泡液
   * 商用級：添加參數驗證
   */
  const hasEnoughLiquid = useCallback((amount: number = BLOW_COST): boolean => {
    if (amount <= 0) {
      return true
    }
    return bubbleLiquid.current >= amount
  }, [bubbleLiquid.current])

  /**
   * 重置泡泡液（用於測試）
   */
  const resetLiquid = useCallback(() => {
    setBubbleLiquid(INITIAL_LIQUID)
  }, [])

  return {
    bubbleLiquid,
    consumeLiquid,
    refillLiquid,
    hasEnoughLiquid,
    resetLiquid,
  }
}
