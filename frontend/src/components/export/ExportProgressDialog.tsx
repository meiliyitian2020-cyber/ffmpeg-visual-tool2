// Export Progress Dialog - 导出进度弹窗
import React from 'react'
import './ExportProgressDialog.css'

export interface ExportProgressDialogProps {
    isOpen: boolean
    onClose: () => void
    totalItems: number
    currentIndex: number
    currentFilename?: string
    status: 'preparing' | 'generating' | 'completed' | 'error'
    errorMessage?: string
    onMinimize?: () => void
    onCancel?: () => void
    onDownloadJSON?: () => void
    onViewDetails?: () => void
    outputDirectory?: string
}

export const ExportProgressDialog: React.FC<ExportProgressDialogProps> = ({
    isOpen,
    onClose,
    totalItems,
    currentIndex,
    currentFilename,
    status,
    errorMessage,
    onMinimize,
    onCancel,
    onDownloadJSON,
    onViewDetails,
    outputDirectory
}) => {
    if (!isOpen) return null

    const percentage = totalItems > 0 ? Math.round((currentIndex / totalItems) * 100) : 0

    const getStatusText = () => {
        switch (status) {
            case 'preparing':
                return '准备中...'
            case 'generating':
                return `正在生成第 ${currentIndex} / ${totalItems} 条计划`
            case 'completed':
                return `完成！共生成 ${totalItems} 条计划`
            case 'error':
                return '发生错误'
            default:
                return ''
        }
    }

    return (
        <div className="dialog-overlay">
            <div className="export-progress-dialog">
                <div className="dialog-header">
                    <h3>批量导出计划</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="dialog-content">
                    {/* 状态文本 */}
                    <div className="status-text">
                        {getStatusText()}
                    </div>

                    {/* 进度条 */}
                    {status !== 'error' && (
                        <div className="progress-bar-container">
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                            <div className="progress-percentage">{percentage}%</div>
                        </div>
                    )}

                    {/* 当前文件名 */}
                    {currentFilename && status === 'generating' && (
                        <div className="current-filename">
                            <span className="label">当前文件:</span> {currentFilename}
                        </div>
                    )}

                    {/* 错误信息 */}
                    {status === 'error' && errorMessage && (
                        <div className="error-message">
                            {errorMessage}
                        </div>
                    )}

                    {/* 输出目录 */}
                    {outputDirectory && status === 'completed' && (
                        <div className="output-directory">
                            <span className="label">输出目录:</span>
                            <code>{outputDirectory}</code>
                        </div>
                    )}
                </div>

                <div className="dialog-actions">
                    {status === 'generating' && (
                        <>
                            {onMinimize && (
                                <button onClick={onMinimize} className="btn-secondary">
                                    最小化
                                </button>
                            )}
                            {onCancel && (
                                <button onClick={onCancel} className="btn-danger">
                                    取消
                                </button>
                            )}
                        </>
                    )}

                    {status === 'completed' && (
                        <>
                            {onDownloadJSON && (
                                <button onClick={onDownloadJSON} className="btn-primary">
                                    下载 JSON 计划
                                </button>
                            )}
                            {onViewDetails && (
                                <button onClick={onViewDetails} className="btn-secondary">
                                    查看详情
                                </button>
                            )}
                            <button onClick={onClose} className="btn-secondary">
                                关闭
                            </button>
                        </>
                    )}

                    {status === 'error' && (
                        <button onClick={onClose} className="btn-secondary">
                            关闭
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
