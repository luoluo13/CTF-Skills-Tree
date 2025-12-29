/**
 * 渲染模块 - 负责技能树的可视化渲染
 * 包括节点渲染、连接线绘制、布局计算
 */

const SkillTreeRenderer = {
    // 渲染配置
    config: {
        nodeWidth: 140,
        nodeHeight: 140,
        horizontalGap: 280,
        verticalGap: 180,
        containerPadding: 80
    },

    // DOM元素引用
    elements: {
        nodesLayer: null,
        connectionsLayer: null,
        wrapper: null
    },

    // 节点位置缓存
    nodePositions: {},

    /**
     * 初始化渲染器
     */
    init() {
        this.elements.nodesLayer = document.querySelector('.nodes-layer');
        this.elements.connectionsLayer = document.querySelector('.connections-layer');
        this.elements.wrapper = document.querySelector('.skill-tree-wrapper');

        if (!this.elements.nodesLayer || !this.elements.connectionsLayer) {
            console.error('Required DOM elements not found');
            return false;
        }

        return true;
    },

    /**
     * 渲染整个技能树
     */
    render(data, completedNodes = []) {
        if (!this.init()) return;

        // 清空现有内容
        this.elements.nodesLayer.innerHTML = '';
        this.elements.connectionsLayer.innerHTML = '';
        this.nodePositions = {};

        // 计算布局
        this.calculateLayout(data.nodes);

        // 渲染连接线
        this.renderConnections(data.getConnections(), completedNodes);

        // 渲染节点
        this.renderNodes(data.nodes, completedNodes);

        // 调整画布大小
        this.adjustCanvasSize();
    },

    /**
     * 计算节点布局位置
     */
    calculateLayout(nodes) {
        const layoutInfo = {};

        // 统计每层的节点数
        nodes.forEach(node => {
            const layer = node.position.layer;
            if (!layoutInfo[layer]) {
                layoutInfo[layer] = [];
            }
            layoutInfo[layer].push(node);
        });

        // 按照index排序每层的节点
        Object.keys(layoutInfo).forEach(layer => {
            layoutInfo[layer].sort((a, b) => a.position.index - b.position.index);
        });

        // 计算每个节点的实际坐标
        Object.keys(layoutInfo).forEach(layer => {
            const nodesInLayer = layoutInfo[layer];
            const layerHeight = nodesInLayer.length * this.config.nodeHeight + 
                               (nodesInLayer.length - 1) * this.config.verticalGap;

            nodesInLayer.forEach((node, index) => {
                const x = parseInt(layer) * (this.config.nodeWidth + this.config.horizontalGap);
                const startY = -layerHeight / 2 + this.config.containerPadding;
                const y = startY + index * (this.config.nodeHeight + this.config.verticalGap);

                this.nodePositions[node.id] = { x, y };
            });
        });
    },

    /**
     * 渲染所有节点
     */
    renderNodes(nodes, completedNodes) {
        nodes.forEach(node => {
            this.renderNode(node, completedNodes);
        });
    },

    /**
     * 渲染单个节点
     */
    renderNode(node, completedNodes) {
        const position = this.nodePositions[node.id];
        if (!position) return;

        // 确定节点状态
        const isCompleted = completedNodes.includes(node.id);
        const checkResult = SkillTreeData.checkCanUnlock(node.id, completedNodes);
        const isAvailable = checkResult.canUnlock && !isCompleted;
        const isLocked = !isAvailable && !isCompleted;

        // 创建节点元素
        const nodeEl = document.createElement('div');
        nodeEl.className = 'skill-node';
        nodeEl.dataset.nodeId = node.id;
        nodeEl.style.left = `${position.x}px`;
        nodeEl.style.top = `${position.y}px`;

        // 添加状态类
        if (isCompleted) {
            nodeEl.classList.add('completed');
        } else if (isAvailable) {
            nodeEl.classList.add('available');
        } else {
            nodeEl.classList.add('locked');
        }

        // 构建节点内容
        nodeEl.innerHTML = `
            <div class="node-content">
                <div class="node-icon">${node.icon}</div>
                <div class="node-title">${node.name}</div>
                <div class="node-level">${node.level}</div>
            </div>
        `;

        this.elements.nodesLayer.appendChild(nodeEl);
    },

    /**
     * 渲染所有连接线
     */
    renderConnections(connections, completedNodes) {
        connections.forEach(conn => {
            this.renderConnection(conn, completedNodes);
        });
    },

    /**
     * 渲染单条连接线
     */
    renderConnection(connection, completedNodes) {
        const fromPos = this.nodePositions[connection.from];
        const toPos = this.nodePositions[connection.to];

        if (!fromPos || !toPos) return;

        // SVG层需要考虑wrapper的padding偏移
        // 节点的position是相对于nodes-layer的，但SVG是absolute在wrapper上
        // 所以SVG坐标 = 节点坐标 + containerPadding
        const padding = this.config.containerPadding;
        
        // 计算节点中心点（包含padding偏移）
        const fromCenterX = fromPos.x + padding + this.config.nodeWidth / 2;
        const fromCenterY = fromPos.y + padding + this.config.nodeHeight / 2;
        const toCenterX = toPos.x + padding + this.config.nodeWidth / 2;
        const toCenterY = toPos.y + padding + this.config.nodeHeight / 2;

        // 确定连接线状态
        const fromCompleted = completedNodes.includes(connection.from);
        const toCompleted = completedNodes.includes(connection.to);
        
        let lineClass = 'locked';
        if (fromCompleted && toCompleted) {
            lineClass = 'completed';
        } else if (fromCompleted) {
            lineClass = 'active';
        }

        // 创建贝塞尔曲线路径 - 起止点都是节点中心
        const path = this.createCurvePath(fromCenterX, fromCenterY, toCenterX, toCenterY);

        // 创建路径元素
        const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        pathEl.setAttribute('d', path);
        pathEl.setAttribute('class', `connection-line ${lineClass}`);
        pathEl.dataset.from = connection.from;
        pathEl.dataset.to = connection.to;

        // 创建箭头
        const arrowId = `arrow-${connection.from}-${connection.to}`;
        this.createArrow(arrowId, lineClass);
        pathEl.setAttribute('marker-end', `url(#${arrowId})`);

        this.elements.connectionsLayer.appendChild(pathEl);
    },

    /**
     * 创建贝塞尔曲线路径（优化版）
     */
    createCurvePath(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        
        // 根据距离和方向动态调整控制点
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // 水平和垂直分量
        const horizontalDistance = Math.abs(dx);
        const verticalDistance = Math.abs(dy);
        
        // 控制点偏移量 - 根据距离动态调整
        let controlPointOffset;
        
        if (horizontalDistance > verticalDistance * 2) {
            // 主要是水平连接，使用较大的偏移
            controlPointOffset = horizontalDistance * 0.4;
        } else {
            // 有较大垂直分量，减小偏移避免过度弯曲
            controlPointOffset = Math.min(horizontalDistance * 0.3, distance * 0.3);
        }
        
        // 第一个控制点：从起点向右延伸
        const cx1 = x1 + controlPointOffset;
        const cy1 = y1;
        
        // 第二个控制点：从终点向左延伸
        const cx2 = x2 - controlPointOffset;
        const cy2 = y2;

        return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
    },

    /**
     * 创建箭头标记
     */
    createArrow(id, className) {
        // 检查箭头是否已存在
        if (document.getElementById(id)) return;

        const defs = this.getOrCreateDefs();
        const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
        
        marker.setAttribute('id', id);
        marker.setAttribute('markerWidth', '10');
        marker.setAttribute('markerHeight', '10');
        marker.setAttribute('refX', '9');
        marker.setAttribute('refY', '3');
        marker.setAttribute('orient', 'auto');
        marker.setAttribute('markerUnits', 'strokeWidth');

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M0,0 L0,6 L9,3 z');
        path.setAttribute('class', `connection-arrow ${className}`);

        marker.appendChild(path);
        defs.appendChild(marker);
    },

    /**
     * 获取或创建SVG的defs元素
     */
    getOrCreateDefs() {
        let defs = this.elements.connectionsLayer.querySelector('defs');
        if (!defs) {
            defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            this.elements.connectionsLayer.insertBefore(
                defs, 
                this.elements.connectionsLayer.firstChild
            );
        }
        return defs;
    },

    /**
     * 调整画布大小
     */
    adjustCanvasSize() {
        let maxX = 0, maxY = 0, minY = 0;

        Object.values(this.nodePositions).forEach(pos => {
            maxX = Math.max(maxX, pos.x + this.config.nodeWidth);
            maxY = Math.max(maxY, pos.y + this.config.nodeHeight);
            minY = Math.min(minY, pos.y);
        });

        const width = maxX + this.config.containerPadding * 2;
        const height = maxY - minY + this.config.containerPadding * 2;

        // 调整wrapper大小
        this.elements.wrapper.style.width = `${width}px`;
        this.elements.wrapper.style.height = `${height}px`;

        // 调整SVG大小
        this.elements.connectionsLayer.setAttribute('width', width);
        this.elements.connectionsLayer.setAttribute('height', height);

        // 如果有负坐标，调整所有元素的位置
        if (minY < 0) {
            const offset = Math.abs(minY) + this.config.containerPadding;
            
            // 调整节点位置
            Object.keys(this.nodePositions).forEach(id => {
                this.nodePositions[id].y += offset;
                const nodeEl = document.querySelector(`[data-node-id="${id}"]`);
                if (nodeEl) {
                    nodeEl.style.top = `${this.nodePositions[id].y}px`;
                }
            });

            // 重新渲染连接线
            this.elements.connectionsLayer.innerHTML = '';
            this.renderConnections(
                SkillTreeData.getConnections(), 
                SkillTreeStorage.getCompletedNodes()
            );
        }
    },

    /**
     * 更新单个节点的状态
     */
    updateNodeState(nodeId, completedNodes) {
        const nodeEl = document.querySelector(`[data-node-id="${nodeId}"]`);
        if (!nodeEl) return;

        const isCompleted = completedNodes.includes(nodeId);
        const checkResult = SkillTreeData.checkCanUnlock(nodeId, completedNodes);
        const isAvailable = checkResult.canUnlock && !isCompleted;

        // 移除所有状态类
        nodeEl.classList.remove('locked', 'available', 'completed');

        // 添加新状态类
        if (isCompleted) {
            nodeEl.classList.add('completed');
        } else if (isAvailable) {
            nodeEl.classList.add('available');
        } else {
            nodeEl.classList.add('locked');
        }
    },

    /**
     * 更新所有节点的状态
     */
    updateAllNodeStates(completedNodes) {
        SkillTreeData.getAllNodes().forEach(node => {
            this.updateNodeState(node.id, completedNodes);
        });
    },

    /**
     * 更新连接线状态
     */
    updateConnectionStates(completedNodes) {
        const connections = this.elements.connectionsLayer.querySelectorAll('.connection-line');
        
        connections.forEach(line => {
            const from = line.dataset.from;
            const to = line.dataset.to;
            
            const fromCompleted = completedNodes.includes(from);
            const toCompleted = completedNodes.includes(to);

            // 移除所有状态类
            line.classList.remove('locked', 'active', 'completed');

            // 添加新状态类
            if (fromCompleted && toCompleted) {
                line.classList.add('completed');
            } else if (fromCompleted) {
                line.classList.add('active');
            } else {
                line.classList.add('locked');
            }

            // 更新箭头颜色
            const markerId = line.getAttribute('marker-end').match(/url\(#(.+)\)/)[1];
            const arrow = document.getElementById(markerId);
            if (arrow) {
                const arrowPath = arrow.querySelector('path');
                if (arrowPath) {
                    arrowPath.classList.remove('locked', 'active', 'completed');
                    if (fromCompleted && toCompleted) {
                        arrowPath.classList.add('completed');
                    } else if (fromCompleted) {
                        arrowPath.classList.add('active');
                    } else {
                        arrowPath.classList.add('locked');
                    }
                }
            }
        });
    },

    /**
     * 高亮节点的学习路径
     */
    highlightLearningPath(nodeId) {
        const path = SkillTreeData.getLearningPath(nodeId);
        const pathIds = path.map(n => n.id);

        // 高亮路径中的节点
        document.querySelectorAll('.skill-node').forEach(el => {
            const id = el.dataset.nodeId;
            if (pathIds.includes(id)) {
                el.style.opacity = '1';
            } else {
                el.style.opacity = '0.3';
            }
        });

        // 高亮路径中的连接线
        document.querySelectorAll('.connection-line').forEach(el => {
            const from = el.dataset.from;
            const to = el.dataset.to;
            if (pathIds.includes(from) && pathIds.includes(to)) {
                el.style.opacity = '1';
                el.style.strokeWidth = '4';
            } else {
                el.style.opacity = '0.2';
            }
        });
    },

    /**
     * 清除路径高亮
     */
    clearHighlight() {
        document.querySelectorAll('.skill-node').forEach(el => {
            el.style.opacity = '1';
        });
        document.querySelectorAll('.connection-line').forEach(el => {
            el.style.opacity = '1';
            el.style.strokeWidth = '3';
        });
    }
};

// 导出渲染模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SkillTreeRenderer;
}
