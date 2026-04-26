// ===================================================================
// DOC://SYSTEM_v3.0_ENHANCED - JavaScript Application
// ===================================================================

// === Global State ===
const AppState = {
    documents: [],
    currentDocId: null,
    currentTags: [],
    versions: [],
    filterTag: 'all',
    searchQuery: ''
};

// === Matrix Background Animation ===
function initMatrix() {
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*()_+-=[]{}|;:,.<>?/~`';
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops = Array(Math.floor(columns)).fill(1);

    function drawMatrix() {
        ctx.fillStyle = 'rgba(5, 8, 16, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#00ff41';
        ctx.font = fontSize + 'px monospace';

        for (let i = 0; i < drops.length; i++) {
            const text = characters[Math.floor(Math.random() * characters.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    setInterval(drawMatrix, 35);

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// === Typing Animation ===
function initTypingAnimation() {
    const commands = [
        '$ initializing enhanced documentation system...',
        '$ loading modules... [OK]',
        '$ initializing database... [OK]',
        '$ enabling version control... [OK]',
        '$ system ready. all features operational...'
    ];
    let commandIndex = 0;
    let charIndex = 0;
    const typingElement = document.getElementById('typing-text');

    function typeCommand() {
        if (commandIndex < commands.length) {
            if (charIndex < commands[commandIndex].length) {
                typingElement.textContent += commands[commandIndex][charIndex];
                charIndex++;
                setTimeout(typeCommand, 50);
            } else {
                setTimeout(() => {
                    commandIndex++;
                    charIndex = 0;
                    if (commandIndex < commands.length) {
                        typingElement.textContent = '';
                        typeCommand();
                    }
                }, 2000);
            }
        }
    }

    typeCommand();
}

// === Time & Uptime ===
function initTime() {
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('zh-CN', { hour12: false });
        document.getElementById('current-time').textContent = timeString;
    }
    updateTime();
    setInterval(updateTime, 1000);

    let uptimeSeconds = 0;
    setInterval(() => {
        uptimeSeconds++;
        const hours = Math.floor(uptimeSeconds / 3600).toString().padStart(2, '0');
        const minutes = Math.floor((uptimeSeconds % 3600) / 60).toString().padStart(2, '0');
        const seconds = (uptimeSeconds % 60).toString().padStart(2, '0');
        const uptimeStr = `${hours}:${minutes}:${seconds}`;
        document.getElementById('uptime').textContent = uptimeStr;
        document.getElementById('uptime-footer').textContent = uptimeStr;
    }, 1000);
}

// === Tab Navigation ===
function initNavigation() {
    const navTabs = document.querySelectorAll('.nav-tab');
    const contentPanels = document.querySelectorAll('.content-panel');

    navTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetPanel = tab.dataset.panel;

            navTabs.forEach(t => t.classList.remove('active'));
            contentPanels.forEach(p => p.classList.remove('active'));

            tab.classList.add('active');
            document.getElementById(targetPanel).classList.add('active');

            // Refresh content when switching to certain panels
            if (targetPanel === 'docs') {
                renderDocuments();
            } else if (targetPanel === 'stats') {
                updateStats();
            }
        });
    });
}

// === Markdown Parser ===
function parseMarkdown(text) {
    if (!text) return '';

    let html = text
        // Escape HTML
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        // Headers
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        // Bold
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        // Italic
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        // Code blocks
        .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
        // Inline code
        .replace(/`(.+?)`/g, '<code>$1</code>')
        // Links
        .replace(/\[([^\]]+)\]\(([^\)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
        // Unordered lists
        .replace(/^\- (.+)$/gim, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        // Line breaks
        .replace(/\n/g, '<br>');

    return html;
}

// === Markdown Editor ===
function initMarkdownEditor() {
    const markdownInput = document.getElementById('markdown-input');
    const previewOutput = document.getElementById('preview-output');

    markdownInput.addEventListener('input', (e) => {
        const markdown = e.target.value;
        const html = parseMarkdown(markdown);
        previewOutput.innerHTML = html || '<p style="color: var(--text-dim); font-style: italic;">实时预览将显示在这里...</p>';

        // Auto-save to current state
        autoSave();
    });
}

// === Toast Notification ===
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// === Local Storage Functions ===
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error('Storage error:', e);
        showToast('存储失败！', 'error');
        return false;
    }
}

function loadFromStorage(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.error('Load error:', e);
        return defaultValue;
    }
}

// === Document Management ===
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getCurrentDocData() {
    return {
        id: AppState.currentDocId || generateId(),
        title: document.getElementById('doc-title').value || 'Untitled Document',
        author: document.getElementById('doc-author').value || 'Anonymous',
        category: document.getElementById('doc-category').value || 'General',
        tags: AppState.currentTags,
        content: document.getElementById('markdown-input').value,
        createdAt: AppState.currentDocId ?
            (AppState.documents.find(d => d.id === AppState.currentDocId)?.createdAt || Date.now()) :
            Date.now(),
        updatedAt: Date.now()
    };
}

function saveDocument() {
    const docData = getCurrentDocData();

    const existingIndex = AppState.documents.findIndex(d => d.id === docData.id);

    if (existingIndex >= 0) {
        AppState.documents[existingIndex] = docData;
        showToast('文档已更新！');
    } else {
        AppState.documents.push(docData);
        AppState.currentDocId = docData.id;
        showToast('文档已保存！');
    }

    saveToStorage('documents', AppState.documents);
    updateDocCount();
}

function saveVersion() {
    const docData = getCurrentDocData();
    const versionMessage = prompt('输入版本说明:') || 'No description';

    const version = {
        id: generateId(),
        docId: docData.id,
        title: docData.title,
        content: docData.content,
        message: versionMessage,
        timestamp: Date.now()
    };

    AppState.versions.push(version);
    saveToStorage('versions', AppState.versions);

    showToast('版本已保存！');
    renderVersionHistory();
}

function autoSave() {
    // Auto-save every 30 seconds if there's content
    if (document.getElementById('markdown-input').value.trim()) {
        clearTimeout(window.autoSaveTimer);
        window.autoSaveTimer = setTimeout(() => {
            saveDocument();
        }, 30000);
    }
}

function loadDocument(docId) {
    const doc = AppState.documents.find(d => d.id === docId);
    if (!doc) return;

    AppState.currentDocId = docId;
    document.getElementById('doc-title').value = doc.title;
    document.getElementById('doc-author').value = doc.author;
    document.getElementById('doc-category').value = doc.category;
    document.getElementById('markdown-input').value = doc.content;
    AppState.currentTags = doc.tags || [];

    renderTags();

    const html = parseMarkdown(doc.content);
    document.getElementById('preview-output').innerHTML = html;

    // Switch to editor
    document.querySelector('[data-panel="editor"]').click();
    showToast('文档已加载！');
}

function deleteDocument(docId) {
    if (!confirm('确定要删除这个文档吗？')) return;

    AppState.documents = AppState.documents.filter(d => d.id !== docId);
    AppState.versions = AppState.versions.filter(v => v.docId !== docId);

    saveToStorage('documents', AppState.documents);
    saveToStorage('versions', AppState.versions);

    renderDocuments();
    updateDocCount();
    showToast('文档已删除！');
}

function clearEditor() {
    if (confirm('确定要清空编辑器吗？')) {
        document.getElementById('doc-title').value = '';
        document.getElementById('doc-author').value = '';
        document.getElementById('doc-category').value = '';
        document.getElementById('markdown-input').value = '';
        document.getElementById('preview-output').innerHTML = '<p style="color: var(--text-dim); font-style: italic;">实时预览将显示在这里...</p>';
        AppState.currentTags = [];
        AppState.currentDocId = null;
        renderTags();
        showToast('编辑器已清空！');
    }
}

// === Tag Management ===
function addTag() {
    const input = document.getElementById('tag-input');
    const tag = input.value.trim();

    if (!tag) return;
    if (AppState.currentTags.includes(tag)) {
        showToast('标签已存在！', 'error');
        return;
    }

    AppState.currentTags.push(tag);
    renderTags();
    updateFilterTags();
    input.value = '';
}

function removeTag(tag) {
    AppState.currentTags = AppState.currentTags.filter(t => t !== tag);
    renderTags();
    updateFilterTags();
}

function renderTags() {
    const container = document.getElementById('current-tags');

    if (AppState.currentTags.length === 0) {
        container.innerHTML = '<span style="color: var(--text-dim); font-size: 0.85rem;">No tags</span>';
        return;
    }

    container.innerHTML = AppState.currentTags.map(tag => `
        <div class="tag">
            <span>${tag}</span>
            <span class="tag-remove" onclick="removeTag('${tag}')">✕</span>
        </div>
    `).join('');
}

function updateFilterTags() {
    const allTags = new Set();
    AppState.documents.forEach(doc => {
        (doc.tags || []).forEach(tag => allTags.add(tag));
    });

    const container = document.getElementById('filter-tags');
    const filterHTML = `
        <span style="color: var(--text-dim); font-size: 0.85rem;">FILTER:</span>
        <button class="filter-tag ${AppState.filterTag === 'all' ? 'active' : ''}" data-filter="all">ALL</button>
        ${Array.from(allTags).map(tag => `
            <button class="filter-tag ${AppState.filterTag === tag ? 'active' : ''}" data-filter="${tag}">${tag}</button>
        `).join('')}
    `;

    container.innerHTML = filterHTML;

    // Add click handlers
    container.querySelectorAll('.filter-tag').forEach(btn => {
        btn.addEventListener('click', () => {
            AppState.filterTag = btn.dataset.filter;
            updateFilterTags();
            renderDocuments();
        });
    });
}

// === Document Rendering ===
function renderDocuments() {
    const container = document.getElementById('docs-list');

    let filteredDocs = AppState.documents;

    // Apply tag filter
    if (AppState.filterTag !== 'all') {
        filteredDocs = filteredDocs.filter(doc =>
            (doc.tags || []).includes(AppState.filterTag)
        );
    }

    // Apply search filter
    if (AppState.searchQuery) {
        const query = AppState.searchQuery.toLowerCase();
        filteredDocs = filteredDocs.filter(doc =>
            doc.title.toLowerCase().includes(query) ||
            doc.content.toLowerCase().includes(query) ||
            (doc.tags || []).some(tag => tag.toLowerCase().includes(query))
        );
    }

    if (filteredDocs.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-dim);">
                <p style="font-size: 1.2rem; margin-bottom: 10px;">没有找到文档</p>
                <p>开始创建你的第一个文档吧！</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredDocs.map(doc => {
        const preview = doc.content.substring(0, 150) + (doc.content.length > 150 ? '...' : '');
        const createdDate = new Date(doc.createdAt).toLocaleString('zh-CN');
        const updatedDate = new Date(doc.updatedAt).toLocaleString('zh-CN');

        return `
            <div class="doc-card" onclick="loadDocument('${doc.id}')">
                <div class="doc-header">
                    <h3 class="doc-title">${doc.title}</h3>
                    <div class="doc-actions" onclick="event.stopPropagation()">
                        <button class="doc-action-btn" onclick="loadDocument('${doc.id}')" title="编辑">✎</button>
                        <button class="doc-action-btn" onclick="exportDocument('${doc.id}')" title="导出">↓</button>
                        <button class="doc-action-btn" onclick="deleteDocument('${doc.id}')" title="删除">✕</button>
                    </div>
                </div>
                <div class="doc-meta">
                    创建: ${createdDate}<br>
                    更新: ${updatedDate}<br>
                    作者: ${doc.author} | 分类: ${doc.category}
                </div>
                <div class="doc-preview">${preview}</div>
                ${(doc.tags && doc.tags.length > 0) ? `
                    <div class="doc-tags">
                        ${doc.tags.map(tag => `<span class="doc-tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// === Version History ===
function renderVersionHistory() {
    const container = document.getElementById('version-list');
    const docVersions = AppState.versions
        .filter(v => v.docId === AppState.currentDocId)
        .sort((a, b) => b.timestamp - a.timestamp);

    if (docVersions.length === 0) {
        container.innerHTML = '<p style="color: var(--text-dim); text-align: center; padding: 20px;">No version history</p>';
        return;
    }

    container.innerHTML = docVersions.map(version => {
        const date = new Date(version.timestamp).toLocaleString('zh-CN');
        return `
            <div class="version-item" onclick="restoreVersion('${version.id}')">
                <div class="version-header">
                    <span class="version-id">v${version.id.substring(0, 8)}</span>
                    <span class="version-time">${date}</span>
                </div>
                <div class="version-message">${version.message}</div>
            </div>
        `;
    }).join('');
}

function restoreVersion(versionId) {
    if (!confirm('确定要恢复到这个版本吗？当前未保存的修改将丢失。')) return;

    const version = AppState.versions.find(v => v.id === versionId);
    if (!version) return;

    document.getElementById('markdown-input').value = version.content;
    document.getElementById('preview-output').innerHTML = parseMarkdown(version.content);

    showToast('版本已恢复！');
}

// === Export Functions ===
function exportDocument(docId) {
    const doc = AppState.documents.find(d => d.id === docId);
    if (!doc) return;

    const blob = new Blob([doc.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title}.md`;
    a.click();
    URL.revokeObjectURL(url);

    showToast('文档已导出！');
}

function exportAs(format) {
    const docData = getCurrentDocData();
    let content, mimeType, extension;

    switch (format) {
        case 'md':
            content = docData.content;
            mimeType = 'text/markdown';
            extension = 'md';
            break;
        case 'txt':
            content = docData.content;
            mimeType = 'text/plain';
            extension = 'txt';
            break;
        case 'html':
            content = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${docData.title}</title>
    <style>
        body { font-family: 'Arial', sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
        h1, h2, h3 { color: #333; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
        pre { background: #f4f4f4; padding: 15px; overflow-x: auto; }
    </style>
</head>
<body>
    <h1>${docData.title}</h1>
    <p><strong>作者:</strong> ${docData.author} | <strong>分类:</strong> ${docData.category}</p>
    ${parseMarkdown(docData.content)}
</body>
</html>`;
            mimeType = 'text/html';
            extension = 'html';
            break;
        case 'json':
            content = JSON.stringify(docData, null, 2);
            mimeType = 'application/json';
            extension = 'json';
            break;
        default:
            return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${docData.title}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);

    closeModal('export-modal');
    showToast(`已导出为 ${format.toUpperCase()} 格式！`);
}

function exportAllDocuments() {
    if (AppState.documents.length === 0) {
        showToast('没有文档可导出！', 'error');
        return;
    }

    const exportData = {
        documents: AppState.documents,
        versions: AppState.versions,
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `docs-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showToast('所有文档已导出！');
}

function importDocuments() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);

                if (data.documents && Array.isArray(data.documents)) {
                    if (confirm(`将导入 ${data.documents.length} 个文档。继续？`)) {
                        AppState.documents = [...AppState.documents, ...data.documents];
                        if (data.versions) {
                            AppState.versions = [...AppState.versions, ...data.versions];
                        }

                        saveToStorage('documents', AppState.documents);
                        saveToStorage('versions', AppState.versions);

                        renderDocuments();
                        updateDocCount();
                        updateFilterTags();

                        showToast('文档导入成功！');
                    }
                } else {
                    showToast('无效的备份文件！', 'error');
                }
            } catch (error) {
                console.error('Import error:', error);
                showToast('导入失败！', 'error');
            }
        };

        reader.readAsText(file);
    };

    input.click();
}

// === Search ===
function initSearch() {
    const searchInput = document.getElementById('search-docs');
    const searchBtn = document.getElementById('search-btn');

    function performSearch() {
        AppState.searchQuery = searchInput.value.trim();
        renderDocuments();
    }

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });

    // Real-time search
    searchInput.addEventListener('input', () => {
        clearTimeout(window.searchTimer);
        window.searchTimer = setTimeout(performSearch, 500);
    });
}

// === Stats ===
function updateStats() {
    const totalDocs = AppState.documents.length;
    const totalWords = AppState.documents.reduce((sum, doc) => {
        return sum + doc.content.split(/\s+/).filter(w => w.length > 0).length;
    }, 0);
    const allTags = new Set();
    AppState.documents.forEach(doc => {
        (doc.tags || []).forEach(tag => allTags.add(tag));
    });
    const totalVersions = AppState.versions.length;

    document.getElementById('stat-total-docs').textContent = totalDocs;
    document.getElementById('stat-total-words').textContent = totalWords.toLocaleString();
    document.getElementById('stat-total-tags').textContent = allTags.size;
    document.getElementById('stat-total-versions').textContent = totalVersions;

    // Storage info
    const storageUsed = JSON.stringify(AppState).length;
    document.getElementById('storage-used').textContent = (storageUsed / 1024).toFixed(2) + ' KB';

    // Last backup (placeholder)
    const lastBackup = loadFromStorage('lastBackup');
    if (lastBackup) {
        document.getElementById('last-backup').textContent = new Date(lastBackup).toLocaleString('zh-CN');
    }
}

function updateDocCount() {
    document.getElementById('doc-count').textContent = AppState.documents.length;
}

// === Backup & Restore ===
function backupData() {
    const backupData = {
        documents: AppState.documents,
        versions: AppState.versions,
        timestamp: Date.now()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `docsys-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    saveToStorage('lastBackup', Date.now());
    showToast('数据备份成功！');
}

function restoreData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!confirm('恢复数据将覆盖当前所有数据。继续？')) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);

                AppState.documents = data.documents || [];
                AppState.versions = data.versions || [];

                saveToStorage('documents', AppState.documents);
                saveToStorage('versions', AppState.versions);

                renderDocuments();
                updateDocCount();
                updateFilterTags();
                updateStats();

                showToast('数据恢复成功！');
            } catch (error) {
                console.error('Restore error:', error);
                showToast('数据恢复失败！', 'error');
            }
        };

        reader.readAsText(file);
    };

    input.click();
}

function clearAllData() {
    if (!confirm('确定要清除所有数据吗？此操作不可恢复！')) return;
    if (!confirm('再次确认：真的要删除所有文档和版本历史吗？')) return;

    AppState.documents = [];
    AppState.versions = [];
    AppState.currentTags = [];
    AppState.currentDocId = null;

    localStorage.clear();

    clearEditor();
    renderDocuments();
    updateDocCount();
    updateFilterTags();
    updateStats();

    showToast('所有数据已清除！');
}

// === Modal Functions ===
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// === Event Listeners ===
function initEventListeners() {
    // Editor actions
    document.getElementById('save-doc').addEventListener('click', saveDocument);
    document.getElementById('save-version').addEventListener('click', saveVersion);
    document.getElementById('export-doc').addEventListener('click', () => openModal('export-modal'));
    document.getElementById('clear-doc').addEventListener('click', clearEditor);

    document.getElementById('view-history').addEventListener('click', () => {
        const historyDiv = document.getElementById('version-history');
        if (historyDiv.style.display === 'none') {
            renderVersionHistory();
            historyDiv.style.display = 'block';
        } else {
            historyDiv.style.display = 'none';
        }
    });

    // Tag management
    document.getElementById('add-tag-btn').addEventListener('click', addTag);
    document.getElementById('tag-input').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') addTag();
    });

    // Document actions
    document.getElementById('new-doc').addEventListener('click', () => {
        clearEditor();
        document.querySelector('[data-panel="editor"]').click();
    });
    document.getElementById('export-all').addEventListener('click', exportAllDocuments);
    document.getElementById('import-docs').addEventListener('click', importDocuments);

    // Stats actions
    document.getElementById('backup-data').addEventListener('click', backupData);
    document.getElementById('restore-data').addEventListener('click', restoreData);
    document.getElementById('clear-all-data').addEventListener('click', clearAllData);

    // Close modals on background click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// === Initialize Application ===
function init() {
    // Load data from storage
    AppState.documents = loadFromStorage('documents', []);
    AppState.versions = loadFromStorage('versions', []);

    // Initialize components
    initMatrix();
    initTypingAnimation();
    initTime();
    initNavigation();
    initMarkdownEditor();
    initSearch();
    initEventListeners();

    // Load saved editor state
    const savedDoc = loadFromStorage('currentDoc');
    if (savedDoc) {
        document.getElementById('markdown-input').value = savedDoc;
        document.getElementById('preview-output').innerHTML = parseMarkdown(savedDoc);
    }

    // Initial render
    renderDocuments();
    renderTags();
    updateDocCount();
    updateFilterTags();
    updateStats();

    console.log('%c[ SYSTEM INITIALIZED ]', 'color: #00ff41; font-size: 16px; font-weight: bold;');
}

// Start application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
