'use client'

import React, { useRef, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { Card } from '@/components/ui/card'
import { Loader2, Maximize2, Minimize2, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Import ForceGraph2D dynamicly to avoid SSR issues
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-[500px] bg-muted/20 rounded-xl border border-dashed border-border">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  ),
})

interface NetworkData {
  nodes: Array<{ id: string; name: string; val: number }>
  links: Array<{ source: string; target: string; value: number }>
}

export function NetworkGraph({ 
  data, 
  title = "Network Analysis Graph" 
}: { 
  data: NetworkData | null, 
  title?: string 
}) {
  const fgRef = useRef<any>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [windowWidth, setWindowWidth] = useState(0)

  useEffect(() => {
    setWindowWidth(window.innerWidth)
    const handleResize = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const { nodes, links } = React.useMemo(() => {
    const rawNodes = data?.nodes || []
    const rawLinks = data?.links || (data as any)?.edges || []
    
    return {
      nodes: rawNodes.map((n: any) => ({ ...n })), // Clone to allow mutation
      links: rawLinks.map((l: any) => ({
        source: typeof l.source === 'object' ? l.source.id : l.source,
        target: typeof l.target === 'object' ? l.target.id : l.target,
        value: l.value || l.weight || 1
      }))
    }
  }, [data])

  if (!data || !Array.isArray(nodes) || nodes.length === 0 || !Array.isArray(links)) {
    return (
      <Card className="p-12 text-center border-dashed border-2 border-border bg-muted/10 flex flex-col items-center justify-center min-h-[400px]">
        <Users className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
        <h3 className="text-lg font-semibold text-foreground opacity-60">No Network Data Available</h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-sm">
          Upload forensic data (CDR/Tower Dumps) to visualize caller relationships and network patterns.
        </p>
      </Card>
    )
  }

  return (
    <Card className={`relative overflow-hidden border border-border flex flex-col ${fullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-[600px] rounded-xl'}`}>
      <div className="p-4 border-b border-border bg-card/50 backdrop-blur-md flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Users className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">{title}</h3>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFullscreen(!fullscreen)}
            className="hover:bg-muted/50"
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <div className="flex-1 bg-black/5 dark:bg-black/40">
        <ForceGraph2D
          ref={fgRef}
          graphData={{ nodes, links }}
          nodeLabel={(node: any) => `
            <div style="background: rgba(0,0,0,0.8); border: 1px solid rgba(255,255,255,0.1); padding: 12px; border-radius: 8px; font-family: sans-serif; font-size: 12px; color: white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5);">
              <div style="font-weight: bold; font-family: monospace; font-size: 14px; margin-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px; color: #fff;">
                Number: ${node.id || node.name}
              </div>
              <div style="display: flex; justify-content: space-between; gap: 16px; margin-bottom: 4px;">
                <span style="color: #9ca3af;">Connections:</span> 
                <span style="font-weight: bold; color: #60a5fa;">${node.degree || 0}</span>
              </div>
              <div style="display: flex; justify-content: space-between; gap: 16px;">
                <span style="color: #9ca3af;">Centrality:</span> 
                <span style="font-weight: bold; color: #f97316;">${(node.centrality || 0).toFixed(4)}</span>
              </div>
            </div>
          `}
          nodeColor={(node: any) => (node.centrality > 0.1 ? '#f97316' : '#3b82f6')}
          linkColor={() => '#94a3b8'}
          linkWidth={(link: any) => Math.sqrt(link.value || 1)}
          linkDirectionalParticles={2}
          linkDirectionalParticleSpeed={0.005}
          nodeRelSize={4}
          nodeCanvasObjectMode={() => 'after'}
          nodeCanvasObject={(node: any, ctx, globalScale) => {
            if ((node.centrality || 0) > 0.1 && node.x !== undefined && node.y !== undefined) {
              const label = String(node.name || node.id);
              const fontSize = 12/globalScale;
              ctx.font = `bold ${fontSize}px Sans-Serif`;
              const textWidth = ctx.measureText(label).width;
              const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2); // some padding

              ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
              ctx.fillRect(node.x - bckgDimensions[0] / 2, node.y + 6 - bckgDimensions[1] / 2, bckgDimensions[0], bckgDimensions[1]);

              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillStyle = '#f97316';
              ctx.fillText(label, node.x, node.y + 6);
            }
          }}
          width={fullscreen ? windowWidth : undefined}
          height={fullscreen ? undefined : 600 - 65} // Subtract header height
          onNodeClick={(node: any) => {
            if (fgRef.current) {
              fgRef.current.centerAt(node.x, node.y, 1000)
              fgRef.current.zoom(8, 1000)
            }
          }}
        />
      </div>
      
      {!fullscreen && (
        <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-sm border border-border p-3 rounded-lg text-[10px] text-muted-foreground z-10">
          <p>• Nodes represent individual phone numbers</p>
          <p>• Links represent call frequency/duration</p>
          <p>• Click a node to focus and zoom</p>
        </div>
      )}
    </Card>
  )
}
