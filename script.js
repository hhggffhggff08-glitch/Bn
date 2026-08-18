// OMEGA_SPECTRE_PLATFORM - Main JavaScript

// ============ تحديث الإحصائيات ============
function updateStats() {
    fetch('/status')
        .then(response => response.json())
        .then(data => {
            document.querySelectorAll('.stat-card .num').forEach(el => {
                const label = el.closest('.stat-card').querySelector('.label');
                if (label) {
                    const key = label.textContent.trim().toLowerCase();
                    if (key.includes('target')) el.textContent = data.targets || 0;
                    else if (key.includes('link')) el.textContent = data.links || 0;
                    else if (key.includes('command')) el.textContent = data.commands || 0;
                    else if (key.includes('visit')) el.textContent = data.visits || 0;
                    else if (key.includes('file')) el.textContent = data.files || 0;
                }
            });
        })
        .catch(() => {});
}

// ============ تحديث تلقائي ============
setInterval(updateStats, 5000);

// ============ رفع الملفات ============
function uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/upload', true);
    
    xhr.upload.onprogress = function(e) {
        if (e.lengthComputable) {
            const percent = (e.loaded / e.total) * 100;
            const progressBar = document.querySelector('.progress-bar');
            if (progressBar) {
                progressBar.style.width = percent + '%';
            }
            const statusText = document.getElementById('uploadStatus');
            if (statusText) {
                statusText.textContent = `📤 Uploading ${file.name}: ${Math.round(percent)}%`;
            }
        }
    };
    
    xhr.onload = function() {
        if (xhr.status === 200) {
            const statusText = document.getElementById('uploadStatus');
            if (statusText) {
                statusText.textContent = `✅ ${file.name} uploaded successfully!`;
            }
            setTimeout(() => location.reload(), 1000);
        } else {
            alert(`❌ Error uploading ${file.name}`);
        }
    };
    
    xhr.send(formData);
}

// ============ حذف الملفات ============
function deleteFile(filename) {
    if (!confirm(`🗑️ Delete ${filename}?`)) return;
    
    fetch(`/delete/${filename}`, { method: 'DELETE' })
        .then(response => response.json())
        .then(data => {
            if (data.success) location.reload();
        })
        .catch(() => alert('❌ Error deleting file'));
}

// ============ توليد الروابط ============
function generateLink() {
    const target = document.getElementById('target_name')?.value || 'target_01';
    const type = document.getElementById('payload_type')?.value || 'android';
    
    fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, type })
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            document.getElementById('primaryLink').textContent = data.primary_link;
            document.getElementById('shortLink').textContent = data.short_link;
            document.getElementById('linkId').textContent = data.link_id;
            document.getElementById('qrImage').src = data.qr_code + '?t=' + Date.now();
            document.getElementById('resultBox').style.display = 'block';
        }
    })
    .catch(() => alert('❌ Error generating link'));
}

// ============ إرسال الأوامر ============
function sendCommand(targetId) {
    const input = document.getElementById('cmdInput');
    if (!input) return;
    
    const command = input.value.trim();
    if (!command) return;
    
    fetch('/api/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            target_id: targetId || 'unknown',
            command: command
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            input.value = '';
            // إضافة النتيجة
            const container = document.getElementById('resultsContainer');
            if (container) {
                const item = document.createElement('div');
                item.className = 'result-item';
                item.innerHTML = `
                    <span class="highlight">⚡ ${command}</span>
                    <span class="time">${new Date().toLocaleString()}</span>
                    <span class="badge">sent</span>
                `;
                container.prepend(item);
            }
        }
    })
    .catch(() => alert('❌ Error sending command'));
}

// ============ ضغط Enter للأوامر ============
document.addEventListener('DOMContentLoaded', function() {
    const cmdInput = document.getElementById('cmdInput');
    if (cmdInput) {
        cmdInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const targetId = document.querySelector('h1')?.textContent?.replace('🎯 Target: ', '') || 'unknown';
                sendCommand(targetId);
            }
        });
    }
});

// ============ معالجة رفع الملفات ============
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const files = e.target.files;
            if (files.length > 0) {
                document.querySelector('.progress')?.style?.setProperty('display', 'block');
                for (let file of files) {
                    uploadFile(file);
                }
            }
        });
    }
});

// ============ عرض الإشعارات ============
function showNotification(message, type = 'info') {
    const colors = {
        info: '#00ff00',
        success: '#00ff00',
        error: '#ff4444',
        warning: '#ffcc00'
    };
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 15px 25px;
        background: #1a1a1a;
        border: 1px solid ${colors[type] || '#00ff00'};
        color: ${colors[type] || '#00ff00'};
        border-radius: 8px;
        font-family: 'Segoe UI', Arial;
        font-size: 0.9em;
        z-index: 9999;
        max-width: 400px;
        box-shadow: 0 0 30px rgba(0,0,0,0.5);
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transition = 'opacity 0.3s';
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// ============ نسخ النص ============
function copyText(text) {
    navigator.clipboard.writeText(text)
        .then(() => showNotification('✅ Copied to clipboard!', 'success'))
        .catch(() => showNotification('❌ Failed to copy', 'error'));
}