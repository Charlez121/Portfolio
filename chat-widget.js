// AI chat widget — talks to the /api/chat serverless function.
(function () {
    const launcher = document.getElementById('chat-launcher');
    const panel = document.getElementById('chat-panel');
    const closeBtn = document.getElementById('chat-close');
    const log = document.getElementById('chat-log');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');
    const sendBtn = form.querySelector('button[type="submit"]');
    const suggestions = document.getElementById('chat-suggestions');

    const history = []; // { role: 'user' | 'assistant', content: string }
    let busy = false;

    function openChat() {
        panel.hidden = false;
        launcher.setAttribute('aria-expanded', 'true');
        document.body.classList.add('chat-open');
        input.focus();
    }

    function closeChat() {
        panel.hidden = true;
        launcher.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('chat-open');
        launcher.focus();
    }

    launcher.addEventListener('click', () => (panel.hidden ? openChat() : closeChat()));
    closeBtn.addEventListener('click', closeChat);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) closeChat();
    });

    function addMessage(role, text) {
        const bubble = document.createElement('div');
        bubble.className = `chat-msg chat-msg--${role}`;
        bubble.textContent = text; // textContent: never inject HTML from the model or the user
        log.appendChild(bubble);
        log.scrollTop = log.scrollHeight;
        return bubble;
    }

    function showTyping() {
        const el = document.createElement('div');
        el.className = 'chat-msg chat-msg--assistant chat-typing';
        el.setAttribute('aria-label', 'Assistant is typing');
        el.innerHTML = '<span></span><span></span><span></span>';
        log.appendChild(el);
        log.scrollTop = log.scrollHeight;
        return el;
    }

    async function send(text) {
        text = text.trim();
        if (!text || busy) return;
        busy = true;
        sendBtn.disabled = true;
        suggestions.hidden = true;

        addMessage('user', text);
        history.push({ role: 'user', content: text });
        input.value = '';
        const typing = showTyping();

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: history.slice(-12) }),
            });
            const data = await res.json().catch(() => ({}));
            typing.remove();

            if (res.ok && data.reply) {
                addMessage('assistant', data.reply);
                history.push({ role: 'assistant', content: data.reply });
            } else {
                // drop the unanswered question so history stays user/assistant alternating
                history.pop();
                addMessage('error', data.error || 'The assistant is unavailable right now. You can email rendoracharles@gmail.com.');
            }
        } catch {
            typing.remove();
            history.pop();
            addMessage('error', 'Could not reach the assistant. Check your connection and try again.');
        } finally {
            busy = false;
            sendBtn.disabled = false;
            input.focus();
        }
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        send(input.value);
    });

    suggestions.addEventListener('click', (e) => {
        const chip = e.target.closest('button');
        if (chip) send(chip.textContent);
    });
})();
