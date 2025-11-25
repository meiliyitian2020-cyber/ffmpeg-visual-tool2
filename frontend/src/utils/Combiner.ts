export type SelectMode = 'random' | 'sequential'

export interface ModuleInput {
    id: string
    assets: string[]
    select_mode: SelectMode
}

export interface AssetSelection {
    moduleId: string
    asset: string
}

export type Combination = AssetSelection[]

export class Combiner {
    private seed?: number

    constructor(seed?: number) {
        this.seed = seed
    }

    // 简单的伪随机数生成器 (为了确定性)
    private random(min: number, max: number): number {
        if (this.seed === undefined) return Math.floor(Math.random() * (max - min)) + min
        const x = Math.sin(this.seed++) * 10000
        return Math.floor((x - Math.floor(x)) * (max - min)) + min
    }

    /**
     * 生成所有可能的组合 (仅当所有模块为 sequential 时推荐使用，或用于小规模 random)
     */
    generateAllCombinations(modules: ModuleInput[]): Combination[] {
        const result: Combination[] = []

        function backtrack(index: number, current: Combination) {
            if (index === modules.length) {
                result.push([...current])
                return
            }

            const module = modules[index]
            // 如果模块没有素材，跳过或视为错误？这里选择跳过该模块但继续组合其他模块
            // 但通常组合需要包含所有模块。如果必须包含，则空池会导致无结果。
            // 根据设计文档 Case 3，空池应该导致错误或空结果。
            if (!module.assets || module.assets.length === 0) {
                // 如果允许空，则继续；如果不允许，则直接返回
                // 这里假设必须每个模块都有素材
                return
            }

            for (const asset of module.assets) {
                current.push({ moduleId: module.id, asset })
                backtrack(index + 1, current)
                current.pop()
            }
        }

        backtrack(0, [])
        return result
    }

    /**
     * 生成指定数量的计划
     * Sequential 模块按顺序循环使用 (Round-robin)
     * Random 模块随机选择
     */
    generatePlanWithLimit(modules: ModuleInput[], limit: number): Combination[] {
        const result: Combination[] = []

        // 维护每个 sequential 模块的当前索引
        const indices = modules.map(() => 0)

        for (let i = 0; i < limit; i++) {
            const combination: Combination = []
            let isValidCombination = true

            for (let mIndex = 0; mIndex < modules.length; mIndex++) {
                const module = modules[mIndex]
                if (!module.assets || module.assets.length === 0) {
                    isValidCombination = false
                    break
                }

                let assetIndex = 0
                if (module.select_mode === 'sequential') {
                    assetIndex = indices[mIndex] % module.assets.length
                    indices[mIndex]++ // 递增计数器
                } else {
                    assetIndex = this.random(0, module.assets.length)
                }

                combination.push({
                    moduleId: module.id,
                    asset: module.assets[assetIndex]
                })
            }

            if (isValidCombination) {
                result.push(combination)
            }
        }
        return result
    }
}
