# 前后端通信模型

## 1. API 设计原则

### 1.1 RESTful API 规范

- 使用标准 HTTP 方法：GET、POST、PATCH、DELETE
- 资源路径使用名词，复数形式
- 使用 HTTP 状态码表示结果
- 统一错误响应格式
- 支持分页、排序、过滤

### 1.2 WebSocket 用途

- 实时状态同步（多客户端协作）
- 渲染任务进度推送
- 素材分析进度推送
- 系统通知

---

## 2. HTTP API 列表

### 2.1 项目管理 API

#### 创建项目
```
POST /api/v1/projects
Content-Type: application/json

Request Body:
{
  "name": "My Project",
  "description": "Project description",
  "settings": {
    "frameRate": 30,
    "resolution": { "width": 1920, "height": 1080 },
    "duration": 60,
    "backgroundColor": "#000000",
    "exportFormat": "mp4"
  }
}

Response 201:
{
  "id": "project-123",
  "name": "My Project",
  "description": "Project description",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z",
  "settings": { ... },
  "timeline": { ... }
}
```

#### 获取项目列表
```
GET /api/v1/projects?page=1&limit=20&sort=updatedAt&order=desc

Response 200:
{
  "total": 100,
  "page": 1,
  "limit": 20,
  "items": [
    { "id": "project-123", "name": "...", ... },
    ...
  ]
}
```

#### 获取项目详情
```
GET /api/v1/projects/{projectId}

Response 200:
{
  "id": "project-123",
  "name": "My Project",
  ...
}
```

#### 更新项目
```
PATCH /api/v1/projects/{projectId}
Content-Type: application/json

Request Body:
{
  "name": "Updated Name",
  "settings": { ... }
}

Response 200:
{
  "id": "project-123",
  "name": "Updated Name",
  ...
}
```

#### 删除项目
```
DELETE /api/v1/projects/{projectId}

Response 204: No Content
```

---

### 2.2 素材管理 API

#### 上传素材
```
POST /api/v1/projects/{projectId}/assets
Content-Type: multipart/form-data

Request Body:
- file: File (图片/视频/音频文件)
- name: string (可选)
- tags: string[] (可选)

Response 201:
{
  "id": "asset-123",
  "name": "video.mp4",
  "type": "video",
  "filePath": "/uploads/project-123/asset-123.mp4",
  "fileSize": 1024000,
  "mimeType": "video/mp4",
  "uploadedAt": "2024-01-01T00:00:00Z",
  "metadata": {
    "duration": 10.5,
    "width": 1920,
    "height": 1080,
    "frameRate": 30
  },
  "thumbnail": "/thumbnails/asset-123.jpg"
}
```

#### 获取素材列表
```
GET /api/v1/projects/{projectId}/assets?type=video&tags=tag1&page=1&limit=20

Response 200:
{
  "total": 50,
  "page": 1,
  "limit": 20,
  "items": [
    { "id": "asset-123", "name": "...", ... },
    ...
  ]
}
```

#### 获取素材详情
```
GET /api/v1/projects/{projectId}/assets/{assetId}

Response 200:
{
  "id": "asset-123",
  "name": "video.mp4",
  ...
}
```

#### 删除素材
```
DELETE /api/v1/projects/{projectId}/assets/{assetId}

Response 204: No Content
```

#### 获取素材文件
```
GET /api/v1/projects/{projectId}/assets/{assetId}/file

Response 200:
Content-Type: video/mp4
[二进制文件流]
```

#### 获取素材缩略图
```
GET /api/v1/projects/{projectId}/assets/{assetId}/thumbnail?width=200&height=200

Response 200:
Content-Type: image/jpeg
[图片二进制流]
```

---

### 2.3 时间线管理 API

#### 获取时间线状态
```
GET /api/v1/projects/{projectId}/timeline

Response 200:
{
  "projectId": "project-123",
  "tracks": [ ... ],
  "modules": [ ... ],
  "currentTime": 0,
  "viewport": { ... },
  "selection": { ... },
  "snap": { ... },
  "version": 1
}
```

#### 应用时间线操作
```
POST /api/v1/projects/{projectId}/timeline/actions
Content-Type: application/json

Request Body:
{
  "actions": [
    {
      "type": "ADD_MODULE",
      "payload": {
        "module": { ... }
      }
    },
    {
      "type": "MOVE_MODULE",
      "payload": {
        "moduleId": "module-123",
        "newStartTime": 5.0
      }
    }
  ]
}

Response 200:
{
  "success": true,
  "updatedState": { ... },
  "version": 2,
  "errors": []
}
```

#### 添加模块
```
POST /api/v1/projects/{projectId}/timeline/modules
Content-Type: application/json

Request Body:
{
  "trackId": "track-123",
  "name": "Module 1",
  "type": "video",
  "startTime": 0,
  "duration": 5,
  "assetPool": {
    "selectionMode": "random",
    "assets": [
      { "assetId": "asset-123" }
    ]
  },
  "properties": { ... }
}

Response 201:
{
  "id": "module-123",
  "trackId": "track-123",
  ...
}
```

#### 更新模块
```
PATCH /api/v1/projects/{projectId}/timeline/modules/{moduleId}
Content-Type: application/json

Request Body:
{
  "name": "Updated Name",
  "startTime": 10,
  "properties": {
    "opacity": 0.8
  }
}

Response 200:
{
  "id": "module-123",
  "name": "Updated Name",
  ...
}
```

#### 删除模块
```
DELETE /api/v1/projects/{projectId}/timeline/modules/{moduleId}

Response 204: No Content
```

#### 移动模块
```
PATCH /api/v1/projects/{projectId}/timeline/modules/{moduleId}/move
Content-Type: application/json

Request Body:
{
  "newTrackId": "track-456", // 可选
  "newStartTime": 15.0
}

Response 200:
{
  "id": "module-123",
  "trackId": "track-456",
  "startTime": 15.0,
  ...
}
```

#### 添加轨道
```
POST /api/v1/projects/{projectId}/timeline/tracks
Content-Type: application/json

Request Body:
{
  "type": "video",
  "name": "Video Track 1",
  "order": 0
}

Response 201:
{
  "id": "track-123",
  "type": "video",
  ...
}
```

#### 更新轨道
```
PATCH /api/v1/projects/{projectId}/timeline/tracks/{trackId}
Content-Type: application/json

Request Body:
{
  "name": "Updated Track",
  "locked": true,
  "muted": false
}

Response 200:
{
  "id": "track-123",
  "name": "Updated Track",
  ...
}
```

#### 删除轨道
```
DELETE /api/v1/projects/{projectId}/timeline/tracks/{trackId}

Response 204: No Content
```

#### 重排序轨道
```
PATCH /api/v1/projects/{projectId}/timeline/tracks/{trackId}/reorder
Content-Type: application/json

Request Body:
{
  "newOrder": 2
}

Response 200:
{
  "id": "track-123",
  "order": 2,
  ...
}
```

---

### 2.4 组合管理 API

#### 生成组合
```
POST /api/v1/projects/{projectId}/combinations/generate
Content-Type: application/json

Request Body:
{
  "options": {
    "maxCombinations": 1000, // 可选，限制最大组合数
    "filters": [] // 可选，过滤规则
  }
}

Response 202: Accepted
{
  "taskId": "task-123",
  "status": "generating",
  "estimatedCount": 100
}
```

#### 获取组合列表
```
GET /api/v1/projects/{projectId}/combinations?page=1&limit=50&status=ready

Response 200:
{
  "total": 100,
  "page": 1,
  "limit": 50,
  "statistics": {
    "totalSize": 1024000000,
    "estimatedDuration": 3600
  },
  "items": [
    {
      "id": "combination-123",
      "name": "Combination 1",
      "moduleSelections": [ ... ],
      "status": "ready",
      ...
    },
    ...
  ]
}
```

#### 获取组合详情
```
GET /api/v1/projects/{projectId}/combinations/{combinationId}

Response 200:
{
  "id": "combination-123",
  "name": "Combination 1",
  "moduleSelections": [ ... ],
  ...
}
```

#### 删除组合
```
DELETE /api/v1/projects/{projectId}/combinations/{combinationId}

Response 204: No Content
```

#### 批量删除组合
```
DELETE /api/v1/projects/{projectId}/combinations
Content-Type: application/json

Request Body:
{
  "combinationIds": ["combination-123", "combination-456"]
}

Response 200:
{
  "deleted": 2
}
```

---

### 2.5 渲染/导出 API

#### 创建导出任务
```
POST /api/v1/projects/{projectId}/exports
Content-Type: application/json

Request Body:
{
  "combinationIds": ["combination-123", "combination-456"], // 空数组表示导出当前时间线
  "options": {
    "format": "mp4",
    "quality": 80,
    "resolution": { "width": 1920, "height": 1080 },
    "frameRate": 30,
    "bitrate": 5000000,
    "codec": {
      "video": "libx264",
      "audio": "aac"
    }
  }
}

Response 202: Accepted
{
  "taskId": "export-task-123",
  "status": "queued",
  "estimatedDuration": 1800
}
```

#### 获取导出任务状态
```
GET /api/v1/exports/{taskId}

Response 200:
{
  "taskId": "export-task-123",
  "status": "processing", // queued, processing, completed, failed, cancelled
  "progress": {
    "current": 5,
    "total": 10,
    "percentage": 50,
    "currentCombination": "combination-123",
    "estimatedTimeRemaining": 900
  },
  "result": {
    "outputFiles": [
      {
        "combinationId": "combination-123",
        "filePath": "/exports/project-123/combination-123.mp4",
        "fileSize": 10240000,
        "duration": 10.5
      }
    ]
  },
  "error": null
}
```

#### 取消导出任务
```
DELETE /api/v1/exports/{taskId}

Response 200:
{
  "taskId": "export-task-123",
  "status": "cancelled"
}
```

#### 获取导出文件
```
GET /api/v1/exports/{taskId}/files/{combinationId}

Response 200:
Content-Type: video/mp4
[二进制文件流]
```

#### 下载导出文件
```
GET /api/v1/exports/{taskId}/download?format=zip

Response 200:
Content-Type: application/zip
[ZIP文件流，包含所有导出文件]
```

---

### 2.6 预览 API

#### 获取预览帧
```
GET /api/v1/projects/{projectId}/preview/frame?time=5.0&width=640&height=360

Response 200:
Content-Type: image/jpeg
[预览帧图片]
```

#### 获取预览视频流（HLS）
```
GET /api/v1/projects/{projectId}/preview/stream

Response 200:
Content-Type: application/vnd.apple.mpegurl
[HLS播放列表]
```

---

## 3. WebSocket API

### 3.1 连接

```
WS /ws/projects/{projectId}

连接后发送认证消息（如果需要）:
{
  "type": "auth",
  "token": "jwt-token"
}
```

### 3.2 消息格式

#### 客户端 → 服务器

```typescript
// 订阅时间线更新
{
  "type": "subscribe",
  "channel": "timeline"
}

// 取消订阅
{
  "type": "unsubscribe",
  "channel": "timeline"
}

// 发送时间线操作（实时协作）
{
  "type": "timeline_action",
  "action": {
    "type": "MOVE_MODULE",
    "payload": { ... }
  }
}
```

#### 服务器 → 客户端

```typescript
// 时间线状态更新
{
  "type": "timeline_update",
  "data": {
    "state": { ... },
    "version": 2,
    "changedBy": "user-123"
  }
}

// 渲染任务进度
{
  "type": "export_progress",
  "data": {
    "taskId": "export-task-123",
    "progress": {
      "current": 5,
      "total": 10,
      "percentage": 50,
      "currentCombination": "combination-123"
    }
  }
}

// 组合生成进度
{
  "type": "combination_progress",
  "data": {
    "taskId": "combination-task-123",
    "progress": {
      "current": 100,
      "total": 1000,
      "percentage": 10
    }
  }
}

// 素材分析进度
{
  "type": "asset_analysis_progress",
  "data": {
    "assetId": "asset-123",
    "progress": {
      "current": 50,
      "total": 100,
      "percentage": 50
    }
  }
}

// 系统通知
{
  "type": "notification",
  "data": {
    "level": "info", // info, warning, error
    "message": "Export completed",
    "timestamp": "2024-01-01T00:00:00Z"
  }
}

// 错误消息
{
  "type": "error",
  "data": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid module position",
    "details": { ... }
  }
}
```

---

## 4. 错误响应格式

### 4.1 标准错误响应

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {
      "field": "additional error details"
    },
    "timestamp": "2024-01-01T00:00:00Z",
    "requestId": "req-123"
  }
}
```

### 4.2 错误代码列表

- `VALIDATION_ERROR` (400): 请求数据验证失败
- `NOT_FOUND` (404): 资源不存在
- `CONFLICT` (409): 资源冲突（如版本冲突）
- `UNAUTHORIZED` (401): 未授权
- `FORBIDDEN` (403): 无权限
- `INTERNAL_ERROR` (500): 服务器内部错误
- `SERVICE_UNAVAILABLE` (503): 服务不可用
- `TOO_MANY_REQUESTS` (429): 请求过多

### 4.3 验证错误示例

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "fields": [
        {
          "field": "startTime",
          "message": "startTime must be >= 0"
        },
        {
          "field": "duration",
          "message": "duration must be > 0"
        }
      ]
    }
  }
}
```

---

## 5. 分页与过滤

### 5.1 分页参数

- `page`: 页码（从1开始）
- `limit`: 每页数量（默认20，最大100）
- `offset`: 偏移量（可选，替代page）

### 5.2 排序参数

- `sort`: 排序字段
- `order`: 排序方向（asc/desc）

### 5.3 过滤参数

- 根据资源类型提供不同的过滤字段
- 使用查询字符串参数，如 `?type=video&tags=tag1,tag2`

---

## 6. 认证与授权

### 6.1 认证方式

- JWT Token（Bearer Token）
- Token 通过 HTTP Header 传递：`Authorization: Bearer <token>`

### 6.2 权限控制

- 项目级别权限（owner, editor, viewer）
- 资源级别权限（基于项目权限）

---

## 7. 速率限制

### 7.1 限制规则

- API 调用：1000 次/小时/用户
- 文件上传：10 次/分钟/用户
- WebSocket 消息：100 次/秒/连接

### 7.2 响应头

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
```

---

## 8. 版本控制

### 8.1 API 版本

- URL 路径包含版本：`/api/v1/...`
- 向后兼容，新版本使用 `/api/v2/...`

### 8.2 数据版本

- TimelineState 包含 `version` 字段
- 用于冲突检测和乐观锁

---

## 9. 文件上传

### 9.1 上传限制

- 最大文件大小：2GB
- 支持格式：图片（jpg, png, gif, webp）、视频（mp4, mov, avi, webm）、音频（mp3, wav, aac）

### 9.2 上传进度

- 使用 WebSocket 推送上传进度
- 或使用分块上传 API（大文件）

---

## 10. 批量操作

### 10.1 批量 API

- 支持批量创建、更新、删除
- 使用事务保证一致性
- 返回部分成功结果

### 10.2 示例

```
POST /api/v1/projects/{projectId}/timeline/modules/batch
Content-Type: application/json

Request Body:
{
  "operations": [
    { "action": "create", "data": { ... } },
    { "action": "update", "id": "module-123", "data": { ... } },
    { "action": "delete", "id": "module-456" }
  ]
}

Response 200:
{
  "results": [
    { "action": "create", "success": true, "id": "module-789" },
    { "action": "update", "success": true, "id": "module-123" },
    { "action": "delete", "success": false, "id": "module-456", "error": "..." }
  ]
}
```

