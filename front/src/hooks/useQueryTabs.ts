import { useState } from 'react'
import type { QueryParameter, QueryTab } from '../types'

const createTab = (index: number): QueryTab => ({
  id: `tab-${Date.now()}-${index}`,
  title: `Requête ${index}`,
  source: 'Oracle',
  environment: 'Production',
  sql: '',
  viewMode: 'visualisation',
  rowLimit: '1000',
  parameters: [],
})

const INITIAL_TABS: QueryTab[] = [createTab(1)]

export function useQueryTabs() {
  const [tabs, setTabs] = useState<QueryTab[]>(INITIAL_TABS)
  const [activeTabId, setActiveTabId] = useState<string>(INITIAL_TABS[0].id)

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0]

  const addTab = () => {
    const newTab = createTab(tabs.length + 1)
    setTabs((prev) => [...prev, newTab])
    setActiveTabId(newTab.id)
  }

  const closeTab = (id: string) => {
    if (tabs.length === 1) return
    const filtered = tabs.filter((t) => t.id !== id)
    setTabs(filtered)
    if (activeTabId === id) {
      setActiveTabId(filtered[filtered.length - 1].id)
    }
  }

  const updateActiveTab = (patch: Partial<QueryTab>) => {
    setTabs((prev) =>
      prev.map((tab) => (tab.id === activeTab.id ? { ...tab, ...patch } : tab)),
    )
  }

  const addParameter = (param: QueryParameter) => {
    updateActiveTab({ parameters: [...activeTab.parameters, param] })
  }

  const updateParameter = (id: string, patch: Partial<QueryParameter>) => {
    updateActiveTab({
      parameters: activeTab.parameters.map((p) =>
        p.id === id ? { ...p, ...patch } : p,
      ),
    })
  }

  const deleteParameter = (id: string) => {
    updateActiveTab({
      parameters: activeTab.parameters.filter((p) => p.id !== id),
    })
  }

  const clearParameters = () => {
    updateActiveTab({ parameters: [] })
  }

  return {
    tabs,
    activeTab,
    setActiveTabId,
    addTab,
    closeTab,
    updateActiveTab,
    addParameter,
    updateParameter,
    deleteParameter,
    clearParameters,
  }
}
