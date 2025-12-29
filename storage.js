/**
 * 状态管理模块 - 负责数据持久化
 * 使用localStorage保存学习进度
 */

const SkillTreeStorage = {
    // 存储键名
    STORAGE_KEY: 'ctf_skill_tree_progress',
    
    // 版本号（用于数据迁移）
    VERSION: '1.0.0',

    /**
     * 初始化存储
     */
    init() {
        // 检查localStorage是否可用
        if (!this.isLocalStorageAvailable()) {
            console.warn('localStorage is not available');
            return false;
        }

        // 检查数据版本
        this.checkVersion();

        return true;
    },

    /**
     * 检查localStorage是否可用
     */
    isLocalStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    },

    /**
     * 检查并处理数据版本
     */
    checkVersion() {
        const data = this.loadData();
        if (data && data.version !== this.VERSION) {
            // 如果版本不匹配，可以在这里进行数据迁移
            console.log(`Migrating data from version ${data.version} to ${this.VERSION}`);
            this.migrate(data);
        }
    },

    /**
     * 数据迁移
     */
    migrate(oldData) {
        // 保留已完成的节点
        const completedNodes = oldData.completedNodes || [];
        this.saveData({
            version: this.VERSION,
            completedNodes: completedNodes,
            lastUpdate: Date.now()
        });
    },

    /**
     * 加载数据
     */
    loadData() {
        try {
            const jsonStr = localStorage.getItem(this.STORAGE_KEY);
            if (!jsonStr) {
                return this.getDefaultData();
            }
            return JSON.parse(jsonStr);
        } catch (e) {
            console.error('Failed to load data:', e);
            return this.getDefaultData();
        }
    },

    /**
     * 保存数据
     */
    saveData(data) {
        try {
            const jsonStr = JSON.stringify(data);
            localStorage.setItem(this.STORAGE_KEY, jsonStr);
            return true;
        } catch (e) {
            console.error('Failed to save data:', e);
            return false;
        }
    },

    /**
     * 获取默认数据
     */
    getDefaultData() {
        return {
            version: this.VERSION,
            completedNodes: [],
            lastUpdate: Date.now()
        };
    },

    /**
     * 获取已完成的节点列表
     */
    getCompletedNodes() {
        const data = this.loadData();
        return data.completedNodes || [];
    },

    /**
     * 添加已完成的节点
     */
    addCompletedNode(nodeId) {
        const data = this.loadData();
        
        // 避免重复添加
        if (!data.completedNodes.includes(nodeId)) {
            data.completedNodes.push(nodeId);
            data.lastUpdate = Date.now();
            return this.saveData(data);
        }
        
        return true;
    },

    /**
     * 移除已完成的节点（级联取消所有依赖它的后续节点）
     */
    removeCompletedNode(nodeId) {
        const data = this.loadData();
        const index = data.completedNodes.indexOf(nodeId);
        
        if (index > -1) {
            // 获取所有需要级联取消的后续节点
            const cascadeNodes = SkillTreeData.getAllDependentsRecursive(
                nodeId, 
                data.completedNodes
            );
            
            // 移除当前节点
            data.completedNodes.splice(index, 1);
            
            // 级联移除所有依赖节点
            cascadeNodes.forEach(depId => {
                const depIndex = data.completedNodes.indexOf(depId);
                if (depIndex > -1) {
                    data.completedNodes.splice(depIndex, 1);
                }
            });
            
            data.lastUpdate = Date.now();
            
            // 返回被取消的节点列表（包括当前节点和级联节点）
            return {
                success: this.saveData(data),
                canceledNodes: [nodeId, ...cascadeNodes]
            };
        }
        
        return { success: true, canceledNodes: [] };
    },

    /**
     * 检查节点是否已完成
     */
    isNodeCompleted(nodeId) {
        const completedNodes = this.getCompletedNodes();
        return completedNodes.includes(nodeId);
    },

    /**
     * 切换节点完成状态
     * 完成时：添加节点
     * 取消时：级联取消所有依赖它的后续节点
     */
    toggleNodeCompletion(nodeId) {
        if (this.isNodeCompleted(nodeId)) {
            return this.removeCompletedNode(nodeId);
        } else {
            const success = this.addCompletedNode(nodeId);
            return { success, canceledNodes: [] };
        }
    },

    /**
     * 清除所有进度
     */
    clearProgress() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
            return true;
        } catch (e) {
            console.error('Failed to clear progress:', e);
            return false;
        }
    },

    /**
     * 重置为默认数据
     */
    reset() {
        return this.saveData(this.getDefaultData());
    },

    /**
     * 导出进度数据（用于备份）
     */
    exportProgress() {
        const data = this.loadData();
        const exportData = {
            ...data,
            exportTime: Date.now(),
            appVersion: this.VERSION
        };
        return JSON.stringify(exportData, null, 2);
    },

    /**
     * 导入进度数据（用于恢复）
     */
    importProgress(jsonStr) {
        try {
            const data = JSON.parse(jsonStr);
            
            // 验证数据格式
            if (!data.completedNodes || !Array.isArray(data.completedNodes)) {
                throw new Error('Invalid data format');
            }

            // 验证节点ID有效性
            const validNodeIds = SkillTreeData.getAllNodes().map(n => n.id);
            const validCompletedNodes = data.completedNodes.filter(id => 
                validNodeIds.includes(id)
            );

            // 保存数据
            return this.saveData({
                version: this.VERSION,
                completedNodes: validCompletedNodes,
                lastUpdate: Date.now()
            });
        } catch (e) {
            console.error('Failed to import progress:', e);
            return false;
        }
    },

    /**
     * 获取进度统计
     */
    getStatistics() {
        const completedNodes = this.getCompletedNodes();
        return SkillTreeData.getStatistics(completedNodes);
    },

    /**
     * 获取最后更新时间
     */
    getLastUpdateTime() {
        const data = this.loadData();
        return data.lastUpdate || null;
    },

    /**
     * 获取学习时长（简单估算）
     */
    getEstimatedLearningTime() {
        const data = this.loadData();
        if (!data.lastUpdate) return 0;
        
        const firstUpdate = data.firstUpdate || data.lastUpdate;
        const now = Date.now();
        const days = Math.floor((now - firstUpdate) / (1000 * 60 * 60 * 24));
        
        return days;
    },

    /**
     * 批量完成节点
     */
    completeMultipleNodes(nodeIds) {
        const data = this.loadData();
        
        nodeIds.forEach(nodeId => {
            if (!data.completedNodes.includes(nodeId)) {
                data.completedNodes.push(nodeId);
            }
        });
        
        data.lastUpdate = Date.now();
        return this.saveData(data);
    },

    /**
     * 批量移除节点
     */
    removeMultipleNodes(nodeIds) {
        const data = this.loadData();
        
        data.completedNodes = data.completedNodes.filter(id => 
            !nodeIds.includes(id)
        );
        
        data.lastUpdate = Date.now();
        return this.saveData(data);
    },

    /**
     * 获取完成率
     */
    getCompletionRate() {
        const stats = this.getStatistics();
        return parseFloat(stats.completionRate);
    },

    /**
     * 检查是否完成某个层级的所有技能
     */
    isLayerCompleted(layerNumber) {
        const completedNodes = this.getCompletedNodes();
        const layerNodes = SkillTreeData.getAllNodes().filter(node => 
            node.position.layer === layerNumber
        );
        
        return layerNodes.every(node => 
            completedNodes.includes(node.id)
        );
    },

    /**
     * 获取下一个建议学习的节点
     */
    getNextRecommendedNode() {
        const completedNodes = this.getCompletedNodes();
        const allNodes = SkillTreeData.getAllNodes();
        
        // 找出所有可解锁的节点
        const availableNodes = allNodes.filter(node => {
            const checkResult = SkillTreeData.checkCanUnlock(node.id, completedNodes);
            return checkResult.canUnlock && !completedNodes.includes(node.id);
        });
        
        // 按层级排序，优先推荐低层级的
        availableNodes.sort((a, b) => {
            if (a.position.layer !== b.position.layer) {
                return a.position.layer - b.position.layer;
            }
            return a.position.index - b.position.index;
        });
        
        return availableNodes[0] || null;
    },

    /**
     * 获取成就信息
     */
    getAchievements() {
        const completedNodes = this.getCompletedNodes();
        const stats = this.getStatistics();
        const achievements = [];

        // 入门成就
        if (completedNodes.length >= 1) {
            achievements.push({
                name: '初窥门径',
                description: '完成第一个技能',
                achieved: true
            });
        }

        // 基础成就
        if (this.isLayerCompleted(0)) {
            achievements.push({
                name: '基础扎实',
                description: '完成所有基础技能',
                achieved: true
            });
        }

        // 进阶成就
        if (stats.completed >= 10) {
            achievements.push({
                name: '十项全能',
                description: '完成10个技能',
                achieved: true
            });
        }

        // 专家成就
        if (stats.completed >= 15) {
            achievements.push({
                name: '安全专家',
                description: '完成15个技能',
                achieved: true
            });
        }

        // 大师成就
        if (stats.completionRate >= 100) {
            achievements.push({
                name: '技能大师',
                description: '完成所有技能',
                achieved: true
            });
        }

        return achievements;
    }
};

// 导出存储模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SkillTreeStorage;
}
