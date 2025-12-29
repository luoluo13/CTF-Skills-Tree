/**
 * 主应用模块 - 应用初始化和协调各个模块
 */

const SkillTreeApp = {
    // 应用状态
    isInitialized: false,

    /**
     * 初始化应用
     */
    init() {
        console.log('🚀 Initializing CTF Skill Tree...');

        try {
            // 初始化存储模块
            if (!SkillTreeStorage.init()) {
                console.warn('Storage initialization failed, some features may not work');
            }

            // 加载已完成的节点
            const completedNodes = SkillTreeStorage.getCompletedNodes();
            console.log(`📚 Loaded ${completedNodes.length} completed skills`);

            // 渲染技能树
            SkillTreeRenderer.render(SkillTreeData, completedNodes);
            console.log('🎨 Skill tree rendered');

            // 初始化交互功能
            SkillTreeInteractions.init();
            console.log('✨ Interactions initialized');

            // 更新进度显示
            this.updateUI();

            // 显示欢迎信息
            this.showWelcomeMessage();

            // 标记为已初始化
            this.isInitialized = true;

            console.log('✅ CTF Skill Tree initialized successfully!');
        } catch (error) {
            console.error('❌ Failed to initialize application:', error);
            this.showError('应用初始化失败，请刷新页面重试');
        }
    },

    /**
     * 更新UI显示
     */
    updateUI() {
        // 更新进度显示
        SkillTreeInteractions.updateProgressDisplay();

        // 更新页面标题
        this.updatePageTitle();
    },

    /**
     * 更新页面标题
     */
    updatePageTitle() {
        const stats = SkillTreeStorage.getStatistics();
        document.title = `CTF技能树 - ${stats.completionRate}% 完成`;
    },

    /**
     * 显示欢迎信息
     */
    showWelcomeMessage() {
        const completedNodes = SkillTreeStorage.getCompletedNodes();
        
        if (completedNodes.length === 0) {
            // 新用户欢迎信息
            setTimeout(() => {
                SkillTreeInteractions.showToast('👋 欢迎来到CTF技能树！点击基础节点开始学习', 'success');
            }, 500);

            // 高亮基础节点
            setTimeout(() => {
                const basicNodes = SkillTreeData.getAllNodes().filter(n => 
                    n.position.layer === 0
                );
                basicNodes.forEach(node => {
                    const nodeEl = document.querySelector(`[data-node-id="${node.id}"]`);
                    if (nodeEl) {
                        // 添加脉冲动画
                        nodeEl.style.animation = 'pulse 1s ease-in-out 3';
                        
                        // 动画结束后清除内联样式，恢复正常状态
                        nodeEl.addEventListener('animationend', function handleAnimationEnd() {
                            nodeEl.style.animation = '';
                            nodeEl.removeEventListener('animationend', handleAnimationEnd);
                        });
                    }
                });
            }, 1500);
        } else {
            // 老用户返回信息
            const stats = SkillTreeStorage.getStatistics();
            setTimeout(() => {
                SkillTreeInteractions.showToast(
                    `🎯 欢迎回来！当前进度：${stats.completionRate}%`, 
                    'info'
                );
            }, 500);

            // 推荐下一个学习节点
            const recommended = SkillTreeStorage.getNextRecommendedNode();
            if (recommended) {
                setTimeout(() => {
                    SkillTreeInteractions.showToast(
                        `💡 建议学习：${recommended.name}`,
                        'info'
                    );
                }, 2500);
            }
        }
    },

    /**
     * 显示错误信息
     */
    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #f56565;
            color: white;
            padding: 20px 30px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 500;
            z-index: 10000;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
        `;
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);

        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    },

    /**
     * 导出学习数据
     */
    exportData() {
        try {
            const data = SkillTreeStorage.exportProgress();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ctf-skill-tree-backup-${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            SkillTreeInteractions.showToast('✅ 数据导出成功', 'success');
        } catch (error) {
            console.error('Export failed:', error);
            SkillTreeInteractions.showToast('❌ 数据导出失败', 'error');
        }
    },

    /**
     * 导入学习数据
     */
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const success = SkillTreeStorage.importProgress(event.target.result);
                    if (success) {
                        // 重新渲染
                        const completedNodes = SkillTreeStorage.getCompletedNodes();
                        SkillTreeRenderer.updateAllNodeStates(completedNodes);
                        SkillTreeRenderer.updateConnectionStates(completedNodes);
                        this.updateUI();
                        
                        SkillTreeInteractions.showToast('✅ 数据导入成功', 'success');
                    } else {
                        SkillTreeInteractions.showToast('❌ 数据格式错误', 'error');
                    }
                } catch (error) {
                    console.error('Import failed:', error);
                    SkillTreeInteractions.showToast('❌ 数据导入失败', 'error');
                }
            };
            reader.readAsText(file);
        };
        
        input.click();
    },

    /**
     * 获取应用统计信息
     */
    getStatistics() {
        const stats = SkillTreeStorage.getStatistics();
        const achievements = SkillTreeStorage.getAchievements();
        const recommended = SkillTreeStorage.getNextRecommendedNode();
        
        return {
            ...stats,
            achievements: achievements.length,
            nextRecommended: recommended ? recommended.name : null,
            lastUpdate: SkillTreeStorage.getLastUpdateTime()
        };
    },

    /**
     * 打印学习报告
     */
    printReport() {
        const stats = this.getStatistics();
        const completedNodes = SkillTreeStorage.getCompletedNodes();
        const completedSkills = completedNodes.map(id => 
            SkillTreeData.getNodeById(id)
        );

        console.log('='.repeat(50));
        console.log('📊 CTF技能树学习报告');
        console.log('='.repeat(50));
        console.log(`总技能数：${stats.total}`);
        console.log(`已完成：${stats.completed}`);
        console.log(`可学习：${stats.available}`);
        console.log(`未解锁：${stats.locked}`);
        console.log(`完成率：${stats.completionRate}%`);
        console.log(`获得成就：${stats.achievements}个`);
        console.log(`下一个推荐：${stats.nextRecommended || '无'}`);
        console.log('\n已完成的技能：');
        completedSkills.forEach((skill, index) => {
            console.log(`  ${index + 1}. ${skill.icon} ${skill.name} (${skill.level})`);
        });
        console.log('='.repeat(50));
    },

    /**
     * 重新加载应用
     */
    reload() {
        const completedNodes = SkillTreeStorage.getCompletedNodes();
        SkillTreeRenderer.render(SkillTreeData, completedNodes);
        this.updateUI();
        SkillTreeInteractions.showToast('🔄 已刷新', 'success');
    },

    /**
     * 显示帮助信息
     */
    showHelp() {
        const helpMessage = `
🎯 CTF技能树使用指南

基本操作：
• 左键点击：完成/取消完成技能
• 右键点击：查看技能详情
• 鼠标拖拽：移动视图
• 滚轮：滚动视图
• Ctrl+滚轮：缩放视图

快捷键：
• ESC：关闭面板/取消高亮
• Ctrl/Cmd + +：放大
• Ctrl/Cmd + -：缩小
• Ctrl/Cmd + 0：重置缩放

技能状态：
🔒 灰色：未解锁（需要完成前置技能）
🔓 蓝色：可学习（前置技能已完成）
✅ 绿色：已完成

提示：
• 从基础技能开始学习
• 查看技能详情了解学习路径
• 进度会自动保存到浏览器
• 可以随时重置进度重新开始
        `.trim();

        alert(helpMessage);
    }
};

// ==================== 全局API ====================

// 在控制台提供便捷的调试接口
window.SkillTree = {
    // 导出数据
    export: () => SkillTreeApp.exportData(),
    
    // 导入数据
    import: () => SkillTreeApp.importData(),
    
    // 重置进度
    reset: () => SkillTreeInteractions.handleReset(),
    
    // 显示统计
    stats: () => {
        const stats = SkillTreeApp.getStatistics();
        console.table(stats);
        return stats;
    },
    
    // 打印报告
    report: () => SkillTreeApp.printReport(),
    
    // 重新加载
    reload: () => SkillTreeApp.reload(),
    
    // 显示帮助
    help: () => SkillTreeApp.showHelp(),
    
    // 完成指定技能
    complete: (nodeId) => {
        const node = SkillTreeData.getNodeById(nodeId);
        if (node) {
            SkillTreeStorage.addCompletedNode(nodeId);
            const completedNodes = SkillTreeStorage.getCompletedNodes();
            SkillTreeRenderer.updateAllNodeStates(completedNodes);
            SkillTreeRenderer.updateConnectionStates(completedNodes);
            SkillTreeApp.updateUI();
            console.log(`✅ Completed: ${node.name}`);
        } else {
            console.error(`❌ Node not found: ${nodeId}`);
        }
    },
    
    // 查看技能详情
    view: (nodeId) => {
        const node = SkillTreeData.getNodeById(nodeId);
        if (node) {
            console.log(node);
            SkillTreeInteractions.showNodeDetail(nodeId);
        } else {
            console.error(`❌ Node not found: ${nodeId}`);
        }
    },
    
    // 获取学习路径
    path: (nodeId) => {
        const path = SkillTreeData.getLearningPath(nodeId);
        console.log('学习路径：');
        path.forEach((node, index) => {
            console.log(`  ${index + 1}. ${node.icon} ${node.name}`);
        });
        return path;
    },
    
    // 列出所有技能
    list: () => {
        const nodes = SkillTreeData.getAllNodes();
        console.table(nodes.map(n => ({
            ID: n.id,
            名称: n.name,
            图标: n.icon,
            难度: n.level,
            层级: n.position.layer
        })));
        return nodes;
    }
};

// ==================== 应用启动 ====================

// DOM加载完成后初始化应用
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        SkillTreeApp.init();
    });
} else {
    SkillTreeApp.init();
}

// 控制台提示
console.log('%c🛡️ CTF技能树', 'font-size: 24px; font-weight: bold; color: #667eea;');
console.log('%c在控制台输入 SkillTree.help() 查看可用命令', 'color: #94a3b8;');
