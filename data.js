/**
 * 数据模块 - 定义CTF技能树的完整数据结构
 * 包含所有技能节点、依赖关系和布局信息
 */

const SkillTreeData = {
    /**
     * 技能节点数据 - 细化版
     * id: 唯一标识符
     * name: 技能名称
     * icon: 图标（emoji）
     * description: 详细描述
     * level: 难度等级
     * prerequisites: 前置技能ID数组
     * position: 布局位置 {layer, index}
     */
    nodes: [
        // ============ 第0层：计算机基础 ============
        {
            id: 'computer-basics',
            name: '计算机组成原理',
            icon: '💻',
            description: '学习计算机硬件组成、CPU工作原理、内存管理、存储体系。理解冯诺依曼架构、指令集、总线系统。这是理解底层安全的基础。',
            level: '入门',
            prerequisites: [],
            position: { layer: 0, index: 0 }
        },
        {
            id: 'os-basics',
            name: '操作系统基础',
            icon: '🖥️',
            description: '学习进程与线程、内存管理、文件系统、I/O管理。理解操作系统如何管理硬件资源，掌握Linux和Windows基本命令。',
            level: '入门',
            prerequisites: ['computer-basics'],
            position: { layer: 0, index: 1 }
        },
        {
            id: 'data-structures',
            name: '数据结构与算法',
            icon: '📊',
            description: '学习常用数据结构（数组、链表、栈、队列、树、图）和基本算法（排序、搜索）。为编程和漏洞分析打下基础。',
            level: '入门',
            prerequisites: [],
            position: { layer: 0, index: 2 }
        },

        // ============ 第1层：编程基础 ============
        {
            id: 'python-basic',
            name: 'Python编程',
            icon: '🐍',
            description: '学习Python语法、面向对象编程、常用库（requests、re、json）。Python是CTF和渗透测试中最常用的脚本语言。',
            level: '入门',
            prerequisites: ['data-structures'],
            position: { layer: 1, index: 0 }
        },
        {
            id: 'c-programming',
            name: 'C语言编程',
            icon: '©️',
            description: '学习C语言语法、指针、内存管理、文件操作。C语言是理解底层漏洞的关键，为PWN和逆向打基础。',
            level: '入门',
            prerequisites: ['data-structures', 'os-basics'],
            position: { layer: 1, index: 1 }
        },
        {
            id: 'shell-scripting',
            name: 'Shell脚本',
            icon: '🐚',
            description: '学习Bash脚本编写、管道、重定向、正则表达式。Shell是Linux环境下自动化的重要工具。',
            level: '入门',
            prerequisites: ['os-basics'],
            position: { layer: 1, index: 2 }
        },

        // ============ 第2层：网络基础 ============
        {
            id: 'network-protocols',
            name: '网络协议基础',
            icon: '🌐',
            description: '学习TCP/IP协议栈、OSI七层模型、IP地址与子网划分、DNS、DHCP。理解网络通信的基本原理。',
            level: '入门',
            prerequisites: ['computer-basics'],
            position: { layer: 2, index: 0 }
        },
        {
            id: 'http-protocol',
            name: 'HTTP协议详解',
            icon: '📡',
            description: '深入学习HTTP请求/响应格式、HTTP方法、状态码、Cookie、Session。掌握抓包工具Wireshark和Burp Suite的基本使用。',
            level: '入门',
            prerequisites: ['network-protocols'],
            position: { layer: 2, index: 1 }
        },
        {
            id: 'web-basics',
            name: 'Web开发基础',
            icon: '🌍',
            description: '学习HTML、CSS、JavaScript基础、前后端交互。理解Web应用的工作原理，为Web安全打基础。',
            level: '入门',
            prerequisites: ['http-protocol', 'python-basic'],
            position: { layer: 2, index: 2 }
        },

        // ============ 第3层：Web安全基础 ============
        {
            id: 'sql-injection',
            name: 'SQL注入',
            icon: '💉',
            description: '学习SQL注入原理、各种注入类型（数字型、字符型、盲注）、SQLMap工具使用。掌握手工注入和绕过技巧。',
            level: '中级',
            prerequisites: ['web-basics'],
            position: { layer: 3, index: 0 }
        },
        {
            id: 'xss',
            name: 'XSS跨站脚本',
            icon: '⚡',
            description: '学习反射型、存储型、DOM型XSS的原理和利用。掌握XSS Payload构造、Cookie窃取、钓鱼攻击。',
            level: '中级',
            prerequisites: ['web-basics'],
            position: { layer: 3, index: 1 }
        },
        {
            id: 'file-upload',
            name: '文件上传漏洞',
            icon: '📤',
            description: '学习文件上传漏洞原理、MIME类型检测绕过、文件名解析漏洞、WebShell上传。掌握各种绕过技巧。',
            level: '中级',
            prerequisites: ['web-basics'],
            position: { layer: 3, index: 2 }
        },
        {
            id: 'command-injection',
            name: '命令注入',
            icon: '⌨️',
            description: '学习命令注入漏洞原理、命令拼接、管道符利用、绕过过滤。理解系统命令执行的危险性。',
            level: '中级',
            prerequisites: ['web-basics', 'shell-scripting'],
            position: { layer: 3, index: 3 }
        },

        // ============ 第4层：密码学基础 ============
        {
            id: 'crypto-basic',
            name: '密码学基础',
            icon: '🔐',
            description: '学习密码学基本概念、加密解密、编码（Base64、URL编码）。理解对称加密和非对称加密的区别。',
            level: '中级',
            prerequisites: ['python-basic'],
            position: { layer: 4, index: 0 }
        },
        {
            id: 'hash-algorithms',
            name: '哈希算法',
            icon: '#️⃣',
            description: '学习MD5、SHA系列哈希算法的原理和应用。掌握哈希碰撞、彩虹表攻击、密码爆破技术。',
            level: '中级',
            prerequisites: ['crypto-basic'],
            position: { layer: 4, index: 1 }
        },
        {
            id: 'encryption',
            name: '加密算法',
            icon: '🔒',
            description: '学习AES、DES、RSA、ECC等加密算法。理解加密模式（ECB、CBC）、填充攻击、RSA数学原理。',
            level: '中级',
            prerequisites: ['crypto-basic', 'c-programming'],
            position: { layer: 4, index: 2 }
        },

        // ============ 第5层：逆向工程基础 ============
        {
            id: 'assembly',
            name: '汇编语言',
            icon: '⚙️',
            description: '学习x86/x64汇编语言、寄存器、寻址方式、常见指令。掌握函数调用约定、栈帧结构。',
            level: '中级',
            prerequisites: ['c-programming', 'os-basics'],
            position: { layer: 5, index: 0 }
        },
        {
            id: 'binary-format',
            name: '可执行文件格式',
            icon: '📦',
            description: '学习PE（Windows）和ELF（Linux）文件格式、段与节、重定位、动态链接。理解程序加载过程。',
            level: '中级',
            prerequisites: ['assembly'],
            position: { layer: 5, index: 1 }
        },
        {
            id: 'debugging',
            name: '调试技术',
            icon: '🐛',
            description: '学习GDB、OllyDbg、x64dbg等调试器的使用。掌握断点、单步执行、内存查看、寄存器修改技术。',
            level: '中级',
            prerequisites: ['assembly', 'binary-format'],
            position: { layer: 5, index: 2 }
        },
        {
            id: 'static-analysis',
            name: '静态分析',
            icon: '🔬',
            description: '学习IDA Pro的使用、函数识别、控制流分析、交叉引用。掌握反编译代码的阅读和理解。',
            level: '高级',
            prerequisites: ['debugging'],
            position: { layer: 5, index: 3 }
        },

        // ============ 第6层：系统安全 ============
        {
            id: 'linux-security',
            name: 'Linux权限管理',
            icon: '🐧',
            description: '学习Linux用户与组、文件权限（rwx）、SUID/SGID、sudo配置。掌握基本的权限提升方法。',
            level: '中级',
            prerequisites: ['os-basics', 'shell-scripting'],
            position: { layer: 6, index: 0 }
        },
        {
            id: 'windows-security',
            name: 'Windows权限管理',
            icon: '🪟',
            description: '学习Windows用户管理、ACL访问控制、组策略、UAC。理解Windows安全机制和提权技术。',
            level: '中级',
            prerequisites: ['os-basics'],
            position: { layer: 6, index: 1 }
        },
        {
            id: 'privilege-escalation',
            name: '权限提升',
            icon: '⬆️',
            description: '学习Linux和Windows常见提权漏洞、内核漏洞利用、第三方软件提权。掌握提权后的权限维持技术。',
            level: '高级',
            prerequisites: ['linux-security', 'windows-security'],
            position: { layer: 6, index: 2 }
        },

        // ============ 第7层：Web渗透进阶 ============
        {
            id: 'web-recon',
            name: 'Web信息收集',
            icon: '🔍',
            description: '学习子域名枚举、端口扫描、目录爆破、指纹识别。掌握Google Hacking、FOFA、Shodan等工具。',
            level: '中级',
            prerequisites: ['http-protocol', 'shell-scripting'],
            position: { layer: 7, index: 0 }
        },
        {
            id: 'burpsuite',
            name: 'Burp Suite进阶',
            icon: '🎯',
            description: '深入学习Burp Suite的高级功能：Intruder、Repeater、Scanner、插件开发。掌握Web渗透测试流程。',
            level: '高级',
            prerequisites: ['sql-injection', 'xss', 'file-upload', 'web-recon'],
            position: { layer: 7, index: 1 }
        },
        {
            id: 'ssrf-xxe',
            name: 'SSRF与XXE',
            icon: '🔄',
            description: '学习SSRF（服务端请求伪造）和XXE（XML外部实体注入）的原理和利用。掌握内网探测、文件读取技术。',
            level: '高级',
            prerequisites: ['web-basics'],
            position: { layer: 7, index: 2 }
        },
        {
            id: 'deserialization',
            name: '反序列化漏洞',
            icon: '📦',
            description: '学习Java、PHP、Python反序列化漏洞原理。掌握Gadget Chain构造、RCE利用技术。',
            level: '高级',
            prerequisites: ['command-injection'],
            position: { layer: 7, index: 3 }
        },

        // ============ 第8层：PWN基础 ============
        {
            id: 'buffer-overflow',
            name: '栈溢出',
            icon: '💥',
            description: '学习栈溢出原理、返回地址劫持、Shellcode编写。掌握基本的栈溢出利用技术。',
            level: '高级',
            prerequisites: ['assembly', 'debugging', 'c-programming'],
            position: { layer: 8, index: 0 }
        },
        {
            id: 'format-string',
            name: '格式化字符串',
            icon: '📝',
            description: '学习格式化字符串漏洞原理、任意地址读写、GOT表劫持。掌握%n、%p等格式化符的利用。',
            level: '高级',
            prerequisites: ['buffer-overflow'],
            position: { layer: 8, index: 1 }
        },
        {
            id: 'heap-overflow',
            name: '堆溢出',
            icon: '🗑️',
            description: '学习堆内存管理（malloc/free）、堆溢出原理、UAF（Use After Free）。掌握堆风水技术。',
            level: '专家',
            prerequisites: ['buffer-overflow'],
            position: { layer: 8, index: 2 }
        },
        {
            id: 'rop',
            name: 'ROP链构造',
            icon: '⛓️',
            description: '学习ROP（Return-Oriented Programming）原理、Gadget查找、ROP链构造。绕过DEP/NX保护。',
            level: '专家',
            prerequisites: ['buffer-overflow', 'static-analysis'],
            position: { layer: 8, index: 3 }
        },

        // ============ 第9层：移动安全 ============
        {
            id: 'android-basics',
            name: 'Android基础',
            icon: '🤖',
            description: '学习Android应用结构、四大组件、APK打包流程、AndroidManifest文件。理解Android安全模型。',
            level: '中级',
            prerequisites: ['python-basic'],
            position: { layer: 9, index: 0 }
        },
        {
            id: 'apk-reverse',
            name: 'APK逆向',
            icon: '📱',
            description: '学习APK反编译、Smali语法、jadx使用、代码混淆与反混淆。掌握Android应用的静态分析。',
            level: '高级',
            prerequisites: ['android-basics', 'static-analysis'],
            position: { layer: 9, index: 1 }
        },
        {
            id: 'android-dynamic',
            name: 'Android动态调试',
            icon: '🔧',
            description: '学习Frida框架、Xposed框架、动态Hook技术。掌握SO文件分析、反调试绕过。',
            level: '高级',
            prerequisites: ['apk-reverse', 'debugging'],
            position: { layer: 9, index: 2 }
        },

        // ============ 第10层：取证分析 ============
        {
            id: 'disk-forensics',
            name: '磁盘取证',
            icon: '💿',
            description: '学习文件系统取证、已删除文件恢复、分区分析。掌握FTK、EnCase等取证工具。',
            level: '高级',
            prerequisites: ['os-basics'],
            position: { layer: 10, index: 0 }
        },
        {
            id: 'memory-forensics',
            name: '内存取证',
            icon: '🧠',
            description: '学习内存镜像获取、Volatility工具使用、进程分析、恶意代码检测。掌握内存取证技术。',
            level: '高级',
            prerequisites: ['os-basics', 'debugging'],
            position: { layer: 10, index: 1 }
        },
        {
            id: 'network-forensics',
            name: '网络取证',
            icon: '🕸️',
            description: '学习流量包分析、协议还原、恶意流量识别。掌握Wireshark高级用法、流量重放技术。',
            level: '高级',
            prerequisites: ['network-protocols', 'http-protocol'],
            position: { layer: 10, index: 2 }
        },
        {
            id: 'log-analysis',
            name: '日志分析',
            icon: '📋',
            description: '学习Web日志、系统日志、安全日志分析。掌握ELK Stack、Splunk等日志分析平台。',
            level: '高级',
            prerequisites: ['linux-security', 'windows-security'],
            position: { layer: 10, index: 3 }
        },

        // ============ 第11层：高级Web攻防 ============
        {
            id: 'waf-bypass',
            name: 'WAF绕过',
            icon: '🚧',
            description: '学习WAF工作原理、SQL注入WAF绕过、XSS WAF绕过、各种编码和混淆技术。',
            level: '专家',
            prerequisites: ['burpsuite', 'sql-injection', 'xss'],
            position: { layer: 11, index: 0 }
        },
        {
            id: 'template-injection',
            name: '模板注入',
            icon: '🎨',
            description: '学习SSTI（服务端模板注入）原理，Jinja2、Twig、FreeMarker等模板引擎的利用。',
            level: '专家',
            prerequisites: ['deserialization'],
            position: { layer: 11, index: 1 }
        },
        {
            id: 'rce-techniques',
            name: 'RCE高级技巧',
            icon: '💻',
            description: '学习各种RCE（远程代码执行）技巧：无回显命令执行、反弹Shell、内存马注入。',
            level: '专家',
            prerequisites: ['command-injection', 'deserialization'],
            position: { layer: 11, index: 2 }
        },

        // ============ 第12层：高级PWN ============
        {
            id: 'shellcode-dev',
            name: 'Shellcode开发',
            icon: '🐚',
            description: '学习Shellcode编写、系统调用、避免空字节、alphanumeric shellcode。掌握各平台Shellcode开发。',
            level: '专家',
            prerequisites: ['buffer-overflow', 'assembly'],
            position: { layer: 12, index: 0 }
        },
        {
            id: 'bypass-protections',
            name: '保护机制绕过',
            icon: '🛡️',
            description: '学习ASLR、PIE、RELRO、Stack Canary等保护机制的绕过技术。掌握信息泄露利用。',
            level: '专家',
            prerequisites: ['rop', 'heap-overflow'],
            position: { layer: 12, index: 1 }
        },
        {
            id: 'kernel-exploit',
            name: '内核漏洞利用',
            icon: '⚡',
            description: '学习Linux/Windows内核架构、内核调试、内核漏洞利用。掌握提权到root/system权限。',
            level: '专家',
            prerequisites: ['privilege-escalation', 'bypass-protections'],
            position: { layer: 12, index: 2 }
        },

        // ============ 第13层：IoT安全 ============
        {
            id: 'firmware-analysis',
            name: '固件分析',
            icon: '📡',
            description: '学习固件提取、固件解包、文件系统分析、固件模拟。掌握binwalk、firmadyne等工具。',
            level: '专家',
            prerequisites: ['static-analysis', 'linux-security'],
            position: { layer: 13, index: 0 }
        },
        {
            id: 'hardware-hacking',
            name: '硬件渗透',
            icon: '🔌',
            description: '学习UART、JTAG调试接口、SPI Flash读取、硬件调试。掌握硬件层面的安全测试。',
            level: '专家',
            prerequisites: ['firmware-analysis'],
            position: { layer: 13, index: 1 }
        },
        {
            id: 'wireless-security',
            name: '无线安全',
            icon: '📶',
            description: '学习WiFi安全（WPA/WPA2破解）、蓝牙安全、Zigbee协议分析。掌握无线渗透测试。',
            level: '专家',
            prerequisites: ['network-protocols'],
            position: { layer: 13, index: 2 }
        },

        // ============ 第14层：内网渗透 ============
        {
            id: 'intranet-recon',
            name: '内网信息收集',
            icon: '🔎',
            description: '学习内网主机发现、端口扫描、服务识别、域信息收集。掌握内网渗透的第一步。',
            level: '专家',
            prerequisites: ['web-recon', 'privilege-escalation'],
            position: { layer: 14, index: 0 }
        },
        {
            id: 'lateral-movement',
            name: '横向移动',
            icon: '↔️',
            description: '学习PTH、PTT、PTK等横向移动技术、WMI、PSExec、SMB利用。掌握内网扩大战果技术。',
            level: '专家',
            prerequisites: ['intranet-recon', 'windows-security'],
            position: { layer: 14, index: 1 }
        },
        {
            id: 'domain-penetration',
            name: '域渗透',
            icon: '🏰',
            description: '学习Active Directory原理、Kerberos协议、Golden Ticket、Silver Ticket、DCSync攻击。',
            level: '大师',
            prerequisites: ['lateral-movement'],
            position: { layer: 14, index: 2 }
        },

        // ============ 第15层：威胁情报与防御 ============
        {
            id: 'malware-analysis',
            name: '恶意软件分析',
            icon: '🦠',
            description: '学习恶意软件分类、行为分析、静态与动态分析、沙箱技术。掌握恶意代码分析能力。',
            level: '专家',
            prerequisites: ['static-analysis', 'debugging', 'memory-forensics'],
            position: { layer: 15, index: 0 }
        },
        {
            id: 'threat-hunting',
            name: '威胁狩猎',
            icon: '🎣',
            description: '学习威胁狩猎方法论、IoC提取、YARA规则编写、APT组织追踪技术。',
            level: '专家',
            prerequisites: ['malware-analysis', 'log-analysis'],
            position: { layer: 15, index: 1 }
        },
        {
            id: 'incident-response',
            name: '应急响应',
            icon: '🚨',
            description: '学习应急响应流程、入侵检测、病毒查杀、溯源分析、安全加固。掌握事件处置能力。',
            level: '大师',
            prerequisites: ['threat-hunting', 'network-forensics'],
            position: { layer: 15, index: 2 }
        },

        // ============ 第16层：终极技能 ============
        {
            id: 'red-team-ops',
            name: '红队行动',
            icon: '🔴',
            description: '综合运用所有攻击技术执行完整红队行动。包括社工、钓鱼、供应链攻击、持久化、痕迹清除。',
            level: '大师',
            prerequisites: ['domain-penetration', 'rce-techniques', 'bypass-protections'],
            position: { layer: 16, index: 0 }
        },
        {
            id: 'blue-team-ops',
            name: '蓝队防御',
            icon: '🔵',
            description: '建立完整防御体系：SIEM部署、SOC运营、EDR配置、零信任架构。设计企业级安全方案。',
            level: '大师',
            prerequisites: ['incident-response', 'threat-hunting'],
            position: { layer: 16, index: 1 }
        },
        {
            id: 'vuln-research',
            name: '漏洞研究',
            icon: '🔬',
            description: '学习0day挖掘、Fuzzing技术、符号执行、污点分析。掌握前沿漏洞挖掘技术。',
            level: '大师',
            prerequisites: ['kernel-exploit', 'malware-analysis'],
            position: { layer: 16, index: 2 }
        },
        {
            id: 'security-tools-dev',
            name: '安全工具开发',
            icon: '🛠️',
            description: '开发自己的安全工具：扫描器、Fuzz工具、后渗透框架。为社区贡献创新工具。',
            level: '大师',
            prerequisites: ['python-basic', 'c-programming', 'vuln-research'],
            position: { layer: 16, index: 3 }
        }
    ],

    /**
     * 获取所有节点
     */
    getAllNodes() {
        return this.nodes;
    },

    /**
     * 根据ID获取节点
     */
    getNodeById(id) {
        return this.nodes.find(node => node.id === id);
    },

    /**
     * 获取节点的前置技能列表
     */
    getPrerequisites(nodeId) {
        const node = this.getNodeById(nodeId);
        if (!node) return [];
        return node.prerequisites.map(preId => this.getNodeById(preId));
    },

    /**
     * 获取节点的后续技能列表
     */
    getDependents(nodeId) {
        return this.nodes.filter(node => 
            node.prerequisites.includes(nodeId)
        );
    },

    /**
     * 递归获取所有依赖某个节点的后续节点（包括间接依赖）
     * 返回所有需要级联取消的节点ID数组
     */
    getAllDependentsRecursive(nodeId, completedNodes = []) {
        const allDependents = new Set();
        const visited = new Set();

        const findDependents = (currentId) => {
            if (visited.has(currentId)) return;
            visited.add(currentId);

            // 找出直接依赖当前节点的所有节点
            const directDependents = this.getDependents(currentId);
            
            directDependents.forEach(node => {
                // 只处理已完成的节点
                if (completedNodes.includes(node.id)) {
                    allDependents.add(node.id);
                    // 递归查找这个节点的依赖
                    findDependents(node.id);
                }
            });
        };

        findDependents(nodeId);
        return Array.from(allDependents);
    },

    /**
     * 检查节点是否可以解锁
     * 返回 { canUnlock: boolean, missingPrereqs: array }
     */
    checkCanUnlock(nodeId, completedNodes) {
        const node = this.getNodeById(nodeId);
        if (!node) return { canUnlock: false, missingPrereqs: [] };

        const missingPrereqs = node.prerequisites.filter(
            preId => !completedNodes.includes(preId)
        );

        return {
            canUnlock: missingPrereqs.length === 0,
            missingPrereqs: missingPrereqs.map(id => this.getNodeById(id))
        };
    },

    /**
     * 获取布局信息
     * 返回每层的节点数和总层数
     */
    getLayoutInfo() {
        const layers = {};
        this.nodes.forEach(node => {
            const layer = node.position.layer;
            if (!layers[layer]) {
                layers[layer] = [];
            }
            layers[layer].push(node);
        });

        return {
            totalLayers: Object.keys(layers).length,
            layers: layers,
            maxNodesInLayer: Math.max(...Object.values(layers).map(l => l.length))
        };
    },

    /**
     * 获取所有连接关系
     * 返回 [{from: nodeId, to: nodeId}, ...]
     */
    getConnections() {
        const connections = [];
        this.nodes.forEach(node => {
            node.prerequisites.forEach(preId => {
                connections.push({
                    from: preId,
                    to: node.id
                });
            });
        });
        return connections;
    },

    /**
     * 获取节点的学习路径（从基础到目标节点）
     */
    getLearningPath(targetNodeId) {
        const path = [];
        const visited = new Set();

        const buildPath = (nodeId) => {
            if (visited.has(nodeId)) return;
            visited.add(nodeId);

            const node = this.getNodeById(nodeId);
            if (!node) return;

            // 先处理前置技能
            node.prerequisites.forEach(preId => {
                buildPath(preId);
            });

            // 再添加当前节点
            path.push(node);
        };

        buildPath(targetNodeId);
        return path;
    },

    /**
     * 获取统计信息
     */
    getStatistics(completedNodes = []) {
        const total = this.nodes.length;
        const completed = completedNodes.length;
        const available = this.nodes.filter(node => 
            this.checkCanUnlock(node.id, completedNodes).canUnlock &&
            !completedNodes.includes(node.id)
        ).length;
        const locked = total - completed - available;

        return {
            total,
            completed,
            available,
            locked,
            completionRate: total > 0 ? (completed / total * 100).toFixed(1) : 0
        };
    }
};

// 导出数据模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SkillTreeData;
}
