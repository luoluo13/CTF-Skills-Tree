/**
 * 交互模块 - 处理用户交互和界面控制
 * 包括节点点击、缩放、详情面板等
 */

const SkillTreeInteractions = {
    // 缩放配置
    zoom: {
        current: 1.0,
        min: 0.5,
        max: 2.0,
        step: 0.1
    },

    // DOM元素引用
    elements: {
        wrapper: null,
        detailPanel: null,
        toast: null,
        zoomInBtn: null,
        zoomOutBtn: null,
        zoomResetBtn: null,
        resetBtn: null,
        detailClose: null
    },

    // 当前选中的节点
    selectedNode: null,

    /**
     * 初始化交互功能
     */
    init() {
        // 获取DOM元素
        this.elements.wrapper = document.querySelector('.skill-tree-wrapper');
        this.elements.detailPanel = document.getElementById('detailPanel');
        this.elements.toast = document.getElementById('toast');
        this.elements.zoomInBtn = document.querySelector('.btn-zoom-in');
        this.elements.zoomOutBtn = document.querySelector('.btn-zoom-out');
        this.elements.zoomResetBtn = document.querySelector('.btn-zoom-reset');
        this.elements.resetBtn = document.querySelector('.btn-reset');
        this.elements.detailClose = document.querySelector('.detail-close');

        // 绑定事件
        this.bindEvents();

        // 初始化拖拽
        this.initPanZoom();

        return true;
    },

    /**
     * 绑定所有事件
     */
    bindEvents() {
        // 节点点击事件（事件委托）
        document.querySelector('.nodes-layer').addEventListener('click', (e) => {
            const nodeEl = e.target.closest('.skill-node');
            if (nodeEl) {
                this.handleNodeClick(nodeEl);
            }
        });

        // 节点右键事件（显示详情）
        document.querySelector('.nodes-layer').addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const nodeEl = e.target.closest('.skill-node');
            if (nodeEl) {
                this.showNodeDetail(nodeEl.dataset.nodeId);
            }
        });

        // 缩放按钮
        this.elements.zoomInBtn?.addEventListener('click', () => this.zoomIn());
        this.elements.zoomOutBtn?.addEventListener('click', () => this.zoomOut());
        this.elements.zoomResetBtn?.addEventListener('click', () => this.resetZoom());

        // 重置按钮
        this.elements.resetBtn?.addEventListener('click', () => this.handleReset());

        // 详情面板关闭
        this.elements.detailClose?.addEventListener('click', () => this.hideDetailPanel());

        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // 鼠标滚轮缩放
        document.querySelector('.skill-tree-container')?.addEventListener('wheel', (e) => {
            if (e.ctrlKey) {
                e.preventDefault();
                if (e.deltaY < 0) {
                    this.zoomIn();
                } else {
                    this.zoomOut();
                }
            }
        }, { passive: false });
    },

    /**
     * 处理节点点击
     */
    handleNodeClick(nodeEl) {
        const nodeId = nodeEl.dataset.nodeId;
        const node = SkillTreeData.getNodeById(nodeId);
        const completedNodes = SkillTreeStorage.getCompletedNodes();

        if (!node) return;

        // 检查节点是否可以点亮
        const checkResult = SkillTreeData.checkCanUnlock(nodeId, completedNodes);

        if (nodeEl.classList.contains('locked') && !checkResult.canUnlock) {
            // 节点被锁定
            const missingNames = checkResult.missingPrereqs.map(n => n.name).join('、');
            this.showToast(`需要先完成：${missingNames}`, 'warning');
            
            // 高亮显示学习路径
            SkillTreeRenderer.highlightLearningPath(nodeId);
            setTimeout(() => {
                SkillTreeRenderer.clearHighlight();
            }, 3000);
            
            return;
        }

        // 切换节点完成状态
        const result = SkillTreeStorage.toggleNodeCompletion(nodeId);

        if (result.success) {
            const newCompletedNodes = SkillTreeStorage.getCompletedNodes();
            const isCompleted = newCompletedNodes.includes(nodeId);

            // 更新UI
            SkillTreeRenderer.updateAllNodeStates(newCompletedNodes);
            SkillTreeRenderer.updateConnectionStates(newCompletedNodes);

            // 更新进度信息
            this.updateProgressDisplay();

            // 显示提示
            if (isCompleted) {
                this.showToast(`✓ 已完成：${node.name}`, 'success');
                this.playCompletionAnimation(nodeEl);
                
                // 检查是否解锁新技能
                this.checkNewUnlockedSkills(newCompletedNodes);
            } else {
                // 显示级联取消的节点信息
                if (result.canceledNodes && result.canceledNodes.length > 1) {
                    const canceledNames = result.canceledNodes
                        .map(id => SkillTreeData.getNodeById(id))
                        .filter(n => n)
                        .map(n => n.name)
                        .join('、');
                    this.showToast(`已取消：${canceledNames}`, 'warning');
                } else {
                    this.showToast(`已取消：${node.name}`, 'warning');
                }
            }
        }
    },

    /**
     * 检查新解锁的技能
     */
    checkNewUnlockedSkills(completedNodes) {
        const allNodes = SkillTreeData.getAllNodes();
        const newlyUnlocked = [];

        allNodes.forEach(node => {
            if (!completedNodes.includes(node.id)) {
                const checkResult = SkillTreeData.checkCanUnlock(node.id, completedNodes);
                if (checkResult.canUnlock) {
                    newlyUnlocked.push(node);
                }
            }
        });

        if (newlyUnlocked.length > 0) {
            const names = newlyUnlocked.map(n => n.name).join('、');
            setTimeout(() => {
                this.showToast(`🎉 解锁新技能：${names}`, 'success');
            }, 1000);
        }
    },

    /**
     * 播放完成动画
     */
    playCompletionAnimation(nodeEl) {
        nodeEl.style.animation = 'none';
        setTimeout(() => {
            nodeEl.style.animation = '';
        }, 10);
    },

    /**
     * 显示节点详情
     */
    showNodeDetail(nodeId) {
        const node = SkillTreeData.getNodeById(nodeId);
        if (!node) return;

        this.selectedNode = nodeId;
        const completedNodes = SkillTreeStorage.getCompletedNodes();
        const isCompleted = completedNodes.includes(nodeId);
        const checkResult = SkillTreeData.checkCanUnlock(nodeId, completedNodes);
        const isAvailable = checkResult.canUnlock && !isCompleted;

        // 填充详情内容
        document.querySelector('.skill-name').textContent = node.name;
        document.querySelector('.skill-description').textContent = node.description;
        document.querySelector('.skill-level').textContent = node.level;

        // 状态标签
        const statusEl = document.querySelector('.skill-status');
        if (isCompleted) {
            statusEl.textContent = '已完成';
            statusEl.className = 'meta-value skill-status completed';
        } else if (isAvailable) {
            statusEl.textContent = '可学习';
            statusEl.className = 'meta-value skill-status available';
        } else {
            statusEl.textContent = '未解锁';
            statusEl.className = 'meta-value skill-status locked';
        }

        // 前置技能列表
        const prereqsList = document.querySelector('.prerequisites-list');
        prereqsList.innerHTML = '';

        if (node.prerequisites.length === 0) {
            prereqsList.innerHTML = '<li style="border-left-color: #48bb78;">✓ 无前置要求</li>';
        } else {
            node.prerequisites.forEach(preId => {
                const preNode = SkillTreeData.getNodeById(preId);
                const isPreCompleted = completedNodes.includes(preId);
                const li = document.createElement('li');
                li.textContent = preNode.name;
                if (isPreCompleted) {
                    li.classList.add('completed');
                }
                prereqsList.appendChild(li);
            });
        }

        // 显示面板
        this.elements.detailPanel.classList.add('active');
    },

    /**
     * 隐藏详情面板
     */
    hideDetailPanel() {
        this.elements.detailPanel.classList.remove('active');
        this.selectedNode = null;
    },

    /**
     * 显示提示信息
     */
    showToast(message, type = 'info') {
        if (!this.elements.toast) return;

        // 清除之前的类
        this.elements.toast.className = 'toast';
        
        // 添加类型类
        if (type) {
            this.elements.toast.classList.add(type);
        }

        // 设置消息
        this.elements.toast.textContent = message;

        // 显示
        this.elements.toast.classList.add('show');

        // 3秒后自动隐藏
        setTimeout(() => {
            this.elements.toast.classList.remove('show');
        }, 3000);
    },

    /**
     * 放大
     */
    zoomIn() {
        this.zoom.current = Math.min(this.zoom.current + this.zoom.step, this.zoom.max);
        this.applyZoom();
    },

    /**
     * 缩小
     */
    zoomOut() {
        this.zoom.current = Math.max(this.zoom.current - this.zoom.step, this.zoom.min);
        this.applyZoom();
    },

    /**
     * 重置缩放
     */
    resetZoom() {
        this.zoom.current = 1.0;
        this.applyZoom();
    },

    /**
     * 应用缩放
     */
    applyZoom() {
        if (this.elements.wrapper) {
            this.elements.wrapper.style.transform = `scale(${this.zoom.current})`;
        }

        // 更新缩放按钮文字
        if (this.elements.zoomResetBtn) {
            const percentage = Math.round(this.zoom.current * 100);
            this.elements.zoomResetBtn.querySelector('span').textContent = `${percentage}%`;
        }
    },

    /**
     * 初始化拖拽和缩放
     */
    initPanZoom() {
        const container = document.querySelector('.skill-tree-container');
        if (!container) return;

        let isPanning = false;
        let startX = 0;
        let startY = 0;
        let scrollLeft = 0;
        let scrollTop = 0;

        // 鼠标按下
        container.addEventListener('mousedown', (e) => {
            // 只在空白区域或使用中键时启用拖拽
            if (e.button === 1 || (e.button === 0 && e.target === container)) {
                isPanning = true;
                startX = e.pageX - container.offsetLeft;
                startY = e.pageY - container.offsetTop;
                scrollLeft = container.scrollLeft;
                scrollTop = container.scrollTop;
                container.style.cursor = 'grabbing';
                e.preventDefault();
            }
        });

        // 鼠标移动
        container.addEventListener('mousemove', (e) => {
            if (!isPanning) return;
            e.preventDefault();
            const x = e.pageX - container.offsetLeft;
            const y = e.pageY - container.offsetTop;
            const walkX = (x - startX) * 1.5;
            const walkY = (y - startY) * 1.5;
            container.scrollLeft = scrollLeft - walkX;
            container.scrollTop = scrollTop - walkY;
        });

        // 鼠标松开
        const stopPanning = () => {
            isPanning = false;
            container.style.cursor = '';
        };

        container.addEventListener('mouseup', stopPanning);
        container.addEventListener('mouseleave', stopPanning);

        // 触摸支持
        let touchStartX = 0;
        let touchStartY = 0;

        container.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                touchStartX = e.touches[0].pageX - container.offsetLeft;
                touchStartY = e.touches[0].pageY - container.offsetTop;
                scrollLeft = container.scrollLeft;
                scrollTop = container.scrollTop;
            }
        });

        container.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1) {
                e.preventDefault();
                const x = e.touches[0].pageX - container.offsetLeft;
                const y = e.touches[0].pageY - container.offsetTop;
                const walkX = (x - touchStartX) * 2;
                const walkY = (y - touchStartY) * 2;
                container.scrollLeft = scrollLeft - walkX;
                container.scrollTop = scrollTop - walkY;
            }
        }, { passive: false });
    },

    /**
     * 处理键盘快捷键
     */
    handleKeyboard(e) {
        // ESC 关闭详情面板
        if (e.key === 'Escape') {
            this.hideDetailPanel();
            SkillTreeRenderer.clearHighlight();
        }

        // Ctrl/Cmd + Plus 放大
        if ((e.ctrlKey || e.metaKey) && e.key === '=') {
            e.preventDefault();
            this.zoomIn();
        }

        // Ctrl/Cmd + Minus 缩小
        if ((e.ctrlKey || e.metaKey) && e.key === '-') {
            e.preventDefault();
            this.zoomOut();
        }

        // Ctrl/Cmd + 0 重置缩放
        if ((e.ctrlKey || e.metaKey) && e.key === '0') {
            e.preventDefault();
            this.resetZoom();
        }
    },

    /**
     * 处理重置进度
     */
    handleReset() {
        if (confirm('确定要重置所有学习进度吗？此操作不可恢复！')) {
            const success = SkillTreeStorage.clearProgress();
            
            if (success) {
                // 重新渲染
                const completedNodes = SkillTreeStorage.getCompletedNodes();
                SkillTreeRenderer.updateAllNodeStates(completedNodes);
                SkillTreeRenderer.updateConnectionStates(completedNodes);
                this.updateProgressDisplay();
                
                this.showToast('已重置所有进度', 'success');
                this.hideDetailPanel();
            } else {
                this.showToast('重置失败，请重试', 'error');
            }
        }
    },

    /**
     * 更新进度显示
     */
    updateProgressDisplay() {
        const stats = SkillTreeStorage.getStatistics();
        
        // 更新进度文字
        const progressValue = document.querySelector('.progress-value');
        if (progressValue) {
            progressValue.textContent = `${stats.completed} / ${stats.total}`;
        }

        // 更新进度条
        const progressFill = document.querySelector('.progress-fill');
        if (progressFill) {
            progressFill.style.width = `${stats.completionRate}%`;
        }

        // 检查成就
        this.checkAchievements(stats);
    },

    /**
     * 检查成就
     */
    checkAchievements(stats) {
        const achievements = SkillTreeStorage.getAchievements();
        
        // 这里可以显示成就通知
        if (stats.completionRate >= 100 && !this.hasShownMasterAchievement) {
            this.hasShownMasterAchievement = true;
            setTimeout(() => {
                this.showToast('🏆 恭喜！您已成为CTF技能大师！', 'success');
            }, 500);
        }
    },

    /**
     * 居中显示节点
     */
    centerOnNode(nodeId) {
        const nodeEl = document.querySelector(`[data-node-id="${nodeId}"]`);
        const container = document.querySelector('.skill-tree-container');
        
        if (nodeEl && container) {
            const nodeRect = nodeEl.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            
            const scrollLeft = nodeRect.left - containerRect.left - containerRect.width / 2 + nodeRect.width / 2;
            const scrollTop = nodeRect.top - containerRect.top - containerRect.height / 2 + nodeRect.height / 2;
            
            container.scrollTo({
                left: container.scrollLeft + scrollLeft,
                top: container.scrollTop + scrollTop,
                behavior: 'smooth'
            });
        }
    },

    /**
     * 自动滚动到推荐节点
     */
    scrollToRecommendedNode() {
        const recommended = SkillTreeStorage.getNextRecommendedNode();
        if (recommended) {
            this.centerOnNode(recommended.id);
            this.showToast(`推荐学习：${recommended.name}`, 'info');
        }
    }
};

// 导出交互模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SkillTreeInteractions;
}
