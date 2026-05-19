'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ForceGraph2D } from 'react-force-graph'
import { EmptyState } from '@/components/ui/EmptyState'
import type { GraphData } from '@/types'

interface VaultGraphProps {
  data: GraphData
  vaultId: string
}

interface GraphNode {
  id: string
  name: string
  color: string
}

export function VaultGraph({ data, vaultId }: VaultGraphProps) {
  const router = useRouter()

  const handleNodeClick = useCallback((node: GraphNode) => {
    router.push(`/vault/${vaultId}/entries/${node.id}`)
  }, [router, vaultId])

  if (data.links.length === 0 && data.nodes.length <= 1) {
    return (
      <EmptyState
        icon="🕸"
        heading="No connections yet"
        description="Link entries together to see the relationship graph."
      />
    )
  }

  const graphData = {
    nodes: data.nodes.map(n => ({ id: n.id, name: n.name, color: n.color })),
    links: data.links.map(l => ({ source: l.source, target: l.target })),
  }

  return (
    <div className="w-full rounded-xl overflow-hidden border border-gray-200 bg-white">
      <ForceGraph2D
        graphData={graphData}
        nodeLabel="name"
        nodeColor={(n: GraphNode) => n.color}
        nodeRelSize={6}
        linkColor={() => '#e2e8f0'}
        onNodeClick={handleNodeClick}
        width={typeof window !== 'undefined' ? Math.min(window.innerWidth - 80, 900) : 800}
        height={500}
      />
    </div>
  )
}
