// FFmpeg Command Builder
// Generates FFmpeg command strings from render plans

export interface RenderItem {
    moduleId: string
    trackId: string
    type: 'video' | 'image' | 'audio' | 'text'
    asset: string // File path

    // Time properties
    start: number // Start time in timeline (seconds)
    duration: number // Duration (seconds)

    // Transform properties
    position: { x: number; y: number } // Normalized (0-1) or pixels
    scale: { x: number; y: number }
    rotation: number
    opacity: number // 0-1

    // Effects
    fadeIn?: number
    fadeOut?: number
    mask?: string // Mask image path
    isMuted?: boolean

    // Audio properties
    volume?: number // Volume in dB, range -60 to +20, default 0

    // Alignment (for duration calculation)
    alignment?: {
        targetTrackId: string
        targetModuleIds: string[]
    }
}

export interface RenderPlan {
    items: RenderItem[]
    outputWidth: number
    outputHeight: number
    fps: number
    outputPath: string
}

export class FFmpegBuilder {
    private plan: RenderPlan

    constructor(plan: RenderPlan) {
        this.plan = plan
    }

    /**
     * Build the complete FFmpeg command
     */
    build(): string {
        const inputs = this.buildInputs()
        const filterComplex = this.buildFilterComplex()
        const output = this.buildOutput()

        return `ffmpeg -y ${inputs} ${filterComplex} ${output}`.trim()
    }

    /**
     * Build input arguments
     */
    private buildInputs(): string {
        const inputArgs: string[] = []

        this.plan.items.forEach((item) => {
            if (item.type === 'image') {
                // 图片：循环播放指定时长
                inputArgs.push(`-loop 1 -t ${item.duration} -i "${item.asset}"`)
            } else if (item.type === 'video' || item.type === 'audio') {
                // 视频/音频：如果设置了对齐，可能需要循环播放
                // 使用 -stream_loop 来循环输入流（-1 表示无限循环）
                // ffmpeg 会根据后续的 -t 参数自动截取所需长度
                if (item.alignment) {
                    // 对齐模块：循环播放到所需长度
                    inputArgs.push(`-stream_loop -1 -t ${item.duration} -i "${item.asset}"`)
                } else {
                    // 非对齐模块：正常播放
                    inputArgs.push(`-i "${item.asset}"`)
                }
            } else {
                inputArgs.push(`-i "${item.asset}"`)
            }

            // If mask exists, add it as an input
            if (item.mask) {
                inputArgs.push(`-loop 1 -t ${item.duration} -i "${item.mask}"`)
            }
        })

        return inputArgs.join(' ')
    }

    /**
     * Build filter_complex argument
     */
    private buildFilterComplex(): string {
        const filters: string[] = []
        let currentInputIndex = 0
        let layerIndex = 0

        // Create base canvas
        filters.push(`color=c=black:s=${this.plan.outputWidth}x${this.plan.outputHeight}:r=${this.plan.fps}:d=${this.getTotalDuration()}[base]`)

        // Process each item
        this.plan.items.forEach((item) => {
            const streamLabel = `v${layerIndex}`
            const processedLabel = `${streamLabel}_processed`

            // Step 1: Basic stream preparation
            let chain = `[${currentInputIndex}:v]`

            // Scale
            const w = Math.floor(item.scale.x * this.plan.outputWidth)
            const h = Math.floor(item.scale.y * this.plan.outputHeight)
            chain += `scale=${w}:${h},`

            // Ensure RGBA format
            chain += 'format=rgba,'

            // Rotation
            if (item.rotation !== 0) {
                chain += `rotate=${item.rotation * Math.PI / 180}:c=none:ow=rotw(${item.rotation * Math.PI / 180}):oh=roth(${item.rotation * Math.PI / 180}),`
            }

            // Opacity via colorchannelmixer
            if (item.opacity < 1) {
                chain += `colorchannelmixer=aa=${item.opacity},`
            }

            // Fade in/out
            if (item.fadeIn && item.fadeIn > 0) {
                chain += `fade=t=in:st=0:d=${item.fadeIn}:alpha=1,`
            }
            if (item.fadeOut && item.fadeOut > 0) {
                const fadeStart = item.duration - item.fadeOut
                chain += `fade=t=out:st=${fadeStart}:d=${item.fadeOut}:alpha=1,`
            }

            // Remove trailing comma
            chain = chain.replace(/,$/, '')
            chain += `[${streamLabel}_base]`

            filters.push(chain)
            currentInputIndex++

            // Step 2: Apply mask if exists
            if (item.mask) {
                const maskIndex = currentInputIndex
                const maskLabel = `${streamLabel}_mask`

                // Process mask: scale to match video, extract alpha
                filters.push(`[${maskIndex}:v]scale=${w}:${h},format=rgba,alphaextract[${maskLabel}]`)

                // Apply mask via alphamerge
                filters.push(`[${streamLabel}_base][${maskLabel}]alphamerge[${processedLabel}]`)

                currentInputIndex++
            } else {
                // No mask, rename label
                filters.push(`[${streamLabel}_base]null[${processedLabel}]`)
            }

            // Step 3: Overlay onto previous layer or base
            const x = Math.floor(item.position.x * this.plan.outputWidth)
            const y = Math.floor(item.position.y * this.plan.outputHeight)

            const prevLayer = layerIndex === 0 ? 'base' : `layer${layerIndex - 1}`
            const currentLayer = `layer${layerIndex}`

            const enableExpr = `'between(t,${item.start},${item.start + item.duration})'`
            filters.push(`[${prevLayer}][${processedLabel}]overlay=x=${x}:y=${y}:enable=${enableExpr}[${currentLayer}]`)

            layerIndex++
        })

        // Final output label
        const finalLayer = `layer${layerIndex - 1}`
        filters.push(`[${finalLayer}]null[outv]`)

        // Audio processing - only process inputs that actually have audio
        const audioStreams: string[] = []
        let actualInputIndex = 0

        this.plan.items.forEach((item) => {
            // Images don't have audio streams
            if (item.type === 'video' || item.type === 'audio') {
                const audioLabel = `a${audioStreams.length}`
                if (item.isMuted) {
                    filters.push(`[${actualInputIndex}:a]volume=0[${audioLabel}]`)
                } else {
                    // Apply volume adjustment (default 0dB if not specified)
                    const volumeDB = item.volume !== undefined ? item.volume : 0
                    filters.push(`[${actualInputIndex}:a]volume=${volumeDB}dB[${audioLabel}]`)
                }
                audioStreams.push(`[${audioLabel}]`)
            }

            // Increment input index (including mask if present)
            actualInputIndex++
            if (item.mask) actualInputIndex++
        })

        // Mix audio streams if any exist
        if (audioStreams.length > 0) {
            const mixInputs = audioStreams.join('')
            filters.push(`${mixInputs}amix=inputs=${audioStreams.length}[outa]`)
        }

        return `-filter_complex "${filters.join(';')}"`
    }

    /**
     * Build output arguments
     */
    private buildOutput(): string {
        const hasAudio = this.plan.items.some(item => item.type === 'video' || item.type === 'audio')

        let cmd = '-map "[outv]"'
        if (hasAudio) {
            cmd += ' -map "[outa]"'
        }
        cmd += ' -c:v libx264 -pix_fmt yuv420p -preset medium'
        if (hasAudio) {
            cmd += ' -c:a aac -b:a 192k'
        }
        cmd += ` "${this.plan.outputPath}"`

        return cmd
    }

    /**
     * Get total duration of the render
     */
    private getTotalDuration(): number {
        return Math.max(...this.plan.items.map(item => item.start + item.duration), 1)
    }

    /**
     * Build JSON representation (for debugging or backend processing)
     */
    buildJSON(): object {
        return {
            inputs: this.plan.items.map((item, i) => ({
                index: i,
                path: item.asset,
                type: item.type,
                mask: item.mask
            })),
            filters: 'filter_complex (see command string)',
            output: {
                resolution: `${this.plan.outputWidth}x${this.plan.outputHeight}`,
                fps: this.plan.fps,
                path: this.plan.outputPath
            },
            command: this.build()
        }
    }
}
