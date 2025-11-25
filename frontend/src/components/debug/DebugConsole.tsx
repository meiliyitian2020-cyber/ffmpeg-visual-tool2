import React, { useEffect, useState } from 'react'
import { useTimelineStore } from '@/store/timelineStore'
import { useDebugStore } from '@/store/debugStore'
import { Combiner } from '@/utils/Combiner'
import { FFmpegBuilder, RenderPlan } from '@/utils/FFmpegBuilder'
import { ExportPlanner, ProjectExportConfig } from '@/utils/ExportPlanner'
import { ExportProgressDialog } from '@/components/export/ExportProgressDialog'
import './DebugConsole.css'

export const DebugConsole: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false)
    const tracks = useTimelineStore((state) => state.tracks)
    const logs = useDebugStore((state) => state.logs)
    const addLog = useDebugStore((state) => state.addLog)
    const clearLogs = useDebugStore((state) => state.clearLogs)

    // Export Dialog State
    const [exportDialogOpen, setExportDialogOpen] = useState(false)
    const [exportStatus, setExportStatus] = useState<'preparing' | 'generating' | 'completed' | 'error'>('preparing')
    const [exportProgress, setExportProgress] = useState({ current: 0, total: 0 })
    const [exportFilename, setExportFilename] = useState<string>()
    const [exportPlanData, setExportPlanData] = useState<any>(null)

    // 监听全局点击
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement
            addLog('Global Click', {
                tagName: target.tagName,
                className: target.className,
                id: target.id,
                text: target.innerText?.slice(0, 20),
            })
        }
        window.addEventListener('click', handleClick, true) // Capture phase
        return () => window.removeEventListener('click', handleClick, true)
    }, [addLog])

    const handleClearLogs = () => {
        clearLogs()
    }

    const handleTestCombiner = () => {
        const modules = useTimelineStore.getState().modules
        const combiner = new Combiner(123) // Fixed seed for testing

        addLog('Combiner Test', { message: 'Starting Combiner Test...' })

        // Prepare input
        const input = modules.map(m => ({
            id: m.id,
            assets: m.assets || [],
            select_mode: m.select_mode || 'random'
        }))

        addLog('Combiner Input', input)

        // Test 1: Generate All (Warning: small scale only)
        if (input.every(m => m.assets.length > 0)) {
            const all = combiner.generateAllCombinations(input)
            addLog('Combiner Result (All)', { count: all.length, sample: all.slice(0, 3) })
        } else {
            addLog('Combiner Result (All)', { message: 'Skipped (Empty pools detected)' })
        }

        // Test 2: Generate Limit
        const limit = 5
        const plan = combiner.generatePlanWithLimit(input, limit)
        addLog('Combiner Result (Limit 5)', { count: plan.length, plan })
    }

    const handleTestBuilder = () => {
        const modules = useTimelineStore.getState().modules

        addLog('FFmpeg Builder Test', { message: 'Starting FFmpeg Builder Test...' })

        // Create a simple render plan from current timeline
        const renderPlan: RenderPlan = {
            items: modules.map((m, index) => ({
                moduleId: m.id,
                trackId: m.trackId,
                type: m.type,
                asset: m.assets && m.assets.length > 0 ? m.assets[0] : `placeholder_${m.type}.mp4`,
                start: index * 5, // Simple sequential layout, 5s each
                duration: m.properties.timelineDuration,
                position: m.properties.position,
                scale: m.properties.scale,
                rotation: m.properties.rotation,
                opacity: m.properties.opacity,
                fadeIn: m.properties.fadeIn,
                fadeOut: m.properties.fadeOut,
                mask: m.properties.mask,
                isMuted: false
            })),
            outputWidth: 1920,
            outputHeight: 1080,
            fps: 30,
            outputPath: 'output.mp4'
        }

        addLog('Render Plan', renderPlan)

        const builder = new FFmpegBuilder(renderPlan)
        const command = builder.build()
        const json = builder.buildJSON()

        addLog('FFmpeg Command', { command })
        addLog('FFmpeg JSON', json)
    }

    const handleTestExport = async () => {
        const modules = useTimelineStore.getState().modules
        addLog('Export Test', { message: 'Starting Export Planner Test...' })

        // First preview to get the actual combination count
        const tempPlanner = new ExportPlanner({
            projectName: '测试项目',
            outputDirectory: 'C:/output/videos',
            outputWidth: 1920,
            outputHeight: 1080,
            fps: 30,
            outputFilePattern: 'output_{index:03d}.mp4',
            maxCombinations: 1000000 // 临时设置一个大值用于预览
        })

        const preview = tempPlanner.previewCombinationCount(modules)
        addLog('Preview', preview)

        // Create the actual config with the real combination count
        const config: ProjectExportConfig = {
            projectName: '测试项目',
            outputDirectory: 'C:/output/videos',
            outputWidth: 1920,
            outputHeight: 1080,
            fps: 30,
            outputFilePattern: 'output_{index:03d}.mp4',
            maxCombinations: preview.total // 使用实际的组合数量
        }

        const planner = new ExportPlanner(config)

        try {

            setExportDialogOpen(true)
            setExportStatus('generating')
            setExportProgress({ current: 0, total: preview.total })

            const plan = await planner.generateExecutionPlan(modules, (current, total) => {
                setExportProgress({ current, total })
            })

            addLog('Plan Generated', { totalItems: plan.totalItems })
            setExportPlanData(plan)
            setExportStatus('completed')
        } catch (error: any) {
            addLog('Error', { error: error.message })
            setExportStatus('error')
        }
    }

    const handleDownloadJSON = () => {
        if (!exportPlanData) return
        const planner = new ExportPlanner({} as any)
        const json = planner.exportPlanToJSON(exportPlanData)
        const blob = new Blob([json], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `plan_${Date.now()}.json`
        a.click()
        URL.revokeObjectURL(url)
    }

    if (!isOpen) {
        return (
            <button
                style={{
                    position: 'fixed',
                    bottom: 10,
                    right: 10,
                    zIndex: 9999,
                    padding: '5px 10px',
                    background: '#333',
                    color: '#fff',
                    border: '1px solid #555',
                    borderRadius: 4,
                    cursor: 'pointer',
                }}
                onClick={() => setIsOpen(true)}
            >
                Open Debug Console
            </button>
        )
    }

    return (
        <div
            className={`debug-console ${isOpen ? 'open' : 'closed'}`}
            style={{
                position: 'fixed',
                bottom: 0,
                right: 0,
                width: '400px',
                height: '50vh',
                background: 'rgba(0, 0, 0, 0.9)',
                color: '#0f0',
                fontFamily: 'monospace',
                fontSize: '12px',
                zIndex: 9999,
                display: 'flex',
                flexDirection: 'column',
                borderTop: '2px solid #333',
                borderLeft: '2px solid #333',
            }}
        >
            <div
                style={{
                    padding: '5px 10px',
                    background: '#222',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid #444',
                }}
            >
                <strong>Debug Console</strong>
                <div className="debug-actions">
                    <button onClick={handleTestCombiner} style={{ marginRight: 8, cursor: 'pointer' }}>Test Combiner</button>
                    <button onClick={handleTestBuilder} style={{ marginRight: 8, cursor: 'pointer' }}>Test Builder</button>
                    <button onClick={handleTestExport} style={{ marginRight: 8, cursor: 'pointer' }}>Test Export</button>
                    <button onClick={handleClearLogs} style={{ marginRight: 8, cursor: 'pointer' }}>Clear</button>
                    <button onClick={() => setIsOpen(false)} style={{ cursor: 'pointer' }}>Close</button>
                </div>
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: 10 }}>
                <div style={{ marginBottom: 20 }}>
                    <h4 style={{ margin: '0 0 5px 0', color: '#fff' }}>Current Tracks ({tracks.length})</h4>
                    <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #333', padding: 5 }}>
                        {tracks
                            .sort((a, b) => a.order - b.order)
                            .map((t) => (
                                <div key={t.id} style={{ marginBottom: 2, padding: 2, borderBottom: '1px dashed #333' }}>
                                    [{t.order}] {t.type.toUpperCase()} - {t.id}
                                </div>
                            ))}
                    </div>
                </div>

                <div>
                    <h4 style={{ margin: '0 0 5px 0', color: '#fff' }}>Logs</h4>
                    {logs.map((log) => (
                        <div key={log.id} style={{ marginBottom: 4, borderBottom: '1px solid #222', paddingBottom: 2 }}>
                            <span style={{ color: '#666', marginRight: 5 }}>
                                {new Date(log.timestamp).toLocaleTimeString().split(' ')[0]}.
                                {new Date(log.timestamp).getMilliseconds().toString().padStart(3, '0')}
                            </span>
                            <span style={{
                                color: log.type === 'error' ? '#f55' : log.type === 'warn' ? '#fa0' : log.type === 'action' ? '#5af' : '#0f0',
                                fontWeight: 'bold',
                                marginRight: 5
                            }}>
                                [{log.type.toUpperCase()}]
                            </span>
                            {log.message}
                            {log.data && (
                                <pre style={{ margin: '2px 0 0 15px', color: '#aaa', fontSize: '10px' }}>
                                    {JSON.stringify(log.data, null, 2)}
                                </pre>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Export Progress Dialog */}
            <ExportProgressDialog
                isOpen={exportDialogOpen}
                onClose={() => setExportDialogOpen(false)}
                totalItems={exportProgress.total}
                currentIndex={exportProgress.current}
                currentFilename={exportFilename}
                status={exportStatus}
                onDownloadJSON={handleDownloadJSON}
                onViewDetails={() => exportPlanData && addLog('Plan Details', exportPlanData)}
                outputDirectory={exportPlanData?.outputDirectory}
            />
        </div>
    )
}
