// Export Planner - 批量导出计划生成器
// 串联 Combiner 和 FFmpegBuilder，生成执行计划

import { Combiner } from './Combiner'
import { FFmpegBuilder, RenderPlan, RenderItem } from './FFmpegBuilder'
import type { Module } from '@/types/timeline'

// 执行计划项
export interface ExecutionPlanItem {
    index: number
    total: number
    combinationId: string
    moduleAssetsMap: { [moduleId: string]: string }
    ffmpegCommand: string
    outputFilename: string
    outputPath: string
    metadata?: {
        duration: number
        resolution: string
    }
}

// 完整执行计划
export interface ExecutionPlan {
    projectName: string
    outputDirectory: string
    totalItems: number
    items: ExecutionPlanItem[]
    createdAt: string
    version: string
}

// 导出配置
export interface ProjectExportConfig {
    projectName: string
    outputDirectory: string
    outputWidth: number
    outputHeight: number
    fps: number
    outputFilePattern: string
    maxCombinations?: number
    batchSize?: number
}

// 组合预览结果
export interface CombinationPreview {
    total: number
    breakdown: { moduleId: string; name: string; assetCount: number }[]
    warning?: string
}

export class ExportPlanner {
    private config: ProjectExportConfig

    constructor(config: ProjectExportConfig) {
        this.config = config
    }

    /**
     * 预览组合数量（不生成计划）
     */
    previewCombinationCount(modules: Module[]): CombinationPreview {
        // 过滤掉 placeholder 模块
        const validModules = modules.filter(m => m.type !== 'placeholder')

        // 验证模块
        const validation = this.validateModules(validModules)
        if (!validation.valid) {
            throw new Error(validation.error)
        }

        // 计算总数（笛卡尔积）
        let total = 1
        const breakdown = validModules.map(m => {
            const count = m.assets?.length || 0
            total *= count
            return {
                moduleId: m.id,
                name: m.type,
                assetCount: count
            }
        })

        // 生成警告
        let warning: string | undefined
        if (total > 10000) {
            warning = `组合数量过大 (${total})，建议限制素材数量或使用批量生成`
        } else if (total > 1000) {
            warning = `组合数量较多 (${total})，生成可能需要一些时间`
        }

        return { total, breakdown, warning }
    }

    /**
     * 生成完整的执行计划
     */
    async generateExecutionPlan(
        modules: Module[],
        onProgress?: (current: number, total: number) => void
    ): Promise<ExecutionPlan> {
        // 过滤掉 placeholder 模块
        const validModules = modules.filter(m => m.type !== 'placeholder')

        // 验证
        const validation = this.validateModules(validModules)
        if (!validation.valid) {
            throw new Error(validation.error)
        }

        // 使用 Combiner 生成组合
        const combiner = new Combiner()
        const maxCombinations = this.config.maxCombinations || 1000

        const combinationsResult = combiner.generatePlanWithLimit(
            validModules.map(m => ({
                id: m.id,
                assets: m.assets || [],
                select_mode: m.select_mode || 'sequential'
            })),
            maxCombinations
        )

        const combinations = combinationsResult // 直接使用返回值，不需要 .plan
        const totalItems = combinations.length
        const items: ExecutionPlanItem[] = []

        // 为每个组合生成 FFmpeg 命令
        for (let i = 0; i < combinations.length; i++) {
            const combo = combinations[i]

            // 构建 RenderPlan (使用 validModules)
            const renderPlan = this.buildRenderPlan(validModules, combo, i)

            // 生成 FFmpeg 命令
            const builder = new FFmpegBuilder(renderPlan)
            const command = builder.build()

            // 生成输出文件名
            const filename = this.formatFilename(i, totalItems)

            // 构建模块素材映射
            const moduleAssetsMap: { [key: string]: string } = {}
            combo.forEach(c => {
                moduleAssetsMap[c.moduleId] = c.asset
            })

            items.push({
                index: i,
                total: totalItems,
                combinationId: this.generateCombinationId(combo),
                moduleAssetsMap,
                ffmpegCommand: command,
                outputFilename: filename,
                outputPath: `${this.config.outputDirectory}/${filename}`,
                metadata: {
                    duration: this.calculateTotalDuration(validModules),
                    resolution: `${this.config.outputWidth}x${this.config.outputHeight}`
                }
            })

            // 进度回调
            if (onProgress) {
                onProgress(i + 1, totalItems)
            }

            // 模拟异步（避免阻塞 UI）
            if (i % 10 === 0) {
                await new Promise(resolve => setTimeout(resolve, 0))
            }
        }

        return {
            projectName: this.config.projectName,
            outputDirectory: this.config.outputDirectory,
            totalItems,
            items,
            createdAt: new Date().toISOString(),
            version: '1.0'
        }
    }

    /**
     * 导出计划为 JSON
     */
    exportPlanToJSON(plan: ExecutionPlan): string {
        return JSON.stringify(plan, null, 2)
    }

    /**
     * 从 JSON 导入计划
     */
    static importPlanFromJSON(json: string): ExecutionPlan {
        return JSON.parse(json)
    }

    // ============ 私有方法 ============

    private validateModules(modules: Module[]): { valid: boolean; error?: string } {
        if (modules.length === 0) {
            return { valid: false, error: '没有模块' }
        }

        for (const m of modules) {
            if (!m.assets || m.assets.length === 0) {
                return { valid: false, error: `模块 \"${m.type}\" 没有素材` }
            }
        }

        return { valid: true }
    }

    private buildRenderPlan(
        modules: Module[],
        combination: Array<{ moduleId: string; asset: string }>,
        planIndex: number
    ): RenderPlan {
        // 按照时间轴顺序排列模块（简化：使用索引 * 固定时长）
        const items: RenderItem[] = modules.map((m, index) => {
            const assetForModule = combination.find(c => c.moduleId === m.id)

            // 计算实际时长
            let actualDuration = m.properties.timelineDuration

            // 如果模块设置了对齐，需要计算对齐模块的实际总时长
            if (m.properties.alignment) {
                const { targetModuleIds } = m.properties.alignment

                // 找到被对齐的所有模块
                const targetModules = modules.filter(tm => targetModuleIds.includes(tm.id))

                // 计算每个目标模块的实际时长（考虑其素材）
                actualDuration = 0
                targetModules.forEach(tm => {
                    const targetAsset = combination.find(c => c.moduleId === tm.id)
                    // 如果目标模块也有素材，使用其 timelineDuration
                    // 这里假设素材时长等于模块的 timelineDuration
                    // 实际应该从素材元数据中读取，但目前简化处理
                    actualDuration += tm.properties.timelineDuration
                })
            }

            return {
                moduleId: m.id,
                trackId: m.trackId,
                type: m.type as 'video' | 'image' | 'audio' | 'text', // placeholder 已被过滤
                asset: assetForModule?.asset || 'placeholder',
                start: index * 5, // 简化：每个模块 5 秒间隔
                duration: actualDuration,
                position: m.properties.position,
                scale: m.properties.scale,
                rotation: m.properties.rotation,
                opacity: m.properties.opacity,
                fadeIn: m.properties.fadeIn,
                fadeOut: m.properties.fadeOut,
                mask: m.properties.mask,
                isMuted: false,
                volume: m.properties.volume, // 添加音量参数
                alignment: m.properties.alignment // 添加对齐信息
            }
        })

        return {
            items,
            outputWidth: this.config.outputWidth,
            outputHeight: this.config.outputHeight,
            fps: this.config.fps,
            outputPath: this.formatFilename(planIndex, 0)
        }
    }

    private formatFilename(index: number, total: number): string {
        // 格式化文件名，支持占位符
        const pattern = this.config.outputFilePattern
        const paddedIndex = String(index + 1).padStart(3, '0')

        return pattern
            .replace('{index:03d}', paddedIndex)
            .replace('{index}', String(index + 1))
            .replace('{total}', String(total))
    }

    private generateCombinationId(combination: Array<{ moduleId: string; asset: string }>): string {
        // 生成组合的唯一 ID（简化版）
        const hash = combination
            .map(c => `${c.moduleId}:${c.asset}`)
            .join('|')

        // 简单哈希
        let h = 0
        for (let i = 0; i < hash.length; i++) {
            h = ((h << 5) - h) + hash.charCodeAt(i)
            h = h & h
        }

        return Math.abs(h).toString(16).substring(0, 8)
    }

    private calculateTotalDuration(modules: Module[]): number {
        // 简化：所有模块串行播放
        return modules.reduce((sum, m) => sum + m.properties.timelineDuration, 0)
    }
}
