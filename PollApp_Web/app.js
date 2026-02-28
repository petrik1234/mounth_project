// Storage and state
let polls = [];
let votes = [];
let currentTab = 'active';
let selectedEmoji = '📊';
let selectedPollId = null;

const EMOJIS = ['📊', '🍕', '🚗', '⏰', '🎬', '🎮', '⚽', '🎵', '📚', '☕', '🌍', '💡'];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    setupEventListeners();
    renderEmojiPicker();
    addInitialOptions();
    checkDeepLink();
    createDemoPolls();
    renderPolls();
});

// Deep link handling
function checkDeepLink() {
    const params = new URLSearchParams(window.location.search);
    const pollId = params.get('poll');
    
    if (pollId) {
        const poll = polls.find(p => p.id === pollId);
        if (poll) {
            setTimeout(() => openVoteModal(pollId), 500);
        }
    }
}

// Storage functions
function loadFromStorage() {
    const storedPolls = localStorage.getItem('polls');
    const storedVotes = localStorage.getItem('votes');
    
    if (storedPolls) polls = JSON.parse(storedPolls);
    if (storedVotes) votes = JSON.parse(storedVotes);
}

function saveToStorage() {
    localStorage.setItem('polls', JSON.stringify(polls));
    localStorage.setItem('votes', JSON.stringify(votes));
}

// Create demo polls
function createDemoPolls() {
    if (polls.length > 0) return; // Already have polls
    
    const now = Date.now();
    
    polls = [
        {
            id: generateId(),
            title: 'Куда поедем на выходные?',
            description: 'Выбираем место для поездки всей компанией',
            emoji: '🚗',
            options: [
                { id: generateId(), text: 'Горы - активный отдых', votes: 0 },
                { id: generateId(), text: 'Море - пляж и релакс', votes: 0 },
                { id: generateId(), text: 'Город - музеи и кафе', votes: 0 },
                { id: generateId(), text: 'Дача - шашлыки', votes: 0 }
            ],
            isMultiple: false,
            isAnonymous: true,
            isActive: true,
            totalVotes: 0,
            createdAt: now - 86400000 * 2
        },
        {
            id: generateId(),
            title: 'Какую пиццу заказываем?',
            description: '',
            emoji: '🍕',
            options: [
                { id: generateId(), text: 'Маргарита', votes: 3 },
                { id: generateId(), text: 'Пепперони', votes: 5 },
                { id: generateId(), text: 'Четыре сыра', votes: 2 },
                { id: generateId(), text: 'Мясная', votes: 4 }
            ],
            isMultiple: true,
            isAnonymous: true,
            isActive: true,
            totalVotes: 14,
            createdAt: now - 3600000 * 5
        },
        {
            id: generateId(),
            title: 'Во сколько встречаемся в субботу?',
            description: 'Нужно успеть до закрытия',
            emoji: '⏰',
            options: [
                { id: generateId(), text: '10:00 - рано, но успеем все', votes: 2 },
                { id: generateId(), text: '12:00 - оптимально', votes: 6 },
                { id: generateId(), text: '14:00 - без спешки', votes: 1 }
            ],
            isMultiple: false,
            isAnonymous: false,
            isActive: true,
            totalVotes: 9,
            createdAt: now - 3600000
        }
    ];
    
    saveToStorage();
}

// Event listeners
function setupEventListeners() {
    document.getElementById('createBtn').addEventListener('click', openCreateModal);
    
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            currentTab = tab.dataset.tab;
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderPolls();
        });
    });
}

// Utility functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) return `${diffMins} мин назад`;
    if (diffHours < 24) return `${diffHours} ч назад`;
    if (diffDays < 30) return `${diffDays} дн назад`;
    
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

function voteSuffix(count) {
    const lastTwo = count % 100;
    const lastOne = count % 10;
    if (lastTwo >= 11 && lastTwo <= 19) return 'ов';
    if (lastOne === 1) return '';
    if (lastOne >= 2 && lastOne <= 4) return 'а';
    return 'ов';
}

// Render functions
function renderPolls() {
    const container = document.getElementById('pollsList');
    const filteredPolls = polls.filter(p => currentTab === 'active' ? p.isActive : !p.isActive);
    
    if (filteredPolls.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-emoji">📭</div>
                <div class="empty-title">Пока пусто</div>
                <div class="empty-text">Создайте первый опрос</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredPolls.map(poll => `
        <div class="poll-card" onclick="openVoteModal('${poll.id}')">
            <div class="poll-header">
                <div class="poll-emoji">${poll.emoji}</div>
                <div class="poll-info">
                    <div class="poll-title">${poll.title}</div>
                    ${poll.description ? `<div class="poll-description">${poll.description}</div>` : ''}
                </div>
                <div class="poll-badge ${poll.isActive ? 'active' : 'closed'}">
                    ${poll.isActive ? 'Активен' : 'Закрыт'}
                </div>
            </div>
            <div class="poll-meta">
                <div>${formatDate(poll.createdAt)} · ${poll.options.length} вариант${poll.options.length > 1 ? (poll.options.length < 5 ? 'а' : 'ов') : ''}</div>
                <div class="poll-votes">${poll.totalVotes} голос${voteSuffix(poll.totalVotes)}</div>
            </div>
        </div>
    `).join('');
}

function renderEmojiPicker() {
    const container = document.getElementById('emojiPicker');
    container.innerHTML = EMOJIS.map(emoji => `
        <button type="button" class="emoji-btn ${emoji === selectedEmoji ? 'selected' : ''}" 
                onclick="selectEmoji('${emoji}')">
            ${emoji}
        </button>
    `).join('');
}

function selectEmoji(emoji) {
    selectedEmoji = emoji;
    renderEmojiPicker();
}

// Options management
function addInitialOptions() {
    addOption();
    addOption();
}

function addOption() {
    const container = document.getElementById('optionsContainer');
    const optionCount = container.children.length;
    
    if (optionCount >= 10) {
        alert('Максимум 10 вариантов');
        return;
    }
    
    const optionId = generateId();
    const div = document.createElement('div');
    div.className = 'option-item';
    div.id = `option-${optionId}`;
    div.innerHTML = `
        <input type="text" class="form-input" placeholder="Вариант ${optionCount + 1}" required>
        <button type="button" class="btn-icon" onclick="removeOption('${optionId}')" 
                ${optionCount < 2 ? 'disabled' : ''}>✕</button>
    `;
    container.appendChild(div);
}

function removeOption(optionId) {
    const container = document.getElementById('optionsContainer');
    if (container.children.length <= 2) return;
    
    document.getElementById(`option-${optionId}`).remove();
}

// Create poll
function createPoll(event) {
    event.preventDefault();
    
    const title = document.getElementById('pollTitle').value.trim();
    const description = document.getElementById('pollDescription').value.trim();
    const isMultiple = document.getElementById('multipleChoice').checked;
    const isAnonymous = document.getElementById('anonymous').checked;
    
    const optionInputs = document.querySelectorAll('#optionsContainer input');
    const options = Array.from(optionInputs)
        .map(input => input.value.trim())
        .filter(text => text.length > 0)
        .map(text => ({ id: generateId(), text, votes: 0 }));
    
    if (options.length < 2) {
        alert('Минимум 2 варианта ответа');
        return;
    }
    
    const poll = {
        id: generateId(),
        title,
        description,
        emoji: selectedEmoji,
        options,
        isMultiple,
        isAnonymous,
        isActive: true,
        totalVotes: 0,
        createdAt: Date.now()
    };
    
    polls.unshift(poll);
    saveToStorage();
    closeCreateModal();
    renderPolls();
    
    // Show share dialog
    setTimeout(() => {
        if (confirm('Опрос создан! 🎉\n\nХотите поделиться ссылкой?')) {
            sharePoll(poll.id);
        }
    }, 300);
}

// Modals
function openCreateModal() {
    document.getElementById('createModal').classList.add('show');
    document.getElementById('createForm').reset();
    selectedEmoji = '📊';
    renderEmojiPicker();
    
    // Clear options and add initial ones
    document.getElementById('optionsContainer').innerHTML = '';
    addInitialOptions();
}

function closeCreateModal() {
    document.getElementById('createModal').classList.remove('show');
}

function openVoteModal(pollId) {
    selectedPollId = pollId;
    selectedOptions = []; // Reset selected options
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return;
    
    const hasVoted = votes.some(v => v.pollId === pollId);
    const vote = votes.find(v => v.pollId === pollId);
    
    let content = `
        <div style="background: var(--primary); padding: 20px; border-radius: 12px; margin-bottom: 20px; color: white;">
            <div style="font-size: 36px; margin-bottom: 12px;">${poll.emoji}</div>
            <div style="font-size: 20px; font-weight: 500; margin-bottom: 8px;">${poll.title}</div>
            ${poll.description ? `<div style="opacity: 0.9; margin-bottom: 12px;">${poll.description}</div>` : ''}
            <div style="opacity: 0.7; font-size: 12px;">
                ${poll.totalVotes} голос${voteSuffix(poll.totalVotes)} · 
                ${poll.isMultiple ? 'Можно несколько' : 'Один вариант'} · 
                ${poll.isAnonymous ? 'Анонимно' : 'С именем'}
            </div>
        </div>
    `;
    
    if (!poll.isAnonymous && !hasVoted && poll.isActive) {
        content += `
            <div class="form-group">
                <label class="form-label">👤 Ваше имя (необязательно)</label>
                <input type="text" class="form-input" id="voterName" placeholder="Введите ваше имя">
            </div>
        `;
    }
    
    content += `<div id="voteOptions">`;
    
    poll.options.forEach(option => {
        const isSelected = vote?.optionIds.includes(option.id);
        const canClick = !hasVoted && poll.isActive;
        content += `
            <div class="vote-option ${isSelected ? 'selected' : ''} ${!canClick ? 'disabled' : ''}" 
                 ${canClick ? `onclick="toggleVoteOption('${option.id}', ${poll.isMultiple})"` : ''}
                 style="${!canClick ? 'cursor: default; opacity: 0.7;' : ''}">
                <div class="vote-icon"></div>
                <div style="flex: 1;">${option.text}</div>
            </div>
        `;
    });
    
    content += `</div>`;
    
    if (hasVoted || !poll.isActive) {
        const message = !poll.isActive ? '🔒 Опрос завершён' : 
                       (!poll.isAnonymous && vote?.voterName ? `✅ Проголосовал: ${vote.voterName}` : '✅ Вы уже проголосовали');
        content += `
            <div style="background: #E8F5E9; padding: 16px; border-radius: 8px; text-align: center; 
                        color: var(--success); margin-top: 16px; font-weight: 500;">
                ${message}
            </div>
        `;
    } else {
        content += `
            <button class="btn btn-primary btn-block" style="margin-top: 16px;" 
                    onclick="submitVote()" id="submitVoteBtn" disabled>
                Проголосовать
            </button>
        `;
    }
    
    content += `
        <button class="btn btn-primary btn-block" style="margin-top: 8px; background: white; 
                color: var(--primary); border: 1px solid var(--primary);" 
                onclick="closeVoteModal(); openResultsModal('${pollId}')">
            📊 Посмотреть результаты
        </button>
    `;
    
    document.getElementById('voteContent').innerHTML = content;
    document.getElementById('voteModal').classList.add('show');
}

function closeVoteModal() {
    document.getElementById('voteModal').classList.remove('show');
    selectedPollId = null;
}

let selectedOptions = [];

function toggleVoteOption(optionId, isMultiple) {
    const poll = polls.find(p => p.id === selectedPollId);
    if (!poll || !poll.isActive) return;
    
    if (!isMultiple) {
        selectedOptions = [optionId];
    } else {
        const index = selectedOptions.indexOf(optionId);
        if (index > -1) {
            selectedOptions.splice(index, 1);
        } else {
            selectedOptions.push(optionId);
        }
    }
    
    // Update UI
    document.querySelectorAll('.vote-option').forEach(el => {
        el.classList.remove('selected');
    });
    
    selectedOptions.forEach(id => {
        const option = poll.options.find(o => o.id === id);
        if (option) {
            const index = poll.options.indexOf(option);
            document.querySelectorAll('.vote-option')[index]?.classList.add('selected');
        }
    });
    
    // Enable submit button
    const submitBtn = document.getElementById('submitVoteBtn');
    if (submitBtn) {
        submitBtn.disabled = selectedOptions.length === 0;
    }
}

function submitVote() {
    if (selectedOptions.length === 0) {
        alert('Выберите хотя бы один вариант');
        return;
    }
    
    const poll = polls.find(p => p.id === selectedPollId);
    if (!poll) return;
    
    const voterNameInput = document.getElementById('voterName');
    const voterName = voterNameInput ? voterNameInput.value.trim() || 'Аноним' : '';
    
    // Update poll
    selectedOptions.forEach(optionId => {
        const option = poll.options.find(o => o.id === optionId);
        if (option) option.votes++;
    });
    
    poll.totalVotes++;
    
    // Save vote
    votes.push({
        pollId: selectedPollId,
        optionIds: selectedOptions,
        voterName: poll.isAnonymous ? '' : voterName,
        votedAt: Date.now()
    });
    
    saveToStorage();
    renderPolls();
    
    // Refresh modal
    selectedOptions = [];
    openVoteModal(selectedPollId);
    
    alert(voterName && !poll.isAnonymous ? `Спасибо, ${voterName}! 🎉` : 'Спасибо за участие! 🎉');
}

function openResultsModal(pollId) {
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return;
    
    let content = `
        <div style="background: var(--primary); padding: 20px; border-radius: 12px; margin-bottom: 20px; color: white;">
            <div style="font-size: 36px; margin-bottom: 12px;">${poll.emoji}</div>
            <div style="font-size: 20px; font-weight: 500; margin-bottom: 8px;">${poll.title}</div>
            <div style="opacity: 0.7; font-size: 12px;">
                ${poll.isActive ? '🟢 Опрос активен' : '🔒 Опрос закрыт'} · 
                ${poll.totalVotes} голос${voteSuffix(poll.totalVotes)} · 
                ${poll.isAnonymous ? 'Анонимно' : 'С именами'}
            </div>
        </div>
    `;
    
    const maxVotes = Math.max(...poll.options.map(o => o.votes), 1);
    
    poll.options.forEach(option => {
        const percent = poll.totalVotes > 0 ? Math.round((option.votes / poll.totalVotes) * 100) : 0;
        const isWinner = option.votes === maxVotes && maxVotes > 0;
        
        content += `
            <div class="result-item">
                <div class="result-header">
                    <span>${isWinner ? '🏆 ' : ''}${option.text}</span>
                    <span class="result-percent">${percent}% (${option.votes})</span>
                </div>
                <div class="result-bar">
                    <div class="result-bar-fill" style="width: ${percent}%"></div>
                </div>
            </div>
        `;
    });
    
    content += `
        <div style="margin-top: 20px; display: flex; gap: 8px;">
            <button class="btn btn-primary" style="flex: 1;" onclick="sharePoll('${pollId}')">
                🔗 Поделиться
            </button>
            <button class="btn btn-primary" style="flex: 1; background: ${poll.isActive ? 'var(--error)' : 'var(--success)'};" 
                    onclick="togglePollStatus('${pollId}')">
                ${poll.isActive ? '🔒 Закрыть' : '🟢 Открыть'}
            </button>
            <button class="btn btn-primary" style="background: var(--error);" onclick="deletePoll('${pollId}')">
                🗑️
            </button>
        </div>
    `;
    
    document.getElementById('resultsContent').innerHTML = content;
    document.getElementById('resultsModal').classList.add('show');
}

function closeResultsModal() {
    document.getElementById('resultsModal').classList.remove('show');
}

// Poll actions
function showPollMenu(pollId) {
    openResultsModal(pollId);
}

function sharePoll(pollId) {
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return;
    
    const url = `${window.location.origin}${window.location.pathname}?poll=${pollId}`;
    
    const shareText = `${poll.emoji} ${poll.title}

${poll.description ? poll.description + '\n\n' : ''}Пройдите опрос по ссылке:
${url}

📊 Всего голосов: ${poll.totalVotes}
⏰ Статус: ${poll.isActive ? 'Активен' : 'Завершён'}`;
    
    // Show custom share dialog
    const shareDialog = `
        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); 
                    z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px;"
             onclick="this.remove()">
            <div style="background: white; border-radius: 12px; padding: 20px; max-width: 400px; width: 100%;"
                 onclick="event.stopPropagation()">
                <h3 style="margin-bottom: 16px; font-size: 18px;">Поделиться опросом</h3>
                
                <div style="background: var(--bg); padding: 12px; border-radius: 8px; margin-bottom: 16px; 
                            font-family: monospace; font-size: 13px; word-break: break-all; color: var(--text-secondary);">
                    ${url}
                </div>
                
                <button class="btn btn-primary btn-block" style="margin-bottom: 8px;" 
                        onclick="copyToClipboard('${url}'); this.parentElement.parentElement.remove();">
                    📋 Скопировать ссылку
                </button>
                
                ${navigator.share ? `
                    <button class="btn btn-primary btn-block" style="background: white; color: var(--primary); 
                            border: 1px solid var(--primary); margin-bottom: 8px;"
                            onclick="navigator.share({title: 'Опрос: ${poll.title.replace(/'/g, "\\'")}', text: \`${shareText.replace(/`/g, '\\`')}\`}).then(() => this.parentElement.parentElement.remove()).catch(() => {})">
                        📤 Поделиться через...
                    </button>
                ` : ''}
                
                <button class="btn btn-primary btn-block" style="background: white; color: var(--text-secondary); 
                        border: 1px solid var(--divider);"
                        onclick="this.parentElement.parentElement.remove()">
                    Отмена
                </button>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', shareDialog);
}

function copyToClipboard(text) {
    // Modern async clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('Ссылка скопирована! 📋');
        }).catch(() => {
            fallbackCopyToClipboard(text);
        });
    } else {
        fallbackCopyToClipboard(text);
    }
}

function fallbackCopyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
        document.execCommand('copy');
        showToast('Ссылка скопирована! 📋');
    } catch (err) {
        showToast('Не удалось скопировать');
    }
    document.body.removeChild(textarea);
}

function showToast(message) {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: #323232;
        color: white;
        padding: 12px 24px;
        border-radius: 24px;
        font-size: 14px;
        z-index: 3000;
        animation: slideUp 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideDown 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

// Add toast animations
if (!document.querySelector('#toastStyles')) {
    const style = document.createElement('style');
    style.id = 'toastStyles';
    style.textContent = `
        @keyframes slideUp {
            from { bottom: 60px; opacity: 0; }
            to { bottom: 80px; opacity: 1; }
        }
        @keyframes slideDown {
            from { bottom: 80px; opacity: 1; }
            to { bottom: 60px; opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

function togglePollStatus(pollId) {
    const poll = polls.find(p => p.id === pollId);
    if (!poll) return;
    
    poll.isActive = !poll.isActive;
    saveToStorage();
    renderPolls();
    closeResultsModal();
}

function deletePoll(pollId) {
    if (!confirm('Удалить этот опрос?')) return;
    
    polls = polls.filter(p => p.id !== pollId);
    votes = votes.filter(v => v.pollId !== pollId);
    saveToStorage();
    renderPolls();
    closeResultsModal();
}

// Close modals on backdrop click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});
